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

const TECH_RAW = [
  ["Inversor", [
    ["¿Permite agregar batería posteriormente sin cambiar el equipo?"],
    ["¿Por qué recomiendan baja tensión (48 V) o alta tensión?"],
    ["Potencia máxima de paneles que acepta el inversor (kWp)."],
    ["N° de MPPT. ¿Queda alguno libre para ampliar?"],
    ["Potencia de la salida de respaldo (kW)."],
    ["¿Es compatible con cargadores de auto eléctrico con modo solar? ¿Cuáles?"]
  ]],
  ["Batería futura", [
    ["Baterías compatibles con el inversor (según lista del fabricante)."],
    ["¿Acepta baterías de distintas marcas o solo de una?"],
    ["Precio referencial actual de una batería compatible de ~5 kWh, instalada."]
  ]],
  ["Paneles, diseño y sombras", [
    ["Marca, modelo y potencia de los paneles. Cantidad."],
    ["¿Realizan estudio de sombras? ¿Con qué herramienta o método?"],
    ["Pérdida estimada por sombras (%), y en qué horas o meses ocurre."],
    ["Distribución de los paneles entre los MPPT (strings)."],
    ["¿Recomiendan optimizadores en algún panel? ¿En cuáles y por qué?"],
    ["¿Queda el cableado y la estructura preparados para ampliar a ~8 kWp?"],
    ["Según las fotos (norte arriba en la vista aérea), ¿qué superficies proponen usar: techo plano metálico, faldón norte de tejas u otras? ¿Con qué inclinación y tipo de estructura?"],
    ["El techo metálico muestra óxido en algunos bordes y el resto es de tejas. ¿Qué anclajes usan en cada caso y cómo garantizan que no haya filtraciones? ¿Recomiendan reparar algo antes?"]
  ]],
  ["Consumo y autos eléctricos", [
    ["Considerando que el auto carga mayormente de noche en semana, ¿qué porcentaje de la producción estiman que autoconsumiré y cuánto inyectaré?"],
    ["Con ese patrón, ¿qué tamaño recomiendan? Si es posible, indiquen también el precio de la alternativa (~5,5 kWp o ~7–8 kWp)."],
    ["Si se suma un segundo auto (~300 kWh/mes), ¿qué habría que agregar y cuánto costaría aproximadamente?"]
  ]],
  ["Empalme y respaldo", [
    ["¿El empalme actual soporta el sistema y el cargador a 15 A? ¿Y dos cargadores?"],
    ["¿Es necesario aumentar el empalme o pasar a trifásico? ¿Está incluido? ¿Costo?"],
    ["¿Qué circuitos proponen respaldar? Requiero incluir estufa a pellet, refrigerador, iluminación e internet."],
    ["¿Confirman que los aires acondicionados no inverter quedan fuera del circuito de respaldo?"],
    ["El medidor, el tablero y el cargador del auto están en el muro lateral (ver foto). ¿Dónde proponen instalar el inversor y la futura batería?"],
    ["Tengo un conector de entrada para generador de respaldo junto al cargador. ¿Cómo lo integran con el inversor híbrido (entrada GEN del inversor o conmutador de transferencia)? ¿Cómo evitan que el generador, la red y el respaldo de batería se conecten al mismo tiempo?"]
  ]]
];

const ADMIN_RAW = [
  ["Empresa", [
    ["¿Es la empresa socia de ACESOL u otra asociación del rubro?"],
    ["Contacto de 2 o 3 clientes con sistemas instalados hace 3 años o más.", true],
    ["N° de autorización SEC del inversor y de los paneles propuestos."]
  ]],
  ["Trámites", [
    ["¿La cotización incluye el trámite TE4 y la gestión con la distribuidora?"],
    ["Para una ampliación o la incorporación de batería, ¿quién realiza el nuevo trámite y cuál es su costo?"]
  ]],
  ["Garantías y soporte", [
    ["Garantía de los paneles: producto y rendimiento (años)."],
    ["Representante o servicio técnico oficial de la marca del inversor en Chile."],
    ["¿Incluyen monitoreo o mantención? Frecuencia y costo."]
  ]],
  ["Financiamiento", [
    ["¿Las cuotas son directas con la empresa, con tarjeta o con banco? ¿CAE y comisiones?"],
    ["Pie requerido y calendario de pagos por etapa."],
    ["Ahorro mensual estimado en la cuenta de electricidad (CLP)."],
    ["Plazo estimado de retorno de la inversión (años)."]
  ]]
];

function number(groups, prefix) {
  let i = 0;
  return groups.map(([title, qs]) => [title, qs.map(([text, priv]) => [prefix + (++i), text, !!priv])]);
}
export const TECH = number(TECH_RAW, "T");
export const ADMIN = number(ADMIN_RAW, "A");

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
