import { SUMMARY, INSTALLER, TECH, ADMIN, EXTRA } from "/questions.js";
import { esc, clp, num, fecha, param, getInvite, saveInvite, api, renderHeaderInfo, renderHome, renderConsumo } from "/ui.js";

renderHeaderInfo();
renderHome("homeData");
renderConsumo("consumoChart");

const adminToken = param("admin");
const editId = param("id"), editToken = param("t");
const isEdit = !!(editId && editToken);
let invite = getInvite();

/* ---------- Formulario ---------- */
const lock = f => f.private ? ' <span class="lock" title="Privado: solo lo ve el solicitante">🔒</span>' : "";
const reqm = f => f.required ? ' <span class="req-mark">*</span>' : "";
function field(f) {
  let input;
  if (f.type === "select") input = `<select id="${f.id}" name="${f.id}" ${f.required ? "required" : ""}><option value="">Seleccione…</option>${f.options.map(o => `<option>${esc(o)}</option>`).join("")}</select>`;
  else if (f.type === "textarea") input = `<textarea id="${f.id}" name="${f.id}"></textarea>`;
  else input = `<input type="${f.type}" id="${f.id}" name="${f.id}" ${f.step ? `step="${f.step}"` : ""} ${f.type === "number" ? 'min="0" inputmode="decimal"' : ""} ${f.required ? "required" : ""}>`;
  return `<div class="q"><label for="${f.id}">${esc(f.label)}${reqm(f)}${lock(f)}</label>${input}</div>`;
}
document.getElementById("installerFields").innerHTML = INSTALLER.map(field).join("");
document.getElementById("summaryFields").innerHTML = SUMMARY.map(field).join("");
document.getElementById("extraFields").innerHTML = EXTRA.map(field).join("");
document.getElementById("questionFields").innerHTML = [...TECH, ...ADMIN].flatMap(([, qs]) => qs).map(([n, text, priv]) => `
  <div class="q"><label for="${n}"><span class="num">${n}</span>${esc(text)}${priv ? lock({ private: true }) : ""}</label><textarea id="${n}" name="${n}"></textarea></div>`).join("");

const form = document.getElementById("quoteForm");
const statusEl = document.getElementById("status");
const btn = document.getElementById("submitBtn");
const inviteEl = document.getElementById("invite");
inviteEl.value = invite;
const setStatus = (m, k) => { statusEl.textContent = m; statusEl.className = "status " + (k || ""); };
if (!invite && !isEdit) document.getElementById("inviteBox").classList.remove("hidden");

if (adminToken) document.getElementById("oferta").classList.add("hidden");

if (isEdit) {
  document.getElementById("editBanner").classList.remove("hidden");
  document.getElementById("ofertaTitle").textContent = "2. Corregir su oferta";
  btn.textContent = "Guardar cambios";
  setStatus("Cargando su oferta…");
  api("GET", { query: "?id=" + encodeURIComponent(editId), headers: { "x-edit-token": editToken } })
    .then(({ offer }) => {
      for (const [k, v] of Object.entries(offer.data)) { const el = form.elements[k]; if (el) el.value = v; }
      setStatus(`Última actualización: ${new Date(offer.updatedAt).toLocaleString("es-CL")}`);
    })
    .catch(e => { setStatus(e.message, "err"); btn.disabled = true; });
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const missing = [...form.querySelectorAll("[required]")].filter(el => !el.value.trim() || !el.checkValidity());
  if (!isEdit && !inviteEl.value.trim()) { document.getElementById("inviteBox").classList.remove("hidden"); missing.unshift(inviteEl); }
  if (missing.length) { setStatus("Faltan campos obligatorios o hay valores inválidos.", "err"); missing[0].focus(); return; }
  const data = {};
  for (const el of form.querySelectorAll("input[name], select[name], textarea[name]")) data[el.name] = el.value;
  btn.disabled = true;
  setStatus(isEdit ? "Guardando…" : "Enviando…");
  try {
    if (isEdit) {
      await api("PUT", { body: { id: editId, data }, headers: { "x-edit-token": editToken } });
      setStatus("Cambios guardados.", "ok");
      btn.disabled = false;
      loadBoard();
      return;
    }
    const code = inviteEl.value.trim();
    const r = await api("POST", { body: { data }, headers: { "x-invite": code } });
    invite = code; saveInvite(code);
    const editUrl = `${location.origin}/#id=${encodeURIComponent(r.id)}&t=${encodeURIComponent(r.token)}`;
    form.classList.add("hidden");
    const box = document.getElementById("sentBox");
    box.classList.remove("hidden");
    box.innerHTML = `
      <p class="status ok">¡Oferta enviada! Ya aparece en el comparativo.</p>
      <div class="notice"><strong>Guarde este enlace privado</strong>: con él puede corregir su oferta. No lo comparta.</div>
      <div class="editlink"><input type="text" id="editUrl" readonly value="${esc(editUrl)}"><button type="button" class="secondary" id="copyBtn">Copiar</button></div>`;
    document.getElementById("copyBtn").onclick = async () => {
      const inp = document.getElementById("editUrl");
      try { await navigator.clipboard.writeText(inp.value); } catch { inp.select(); document.execCommand("copy"); }
      document.getElementById("copyBtn").textContent = "Copiado";
    };
    await loadBoard();
    document.getElementById("oferta").scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    setStatus(err.message, "err");
    btn.disabled = false;
    if (/invitación/i.test(err.message)) { document.getElementById("inviteBox").classList.remove("hidden"); inviteEl.focus(); }
  }
});

/* ---------- Comparativo ---------- */
const ROWS = [
  ["Precio al contado", o => +o.data.precio_contado, clp, "min", true],
  ["Potencia (kWp)", o => +o.data.kwp, v => num(v, 2), "max"],
  ["Precio por kWp", o => o.data.precio_contado / o.data.kwp, clp, "min"],
  ["Producción anual (kWh)", o => +o.data.produccion, v => num(v), "max"],
  ["Ahorro mensual estimado", o => o.data.ahorro ? +o.data.ahorro : NaN, clp, "max"],
  ["Retorno simple (años)", o => o.data.ahorro ? o.data.precio_contado / (o.data.ahorro * 12) : NaN, v => num(v, 1), "min"],
  ["Inversor", o => o.data.inversor, esc, null],
  ["Híbrido 48 V", o => o.data.hibrido48, esc, null],
  ["Salida de respaldo", o => o.data.respaldo, esc, null],
  ["Opción en cuotas", o => o.data.precio_cuotas, esc, null],
  ["Garantía inversor (años)", o => +o.data.gar_inversor, v => num(v), "max"],
  ["Garantía instalación (años)", o => +o.data.gar_instalacion, v => num(v), "max"],
  ["Plazo hasta conexión (días hábiles)", o => +o.data.plazo, v => num(v), "min"],
  ["Años en el mercado", o => new Date().getFullYear() - o.data.inicio, v => num(v), "max"]
];
function bestValue(offers, fn, mode) {
  const vals = offers.map(fn).filter(v => typeof v === "number" && isFinite(v));
  if (!mode || vals.length < 2 || vals.every(v => v === vals[0])) return null;
  return mode === "min" ? Math.min(...vals) : Math.max(...vals);
}
function renderTable(offers) {
  const head = `<thead><tr><th></th>${offers.map((o, i) =>
    `<th><span class="rank">${i + 1}</span>${esc(o.data.razon_social)}<span class="upd">Act. ${fecha(o.updatedAt)}${o.revisions > 1 ? ` · ${o.revisions} versiones` : ""}</span></th>`).join("")}</tr></thead>`;
  const body = ROWS.map(([label, fn, fmt, mode, showPrev]) => {
    const best = bestValue(offers, fn, mode);
    return `<tr><th>${esc(label)}</th>${offers.map(o => {
      const v = fn(o);
      let prev = "";
      if (showPrev && o.priceHistory.length > 1) {
        const old = o.priceHistory[o.priceHistory.length - 2].precio_contado;
        if (String(old) !== String(o.data.precio_contado)) prev = `<span class="prev">${clp(old)}</span>`;
      }
      const shown = (v === undefined || v === "" || (typeof v === "number" && !isFinite(v))) ? "—" : fmt(v);
      return `<td class="${best !== null && v === best ? "best" : ""}">${prev}${shown}</td>`;
    }).join("")}</tr>`;
  }).join("");
  document.getElementById("cmpTable").innerHTML = head + `<tbody>${body}</tbody>`;
}
function renderDetails(offers, admin) {
  const items = [
    ...INSTALLER.map(f => [f.id, f.label]),
    ...[...TECH, ...ADMIN].flatMap(([, qs]) => qs.map(([id, label]) => [id, `${id}. ${label}`])),
    ...EXTRA.map(f => [f.id, f.label])
  ];
  document.getElementById("detailList").innerHTML = `<h3>Respuestas completas</h3>` + offers.map(o => `
    <details>
      <summary>${esc(o.data.razon_social)}</summary>
      ${admin ? `<p><button type="button" class="secondary danger" data-delete="${esc(o.id)}" data-name="${esc(o.data.razon_social)}">Eliminar esta oferta</button></p>` : ""}
      <dl class="answers">${items.filter(([id]) => o.data[id]).map(([id, label]) => `<dt>${esc(label)}</dt><dd>${esc(o.data[id])}</dd>`).join("")}</dl>
      ${o.priceHistory.length > 1 ? `<h3>Historial de precio</h3><dl class="answers">${o.priceHistory.map(h => `<dt>${fecha(h.at)}</dt><dd>${clp(h.precio_contado)}</dd>`).join("")}</dl>` : ""}
    </details>`).join("");
}
async function loadBoard() {
  const gate = document.getElementById("gateForm");
  if (!invite && !adminToken) { gate.classList.remove("hidden"); return; }
  try {
    const { offers, admin } = await api("GET", { headers: adminToken ? { "x-admin": adminToken } : { "x-invite": invite } });
    gate.classList.add("hidden");
    document.getElementById("boardTitle").textContent = admin ? "3. Comparativo de ofertas (administrador)" : "3. Comparativo de ofertas";
    document.getElementById("boardLead").textContent = `${offers.length} oferta(s) · actualizado ${new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}`;
    document.getElementById("cmpNote").classList.toggle("hidden", !offers.length);
    if (!offers.length) {
      document.getElementById("cmpTable").innerHTML = `<tbody><tr><td class="empty">Aún no hay ofertas. Sea el primero.</td></tr></tbody>`;
      document.getElementById("detailList").innerHTML = "";
      return;
    }
    renderTable(offers);
    renderDetails(offers, admin);
  } catch (e) {
    gate.classList.remove("hidden");
    document.getElementById("gateStatus").textContent = e.message;
  }
}
document.getElementById("gateForm").addEventListener("submit", e => {
  e.preventDefault();
  invite = document.getElementById("gateCode").value.trim();
  saveInvite(invite);
  inviteEl.value = invite;
  document.getElementById("inviteBox").classList.add("hidden");
  loadBoard();
});
document.getElementById("refreshBtn").onclick = loadBoard;
document.getElementById("detailList").addEventListener("click", async e => {
  const b = e.target.closest("[data-delete]");
  if (!b || !adminToken) return;
  if (!confirm(`¿Eliminar la oferta de ${b.dataset.name}? No se puede deshacer.`)) return;
  b.disabled = true;
  try { await api("DELETE", { query: "?id=" + encodeURIComponent(b.dataset.delete), headers: { "x-admin": adminToken } }); loadBoard(); }
  catch (err) { alert(err.message); b.disabled = false; }
});
loadBoard();
