// Pruebas con manos simuladas. Comprueban la lógica, no la precisión con personas.
import { verificar, recorrido, mensajesPosibles, NOMBRES_MEDIDAS } from "../js/verificar.js?v=3";
import { deletrear, mezclar, opciones, repaso } from "../js/comun.js?v=1";
import { Revisor } from "../js/revisor.js?v=1";
const { letras } = await (await fetch("../lecciones/peru.json")).json();
const L = Object.fromEntries(letras.map((l) => [l.letra, l]));

// Plano de la palma: x = hacia el meñique, y = hacia los dedos, z = delante de la palma.
const BASE = { indice: [0, 1], medio: [0.28, 1], anular: [0.54, 0.96], menique: [0.8, 0.88] };
const GIROS = { arriba: [8, 5, 5], cerrado: [75, 95, 50], doblado: [45, 60, 20], medias: [35, 40, 20], sobre: [35, 40, 20] };
export function mano(dedos, pulgar) {
  const p = [[0.28, 0, 0], [0.02, 0.2, 0.1], [-0.12, 0.45, 0.15], null, pulgar];
  p[3] = [0, 1, 2].map((i) => (p[2][i] + pulgar[i]) / 2);
  for (const d of Object.keys(BASE)) {
    let [x, y] = BASE[d], z = 0, a = 0;
    p.push([x, y, z]);
    [0.45, 0.28, 0.2].forEach((largo, i) => {
      a += (GIROS[dedos[d]][i] * Math.PI) / 180;
      y += largo * Math.cos(a); z += largo * Math.sin(a);
      p.push([x, y, z]);
    });
  }
  return p;
}
// A coordenadas de cámara: y hacia abajo, z negativa hacia la cámara.
const camara = (p, { zurda = false, giro = 0, tam = 0.09, dorso = false } = {}) => p.map(([x, y, z]) => {
  x *= zurda ? -1 : 1;
  if (dorso) { x = -x; z = -z; }
  const r = (giro * Math.PI) / 180;
  return { x: tam * (x * Math.cos(r) - y * Math.sin(r)), y: -tam * (x * Math.sin(r) + y * Math.cos(r)), z: -tam * z };
});
const D = (indice, medio, anular, menique) => ({ indice, medio, anular, menique });
const [a, c, d, s] = ["arriba", "cerrado", "doblado", "sobre"];
const T = { afuera: [-0.75, 0.75, 0.1], cruzado: [0.4, 0.75, 0.6], bajo3: [0.66, 0.95, 0.15], bajo2: [0.4, 0.95, 0.15], frente: [0.15, 0.95, 0.75], pegado: [-0.2, 1.1, 0.15] };
const CASOS = {
  L: mano(D(a, c, c, c), T.afuera), U: mano(D(a, c, c, a), T.cruzado), F: mano(D(d, a, a, a), [0.05, 1.0, 0.45]),
  M: mano(D(s, s, s, c), T.bajo3), N: mano(D(s, s, c, c), T.bajo2),
  A: mano(D(c, c, c, c), T.pegado), S: mano(D(c, c, c, c), T.frente),
  B: mano(D(a, a, a, a), [0.4, 0.8, 0.2]), V: mano(D(a, a, c, c), T.cruzado), I: mano(D(c, c, c, a), T.cruzado), Y: mano(D(c, c, c, a), T.afuera),
};
// M y N se hacen con la mano hacia abajo.
const POSE = { M: { giro: 180 }, N: { giro: 180 } };
const pose = (x, o = {}) => ({ ...POSE[x], ...o, giro: (POSE[x]?.giro ?? 0) + (o.giro ?? 0) });
const filas = [];
const probar = (nombre, ok, nota = "") => filas.push({ nombre, ok, nota });
for (const [hecha, puntos] of Object.entries(CASOS)) for (const pedida of "LUFMN") {
  const r = verificar(L[pedida], camara(puntos, pose(hecha)));
  probar(`pide ${pedida}, hace ${hecha}`, r.correcta === (hecha === pedida), r.errores.map((e) => e.texto).join(" "));
}
for (const x of "LUFMN") {
  for (const [n, o] of Object.entries({ zurda: { zurda: true }, "girada 20°": { giro: 20 }, pequeña: { tam: 0.04 } })) {
    const r = verificar(L[x], camara(CASOS[x], pose(x, o)));
    probar(`${x} ${n}`, r.correcta, r.errores.map((e) => e.texto).join(" "));
  }
  // Con la mano hacia abajo no se distingue palma de dorso: M y N no prueban el dorso.
  const malas = L[x].orientacion === "abajo" ? { "girada 80°": { giro: 80 } } : { dorso: { dorso: true }, "girada 80°": { giro: 80 } };
  for (const [n, o] of Object.entries(malas)) {
    const r = verificar(L[x], camara(CASOS[x], pose(x, o)));
    probar(`${x} ${n}: corrige la mano`, r.errores[0]?.dedo === "mano", JSON.stringify(r.errores));
  }
}
const corrige = (n, x, puntos, dedo, o) => {
  const r = verificar(L[x], camara(puntos, o));
  probar(n, r.errores[0]?.dedo === dedo, r.errores.map((e) => e.texto).join(" "));
};
corrige("L con medio a medias", "L", mano(D(a, "medias", c, c), T.afuera), "medio");
corrige("L con pulgar cruzado", "L", mano(D(a, c, c, c), T.cruzado), "pulgar");
corrige("U con meñique cerrado", "U", mano(D(a, c, c, c), T.cruzado), "menique");
corrige("U con pulgar afuera", "U", mano(D(a, c, c, a), T.afuera), "pulgar");
corrige("F con índice estirado", "F", mano(D(a, a, a, a), [0.05, 1.0, 0.45]), "indice");
corrige("F con pulgar lejos", "F", mano(D(d, a, a, a), T.afuera), "pulgar");
corrige("M con el anular cerrado", "M", CASOS.N, "anular", pose("M"));
corrige("N con el anular sobre el pulgar", "N", CASOS.M, "anular", pose("N"));
corrige("M con la mano hacia arriba", "M", CASOS.M, "mano");
corrige("M en puño", "M", mano(D(c, c, c, c), T.bajo3), "indice", pose("M"));
const alfabeto = await (await fetch("../lecciones/peru_alfabeto.json")).json();
probar("el alfabeto tiene 27 letras distintas", new Set(alfabeto.letras.map((l) => l.letra)).size === 27);
for (const l of letras) {
  const igual = alfabeto.letras.find((x) => x.letra === l.letra)?.descripcion === l.descripcion;
  probar(`descripción de ${l.letra} igual en los dos archivos`, igual);
}
// Cada regla de las 27 letras está bien escrita: medidas conocidas y un texto para cada límite.
probar("hay reglas para las 27 letras", letras.length === 27 && alfabeto.letras.every((x) => L[x.letra]));
for (const l of letras) {
  const ok = (l.rasgos ?? []).every((r) => NOMBRES_MEDIDAS.includes(r.medida) &&
    (r.min === undefined || typeof r.menos === "string") && (r.max === undefined || typeof r.mas === "string"));
  const textos = mensajesPosibles(l).every((m) => typeof m.texto === "string" && m.texto.length > 5);
  probar(`regla de ${l.letra} bien escrita`, ok && textos);
  if (l.movimiento) probar(`movimiento de ${l.letra} completo`, l.movimiento.punto >= 0 && l.movimiento.minimo > 0 && !!l.movimiento.texto);
}
// recorrido(): mano quieta = 0; la punta del índice se mueve dos tamaños de mano = 2.
const cuadro = (dx) => ({ imagen: Array.from({ length: 21 }, (_, i) => ({ x: (i === 8 ? dx : 0) + (i === 9 ? 0 : 0), y: i === 9 ? -0.1 : 0 })) });
probar("recorrido de una mano quieta", recorrido([cuadro(0), cuadro(0), cuadro(0)], 8) === 0);
probar("recorrido de dos tamaños de mano", Math.abs(recorrido([cuadro(0), cuadro(0.1), cuadro(0.2)], 8) - 2) < 1e-9);
// Deletrear, juegos y repaso
probar("deletrear quita tildes y conserva la Ñ", deletrear("  José  Ñúñez-3 ").join("") === "JOSE ÑUÑEZ");
probar("deletrear acepta la Ñ escrita en dos partes", deletrear("n\u0303a").join("") === "ÑA");
probar("deletrear sin letras", deletrear(" 12 !").length === 0);
const TODAS = letras.map((l) => l.letra);
probar("mezclar no pierde letras", new Set(mezclar(TODAS)).size === 27);
probar("4 opciones distintas con la correcta", TODAS.every((l) => { const o = opciones(l, TODAS); return new Set(o).size === 4 && o.includes(l) && o.every((x) => TODAS.includes(x)); }));
const av = { letras: { A: 1 }, fallos: { B: { "Estira el índice.": 3, x: 1 } }, lectura: { N: { M: 5 } } };
probar("repaso ordena por dificultad y completa con nuevas", repaso(TODAS, av).map((x) => x.letra).join("") === "NBC");
probar("repaso explica el motivo", repaso(TODAS, av)[1].motivo === "Estira el índice." && repaso(TODAS, av)[0].motivo.includes("con la M"));
// Revisor: aprueba una vez al sostener la letra y anota una corrección que dura.
const ver = (letra, pose, ms) => {
  const hechos = { aprobadas: 0, atascos: [] };
  const r = new Revisor({ aviso() {}, progreso() {}, alAprobar: () => hechos.aprobadas++, alAtascar: (l, t) => hechos.atascos.push(t) });
  r.fijar(L[letra]);
  for (let t = 0; t <= ms; t += 33) r.ver({ worldLandmarks: [pose], landmarks: [pose] }, t);
  return hechos;
};
probar("el revisor aprueba una sola vez", ver("U", camara(CASOS.U), 3000).aprobadas === 1);
probar("el revisor no aprueba antes de tiempo", ver("U", camara(CASOS.U), 600).aprobadas === 0);
const atasco = ver("U", camara(CASOS.L), 6000);
probar("el revisor anota una vez la corrección que dura", atasco.aprobadas === 0 && atasco.atascos.length === 1);
const mal = filas.filter((f) => !f.ok);
window.resultado = { total: filas.length, fallan: mal };
document.getElementById("salida").textContent = `${filas.length - mal.length} de ${filas.length} pasan\n` + mal.map((f) => `FALLA ${f.nombre}: ${f.nota}`).join("\n");
