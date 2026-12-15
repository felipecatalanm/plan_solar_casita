import crypto from "node:crypto";
import { allFields } from "../questions.js";

const FIELDS = allFields();
const FIELD_IDS = new Set(FIELDS.map(f => f.id));
const PRIVATE_IDS = new Set(FIELDS.filter(f => f.private).map(f => f.id));
const MAX_LEN = 3000;
const KEY = "offers";
const MAX_OFFERS = 50;           // tope total de ofertas
const MAX_WRITES_PER_HOUR = 20;  // por IP (crear + editar)
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Upstash Redis (REST). Vercel Marketplace inyecta KV_* o UPSTASH_REDIS_REST_*.
async function redis(...cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw httpError(500, "Base de datos no configurada");
  const r = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (j.error) throw httpError(500, "Error de base de datos");
  return j.result;
}

export async function ping() {
  return redis("PING");
}

export function httpError(status, message) {
  const e = new Error(message); e.status = status; return e;
}

export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const x = crypto.createHash("sha256").update(a).digest();
  const y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
}

const hashToken = t => crypto.createHash("sha256").update(t).digest("hex");

export function checkInvite(code) {
  const expected = process.env.INVITE_CODE;
  if (!expected) throw httpError(500, "Falta configurar INVITE_CODE");
  if (!safeEqual(String(code || "").trim(), expected)) throw httpError(401, "Código de invitación incorrecto");
}

export function isAdmin(token) {
  return !!process.env.ADMIN_TOKEN && safeEqual(String(token || ""), process.env.ADMIN_TOKEN);
}

export function clean(data) {
  if (!data || typeof data !== "object") throw httpError(400, "Datos inválidos");
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    if (!FIELD_IDS.has(k)) continue;
    const s = String(v ?? "").trim().slice(0, MAX_LEN);
    if (s) out[k] = s;
  }
  const missing = FIELDS.filter(f => f.required && !out[f.id]).map(f => f.label);
  if (missing.length) throw httpError(400, "Faltan campos obligatorios: " + missing.join(", "));
  return out;
}

export function publicView(offer, admin) {
  const data = {};
  for (const [k, v] of Object.entries(offer.data)) if (admin || !PRIVATE_IDS.has(k)) data[k] = v;
  return {
    id: offer.id,
    createdAt: offer.createdAt,
    updatedAt: offer.updatedAt,
    revisions: offer.history.length,
    priceHistory: offer.history.map(h => ({ at: h.at, precio_contado: h.precio_contado })),
    data
  };
}

export async function listOffers() {
  const raw = await redis("HGETALL", KEY);
  const offers = [];
  if (Array.isArray(raw)) for (let i = 1; i < raw.length; i += 2) offers.push(JSON.parse(raw[i]));
  return offers;
}

export async function rateLimit(req) {
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  const key = "rl:" + crypto.createHash("sha256").update(ip).digest("hex").slice(0, 32);
  const n = await redis("INCR", key);
  if (n === 1) await redis("EXPIRE", key, 3600);
  if (n > MAX_WRITES_PER_HOUR) throw httpError(429, "Demasiados envíos. Intente más tarde.");
}

export async function getOffer(id) {
  if (!UUID_RE.test(String(id || ""))) return null;
  const raw = await redis("HGET", KEY, String(id));
  return raw ? JSON.parse(raw) : null;
}

export async function createOffer(data) {
  if ((await redis("HLEN", KEY)) >= MAX_OFFERS) throw httpError(409, "Se alcanzó el máximo de ofertas.");
  const id = crypto.randomUUID();
  const token = crypto.randomBytes(24).toString("base64url");
  const now = new Date().toISOString();
  const offer = {
    id, tokenHash: hashToken(token), createdAt: now, updatedAt: now, data,
    history: [{ at: now, precio_contado: data.precio_contado }]
  };
  await redis("HSET", KEY, id, JSON.stringify(offer));
  return { offer, token };
}

export async function updateOffer(id, token, data) {
  const offer = await getOffer(id);
  if (!offer || !safeEqual(hashToken(String(token || "")), offer.tokenHash)) throw httpError(403, "Enlace de edición inválido");
  const now = new Date().toISOString();
  offer.data = data;
  offer.updatedAt = now;
  offer.history.push({ at: now, precio_contado: data.precio_contado });
  await redis("HSET", KEY, id, JSON.stringify(offer));
  return offer;
}

export async function deleteOffer(id) {
  if (!UUID_RE.test(String(id || ""))) throw httpError(400, "Id inválido");
  await redis("HDEL", KEY, String(id));
}

export async function authOffer(id, token) {
  const offer = await getOffer(id);
  if (!offer || !safeEqual(hashToken(String(token || "")), offer.tokenHash)) throw httpError(403, "Enlace de edición inválido");
  return offer;
}

// Aviso por correo (opcional) vía Resend. Requiere RESEND_API_KEY y NOTIFY_EMAIL en Vercel.
// Solo incluye datos públicos de la oferta; nunca datos privados ni tokens.
export async function notify(kind, offer) {
  const key = process.env.RESEND_API_KEY, to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;
  const d = offer.data;
  const clp = n => "$" + Math.round(Number(n) || 0).toLocaleString("es-CL");
  const subject = `${kind === "new" ? "Nueva oferta" : "Oferta actualizada"}: ${d.razon_social} · ${clp(d.precio_contado)}`;
  const text = [
    subject, "",
    `Empresa: ${d.razon_social}`,
    `Precio contado: ${clp(d.precio_contado)}`,
    `Potencia: ${d.kwp} kWp · Producción: ${d.produccion} kWh/año`,
    `Inversor: ${d.inversor}`,
    `Versión: ${offer.history.length}`, "",
    "Revise el detalle completo en su vista de administrador."
  ].join("\n");
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.NOTIFY_FROM || "Cotización Solar <onboarding@resend.dev>", to: [to], subject, text })
    });
  } catch (e) { console.error("notify failed"); }
}
