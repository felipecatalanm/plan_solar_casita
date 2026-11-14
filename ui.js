import { CONFIG, CONSUMO, HOME } from "./config.js";

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const clp = n => isFinite(n) && n !== "" ? "$" + Math.round(Number(n)).toLocaleString("es-CL") : "—";
export const num = (n, d = 0) => isFinite(n) && n !== "" ? Number(n).toLocaleString("es-CL", { maximumFractionDigits: d }) : "—";
export const fecha = iso => new Date(iso).toLocaleString("es-CL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Los secretos (admin, token de edición) van en el fragmento (#...), que el navegador nunca envía al servidor.
const search = new URLSearchParams(location.search);
const hash = new URLSearchParams(location.hash.slice(1));
for (const k of ["admin", "id", "t"]) if (search.has(k) && !hash.has(k)) { hash.set(k, search.get(k)); search.delete(k); }
if ([...hash].length) history.replaceState(null, "", location.pathname + (search.toString() ? "?" + search : "") + "#" + hash);
export const param = k => hash.get(k) ?? search.get(k);

export function getInvite() {
  const fromUrl = param("c");
  try {
    if (fromUrl) localStorage.setItem("invite", fromUrl);
    return fromUrl || localStorage.getItem("invite") || "";
  } catch { return fromUrl || ""; }
}
export function saveInvite(c) { try { localStorage.setItem("invite", c); } catch {} }

export async function api(method, { headers = {}, body, query = "" } = {}) {
  const r = await fetch("/api/offers" + query, {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    body: body ? JSON.stringify(body) : undefined
  });
  let j = {};
  try { j = await r.json(); } catch {}
  if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
  return j;
}

export function renderHeaderInfo() {
  const d = document.getElementById("deadlineText");
  if (d) d.textContent = "Por favor, respondan antes del " + CONFIG.deadline + ".";
  const f = document.getElementById("footer");
  if (f) f.textContent = CONFIG.contacto;
}

export function renderHome(targetId) {
  document.getElementById(targetId).innerHTML =
    HOME.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("");
}

// Gráfico de barras del consumo mensual (SVG hecho a mano).
export function renderConsumo(targetId) {
  const W = 760, H = 280, padL = 44, padR = 12, padT = 24, padB = 34;
  const max = 800, n = CONSUMO.length;
  const last12 = CONSUMO.slice(-12).map(x => x[1]);
  const avg = last12.reduce((a, b) => a + b, 0) / last12.length;
  const total = last12.reduce((a, b) => a + b, 0);
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const step = plotW / n, bw = step * 0.62;
  const y = v => padT + plotH - (v / max) * plotH;

  let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Consumo mensual en kWh, últimos 13 meses">`;
  for (const t of [0, 200, 400, 600, 800]) {
    svg += `<line x1="${padL}" x2="${W - padR}" y1="${y(t)}" y2="${y(t)}" stroke="#ebe8e0"/>`;
    svg += `<text x="${padL - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="#8a9297">${t}</text>`;
  }
  CONSUMO.forEach(([m, v], i) => {
    const x = padL + i * step + (step - bw) / 2;
    const isLast = i === n - 1;
    svg += `<rect x="${x}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" rx="3" fill="${isLast ? "#c77d14" : "#e3b366"}"><title>${m}: ${v} kWh</title></rect>`;
    svg += `<text x="${x + bw / 2}" y="${y(v) - 6}" text-anchor="middle" font-size="11" fill="#1d2327">${v}</text>`;
    svg += `<text x="${x + bw / 2}" y="${H - padB + 18}" text-anchor="middle" font-size="11" fill="#5d676e">${m}</text>`;
  });
  svg += `<line x1="${padL}" x2="${W - padR}" y1="${y(avg)}" y2="${y(avg)}" stroke="#1d2327" stroke-dasharray="5 4" stroke-width="1.2"/>`;
  svg += `<rect x="${padL + 2}" y="${y(avg) - 19}" width="172" height="16" fill="#ffffff" opacity="0.9"/>`;
  svg += `<text x="${padL + 6}" y="${y(avg) - 7}" text-anchor="start" font-size="11" font-weight="600" fill="#1d2327">Promedio 12 meses: ${Math.round(avg)} kWh</text>`;
  svg += `<text x="${padL}" y="12" font-size="11" fill="#8a9297">kWh/mes</text>`;
  svg += `</svg>`;
  document.getElementById(targetId).innerHTML = svg +
    `<p class="chart-note">Total últimos 12 meses: ${total.toLocaleString("es-CL")} kWh. Incluye la carga del auto eléctrico. Fuente: boleta de electricidad.</p>`;
}
