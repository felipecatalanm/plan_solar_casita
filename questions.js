// Definición única de campos: la usan el formulario, el comparativo y la API.
// private: true  → solo visible en la vista de administrador.

export const SUMMARY = [
  { id: "kwp", label: "Potencia de paneles (kWp)", type: "number", step: "0.01", required: true },
  { id: "produccion", label: "Producción anual estimada (kWh)", type: "number", required: true },
  { id: "inversor", label: "Inversor (marca, modelo y kW)", type: "text", required: true },
  { id: "hibrido48", label: "¿Inversor híbrido compatible con baterías de 48 V?", type: "select", options: ["Sí", "No, alta tensión", "No es híbrido"], required: true },
  { id: "respaldo", label: "¿Incluye salida de respaldo (EPS/backup)?", type: "select", options: ["Sí", "No"], required: true },
  { id: "precio_contado", label: "Precio total al contado (CLP, IVA incluido)", type: "number", required: true },
  { id: "precio_cuotas", label: "Precio total en cuotas (CLP) y n° de cuotas", type: "text" },
  { id: "gar_inversor", label: "Garantía inversor (años)", type: "number", required: true },
  { id: "gar_instalacion", label: "Garantía instalación (años)", type: "number", required: true },
  { id: "plazo", label: "Plazo hasta conexión (días hábiles)", type: "number", required: true }
];

export const INSTALLER = [
  { id: "razon_social", label: "Razón social", type: "text", required: true },
  { id: "inicio", label: "Año de inicio de actividades", type: "number", required: true },
  { id: "rut", label: "RUT", type: "text", required: true, private: true },
  { id: "instalador_te4", label: "Nombre del instalador que firma el TE4", type: "text", required: true, private: true },
  { id: "licencia_sec", label: "N° y clase de licencia SEC", type: "text", required: true, private: true },
  { id: "contacto_nombre", label: "Nombre de contacto", type: "text", required: true, private: true },
  { id: "telefono", label: "Teléfono", type: "tel", required: true, private: true },
  { id: "email", label: "Correo", type: "email", required: true, private: true }
];

export const TECH = [
  ["Inversor", [
    ["T1", "¿Permite agregar batería posteriormente sin cambiar el equipo?"],
    ["T2", "¿Por qué recomiendan baja tensión (48 V) o alta tensión?"],
    ["T3", "Potencia máxima de paneles que acepta el inversor (kWp)."],
    ["T4", "N° de MPPT. ¿Queda alguno libre para ampliar?"],
    ["T5", "Potencia de la salida de respaldo (kW)."],
    ["T6", "¿Es compatible con cargadores de auto eléctrico con modo solar? ¿Cuáles?"]
  ]],
  ["Batería futura", [
    ["T7", "Baterías compatibles con el inversor (según lista del fabricante)."],
    ["T8", "¿Acepta baterías de distintas marcas o solo de una?"],
    ["T9", "Precio referencial actual de una batería compatible de ~5 kWh, instalada."]
  ]],
  ["Paneles, diseño y sombras", [
    ["T10", "Marca, modelo y potencia de los paneles. Cantidad."],
    ["T11", "¿Realizan estudio de sombras? ¿Con qué herramienta o método?"],
    ["T12", "Pérdida estimada por sombras (%), y en qué horas o meses ocurre."],
    ["T13", "Distribución de los paneles entre los MPPT (strings)."],
    ["T14", "¿Recomiendan optimizadores en algún panel? ¿En cuáles y por qué?"],
    ["T15", "¿Queda el cableado y la estructura preparados para ampliar a ~8 kWp?"]
  ]],
  ["Consumo y autos eléctricos", [
    ["T16", "Considerando que el auto carga mayormente de noche en semana, ¿qué porcentaje de la producción estiman que autoconsumiré y cuánto inyectaré?"],
    ["T17", "Con ese patrón, ¿qué tamaño recomiendan? Si es posible, indiquen también el precio de la alternativa (~5,5 kWp o ~7–8 kWp)."],
    ["T18", "Si se suma un segundo auto (~300 kWh/mes), ¿qué habría que agregar y cuánto costaría aproximadamente?"]
  ]],
  ["Empalme y respaldo", [
    ["T19", "¿El empalme actual soporta el sistema y el cargador a 15 A? ¿Y dos cargadores?"],
    ["T20", "¿Es necesario aumentar el empalme o pasar a trifásico? ¿Está incluido? ¿Costo?"],
    ["T21", "¿Qué circuitos proponen respaldar? Requiero incluir estufa a pellet, refrigerador, iluminación e internet."],
    ["T22", "¿Confirman que los aires acondicionados no inverter quedan fuera del circuito de respaldo?"]
  ]]
];

export const ADMIN = [
  ["Empresa", [
    ["A1", "¿Es la empresa socia de ACESOL u otra asociación del rubro?"],
    ["A2", "Contacto de 2 o 3 clientes con sistemas instalados hace 3 años o más.", true],
    ["A3", "N° de autorización SEC del inversor y de los paneles propuestos."]
  ]],
  ["Trámites", [
    ["A4", "¿La cotización incluye el trámite TE4 y la gestión con la distribuidora?"],
    ["A5", "Para una ampliación o la incorporación de batería, ¿quién realiza el nuevo trámite y cuál es su costo?"]
  ]],
  ["Garantías y soporte", [
    ["A6", "Garantía de los paneles: producto y rendimiento (años)."],
    ["A7", "Representante o servicio técnico oficial de la marca del inversor en Chile."],
    ["A8", "¿Incluyen monitoreo o mantención? Frecuencia y costo."]
  ]],
  ["Financiamiento", [
    ["A9", "¿Las cuotas son directas con la empresa, con tarjeta o con banco? ¿CAE y comisiones?"],
    ["A10", "Pie requerido y calendario de pagos por etapa."],
    ["A11", "Ahorro mensual estimado en la cuenta de electricidad (CLP)."],
    ["A12", "Plazo estimado de retorno de la inversión (años)."]
  ]]
];

export const EXTRA = [
  { id: "docs_link", label: "Enlace a documentos (Drive, Dropbox, etc.)", type: "text", private: true },
  { id: "comentarios", label: "Comentarios adicionales", type: "textarea" }
];

// Lista plana de todos los campos con su privacidad.
export function allFields() {
  const f = [];
  for (const x of [...SUMMARY, ...INSTALLER, ...EXTRA]) f.push({ id: x.id, label: x.label, private: !!x.private, required: !!x.required, type: x.type });
  for (const [, qs] of [...TECH, ...ADMIN]) for (const [id, label, priv] of qs) f.push({ id, label, private: !!priv, required: false, type: "textarea" });
  return f;
}
