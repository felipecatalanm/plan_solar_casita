// Definición única de campos: la usan la página y la API.
// private: true → solo visible en la vista de administrador.

export const SUMMARY = [
  { id: "precio_contado", label: "Precio total al contado (CLP, IVA incluido)", type: "number", required: true },
  { id: "kwp", label: "Potencia de paneles (kWp)", type: "number", step: "0.01", required: true },
  { id: "produccion", label: "Producción anual estimada (kWh)", type: "number", required: true },
  { id: "inversor", label: "Inversor (marca, modelo y kW)", type: "text", required: true },
  { id: "hibrido48", label: "¿Híbrido compatible con baterías de 48 V?", type: "select", options: ["Sí", "No, alta tensión", "No es híbrido"], required: true },
  { id: "respaldo", label: "¿Incluye salida de respaldo (EPS/backup)?", type: "select", options: ["Sí", "No"], required: true },
  { id: "ahorro", label: "Ahorro mensual estimado (CLP)", type: "number" },
  { id: "precio_cuotas", label: "Opción en cuotas (total, n° de cuotas, CAE)", type: "text" },
  { id: "gar_inversor", label: "Garantía inversor (años)", type: "number", required: true },
  { id: "gar_instalacion", label: "Garantía instalación (años)", type: "number", required: true },
  { id: "plazo", label: "Plazo hasta conexión (días hábiles)", type: "number", required: true }
];

export const INSTALLER = [
  { id: "razon_social", label: "Empresa (razón social)", type: "text", required: true },
  { id: "inicio", label: "Año de inicio de actividades", type: "number", required: true },
  { id: "rut", label: "RUT", type: "text", required: true, private: true },
  { id: "licencia_sec", label: "Instalador que firma el TE4 y n° de licencia SEC", type: "text", required: true, private: true },
  { id: "contacto_nombre", label: "Nombre de contacto", type: "text", required: true, private: true },
  { id: "telefono", label: "Teléfono", type: "tel", required: true, private: true },
  { id: "email", label: "Correo", type: "email", required: true, private: true }
];

const TECH_RAW = [
  ["Técnicas", [
    ["Paneles: marca, modelo, potencia y cantidad. ¿Qué superficies usarían (techo plano metálico, faldón norte u otras), con qué inclinación y estructura?"],
    ["Techo: ¿qué anclajes usan en tejas y en el techo metálico (con algo de óxido en bordes)? ¿Cómo evitan filtraciones? ¿Hay que reparar algo antes?"],
    ["Sombras: ¿hacen estudio de sombras? Pérdida estimada (%) y cuándo ocurre. ¿Recomiendan optimizadores en algún panel?"],
    ["Inversor: n° de MPPT, potencia máxima de paneles que acepta y si queda preparado para ampliar a ~8 kWp. ¿Es compatible con cargadores de auto con modo solar?"],
    ["Batería futura: ¿qué baterías son compatibles y de qué marcas? Precio referencial de una de ~5 kWh instalada."],
    ["Respaldo y generador: ¿qué circuitos respaldan? (necesito estufa a pellet, refrigerador, luces e internet; sin los aires no inverter). ¿Cómo integran mi conector de generador con el inversor sin que se conecten red, generador y batería a la vez?"],
    ["Empalme: ¿soporta el sistema más el cargador a 15 A, y a futuro dos cargadores? ¿Hay que aumentarlo? ¿Está incluido y cuánto cuesta?"],
    ["Consumo: considerando que el auto carga mayormente de noche en semana, ¿qué porcentaje autoconsumiré y cuánto inyectaré? ¿Qué tamaño recomiendan y cuánto costaría la alternativa (~5,5 o ~7–8 kWp)?"],
    ["Ubicación: ¿dónde instalarían el inversor y la futura batería?"]
  ]]
];

const ADMIN_RAW = [
  ["Comerciales", [
    ["Trámites: ¿incluye TE4 y gestión con la distribuidora? N° de autorización SEC del inversor y paneles."],
    ["Garantías y soporte: garantía de paneles (producto y rendimiento), servicio técnico de la marca del inversor en Chile, monitoreo y mantención."],
    ["Pagos: pie, calendario de pagos por etapa y modalidad de las cuotas (empresa, tarjeta o banco)."],
    ["Referencias: contacto de 2 o 3 clientes con sistemas instalados hace 3 años o más.", true]
  ]]
];

function number(groups, prefix) {
  let i = 0;
  return groups.map(([title, qs]) => [title, qs.map(([text, priv]) => [prefix + (++i), text, !!priv])]);
}
export const TECH = number(TECH_RAW, "T");
export const ADMIN = number(ADMIN_RAW, "C");

export const EXTRA = [
  { id: "docs_link", label: "Enlace a la cotización detallada y fichas técnicas (Drive, Dropbox, etc.)", type: "text", private: true },
  { id: "comentarios", label: "Comentarios adicionales", type: "textarea" }
];

export function allFields() {
  const f = [];
  for (const x of [...SUMMARY, ...INSTALLER, ...EXTRA]) f.push({ id: x.id, label: x.label, private: !!x.private, required: !!x.required, type: x.type });
  for (const [, qs] of [...TECH, ...ADMIN]) for (const [id, label, priv] of qs) f.push({ id, label, private: !!priv, required: false, type: "textarea" });
  return f;
}
