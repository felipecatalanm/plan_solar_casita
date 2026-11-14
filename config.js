// Edita estos textos antes de publicar.
export const CONFIG = {
  deadline: "[fecha límite]",          // ej: "viernes 28 de noviembre de 2026"
  comuna: "[comuna]",
  empalme: "[monofásico/trifásico, capacidad en A]",
  contacto: "[Nombre] · [Teléfono]"
};

// Consumo mensual según boleta (kWh), del más antiguo al más reciente.
export const CONSUMO = [
  ["Sep 25", 510], ["Oct", 555], ["Nov", 499], ["Dic", 540], ["Ene 26", 741], ["Feb", 648],
  ["Mar", 521], ["Abr", 659], ["May", 559], ["Jun", 721], ["Jul", 493], ["Ago", 697], ["Sep 26", 615]
];

export const HOME = [
  ["Comuna", CONFIG.comuna],
  ["Tipo de empalme", CONFIG.empalme],
  ["Consumo promedio", "~604 kWh/mes (~7.250 kWh/año, últimos 12 meses)"],
  ["Mes más alto / más bajo", "Enero 741 kWh / Julio 493 kWh"],
  ["Auto eléctrico actual", "~80 km/día en semana; cargador a 15 A (~3,3 kW), incluido en el consumo"],
  ["Patrón de carga del auto", "Mayormente de noche en semana; de día los fines de semana"],
  ["Auto eléctrico futuro", "Segundo auto, ~80 km/día en semana (~300 kWh/mes adicionales)"],
  ["Respaldo actual", "Conector de entrada para generador, ubicado junto al cargador del auto"],
  ["Climatización", "2 aires acondicionados no inverter (uno de 12.000 BTU), uso en verano; estufa a pellet en invierno"]
];
