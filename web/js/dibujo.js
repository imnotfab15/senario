// Dibujo esquemático propio de cada letra, generado a partir de su regla.
// Es la mano derecha vista en el espejo: el pulgar queda a la izquierda.
const X = { indice: 78, medio: 112, anular: 146, menique: 180 };
const LARGO = { indice: 105, medio: 118, anular: 106, menique: 84 };

const dedo = (d, estado) => {
  const x = X[d];
  if (estado === "arriba") return `<rect class="piel" x="${x - 15}" y="${150 - LARGO[d]}" width="30" height="${LARGO[d] + 40}" rx="15"/>`;
  return `<rect class="piel" x="${x - 16}" y="122" width="32" height="66" rx="15"/><path d="M${x - 7} 178q7 5 14 0" fill="none" stroke="#1f1a33" stroke-width="2"/>`;
};
const barra = (puntos) =>
  `<polyline points="${puntos}" fill="none" stroke="#1f1a33" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<polyline points="${puntos}" fill="none" stroke="#c9f158" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>`;

export function dibujar({ letra, dedos, pulgar, orientacion }) {
  const palma = `<path class="piel" d="M62 150H196V232Q190 268 172 278V312H90V278Q62 258 62 226Z"/>`;
  const todos = Object.entries(dedos).map(([d, e]) => (e === "doblado" ? "" : dedo(d, e))).join("");
  let capas;
  if (pulgar === "afuera") capas = palma + barra("84,240 48,200 22,172") + todos;
  else if (pulgar === "cruzado") capas = palma + todos + barra("80,238 92,208 134,192");
  else if (pulgar === "junto_indice")
    capas = palma + todos +
      `<path d="M78 166V122Q80 106 94 118L106 152" fill="none" stroke="#1f1a33" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M78 166V122Q80 106 94 118L106 152" fill="none" stroke="#ddd5fa" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>` +
      barra("82,240 88,212 108,190");
  else {
    // El pulgar va debajo: la punta asoma después del último dedo que lo cubre.
    const tres = pulgar === "bajo_tres" || dedos.anular === "sobre";
    const punta = tres ? 168 : 134;
    capas = palma + barra(`80,240 90,196 ${punta},172`) + todos;
    // Los dedos que no cubren el pulgar quedan más bajos y detrás de la punta.
    const detras = tres ? ["menique"] : ["anular", "menique"];
    const delante = Object.keys(dedos).filter((d) => !detras.includes(d));
    capas = palma + detras.map((d) => dedo(d, "cerrado")).join("") + barra(`80,240 90,196 ${punta},166`) +
      delante.map((d) => dedo(d, "cerrado")).join("");
  }
  if (orientacion === "abajo") capas = `<g transform="rotate(180 115 175)">${capas}</g>`;
  return `<svg viewBox="0 0 230 320" role="img" aria-label="Dibujo esquemático de la letra ${letra}">${capas}</svg>`;
}
