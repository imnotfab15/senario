// Compara una mano con la letra pedida. No traduce: solo responde si cumple
// y, si no, qué corregir. Los errores salen ordenados del más al menos importante.
import { medir } from "./mano.js";

// Límites iniciales, puestos a mano. Se ajustarán con ejemplos reales en la fase 1.
export const LIMITES = {
  arribaMax: 100, // suma de flexión, en grados; un dedo estirado mide hasta 84 en los dibujos de prueba
  cerradoMin: 130,
  dobladoMin: 65,
  dobladoMax: 240,
  afueraMax: -0.2, // la punta debe quedar fuera del ancho de la palma
  pulgarAfueraMin: 35,
  pulgarSeparado: 0.5,
  contacto: 0.5,
  cruceMin: 0.05,
  cruceMax: 0.95,
  bordeNM: 0.6, // separa "bajo dos dedos" de "bajo tres"
  bajoMin: 0.15,
  bajoMax: 1.15,
  palmaMin: 0.3,
  inclinacionMax: 45,
  sobreMin: 40, // dedo doblado sobre el pulgar (M y N): R01 midió 57–131
  sobreMax: 145,
};

const NOMBRE = { indice: "el índice", medio: "el medio", anular: "el anular", menique: "el meñique" };

// Todos los textos de corrección. La hoja de revisión los muestra tal cual.
export const MENSAJES = {
  arriba: (d) => `Estira ${NOMBRE[d]}.`,
  cerrado: (d) => `Cierra más ${NOMBRE[d]}.`,
  doblar: (d) => `Dobla ${NOMBRE[d]} hacia el pulgar.`,
  abrir: (d) => `Abre un poco ${NOMBRE[d]}.`,
  vertical: "Pon la mano vertical, con los nudillos hacia arriba.",
  abajo: "Apunta los dedos hacia abajo.",
  sobreMas: (d) => `Dobla más ${NOMBRE[d]} sobre el pulgar.`,
  sobreMenos: (d) => `Abre un poco ${NOMBRE[d]}: va sobre el pulgar, no en puño.`,
  palma: "Gira la palma hacia la cámara.",
  afuera: "Separa el pulgar hacia el costado.",
  cruzar: "Cruza el pulgar sobre los dedos cerrados.",
  noMenique: "Retira un poco el pulgar: no debe llegar al meñique.",
  juntar: "Acerca el pulgar a la punta del índice.",
  esconder: "Esconde el pulgar debajo de los dedos.",
  cubrir: "Baja los dedos hasta cubrir el pulgar.",
  meter: "Mete más el pulgar, hasta que quede debajo del anular.",
  soloDos: "Retira un poco el pulgar: solo lo cubren el índice y el medio.",
  retirar: "Retira un poco el pulgar.",
};
const M = MENSAJES;

const PULGAR = {
  afuera: ["afuera"],
  cruzado: ["cruzar", "noMenique"],
  junto_indice: ["juntar"],
  bajo_tres: ["esconder", "cubrir", "meter", "retirar"],
  bajo_dos: ["esconder", "cubrir", "soloDos", "retirar"],
  debajo: [], // M y N: la cámara no ve el pulgar, así que no se revisa
  libre: [], // la letra revisa el pulgar con sus propios rasgos
};

// Medidas que una letra puede pedir en "rasgos", con un rango y un texto por lado.
const MEDIDAS = {
  indice: (m) => m.flexion.indice,
  medio: (m) => m.flexion.medio,
  anular: (m) => m.flexion.anular,
  menique: (m) => m.flexion.menique,
  inclinacion: (m) => m.inclinacion,
  dirIndice: (m) => m.dirIndice,
  dirMedio: (m) => m.dirMedio,
  pulgarU: (m) => m.ubicar(4).u,
  pulgarV: (m) => m.ubicar(4).v,
  pulgarIndice: (m) => m.pulgarIndice,
  pulgarMedio: (m) => m.pulgarMedio,
  separacion: (m) => m.separacion,
  cruce: (m) => m.cruce,
};
export const NOMBRES_MEDIDAS = Object.keys(MEDIDAS);

// Lista de correcciones que puede mostrar una letra, en orden de importancia.
export function mensajesPosibles(letra) {
  const abajo = letra.orientacion === "abajo";
  const lista = letra.orientacion === "libre" ? [] : [{ dedo: "mano", texto: abajo ? M.abajo : M.vertical }];
  for (const [d, e] of Object.entries(letra.dedos)) {
    if (e === "arriba") lista.push({ dedo: d, texto: M.arriba(d) });
    if (e === "cerrado") lista.push({ dedo: d, texto: M.cerrado(d) });
    if (e === "doblado") lista.push({ dedo: d, texto: M.doblar(d) }, { dedo: d, texto: M.abrir(d) });
    if (e === "sobre") lista.push({ dedo: d, texto: M.sobreMas(d) }, { dedo: d, texto: M.sobreMenos(d) });
  }
  if (!abajo && letra.orientacion !== "libre" && letra.palma !== false) lista.push({ dedo: "mano", texto: M.palma });
  for (const k of PULGAR[letra.pulgar]) lista.push({ dedo: "pulgar", texto: M[k] });
  for (const r of letra.rasgos ?? []) {
    if (r.menos) lista.push({ dedo: r.dedo, texto: r.menos });
    if (r.mas) lista.push({ dedo: r.dedo, texto: r.mas });
  }
  if (letra.movimiento) lista.push({ dedo: "mano", texto: letra.movimiento.texto });
  return lista;
}

function revisarDedo(dedo, estado, f) {
  const L = LIMITES;
  if (estado === "arriba" && f > L.arribaMax) return M.arriba(dedo);
  if (estado === "cerrado" && f < L.cerradoMin) return M.cerrado(dedo);
  if (estado === "doblado" && f < L.dobladoMin) return M.doblar(dedo);
  if (estado === "doblado" && f > L.dobladoMax) return M.abrir(dedo);
  if (estado === "sobre" && f < L.sobreMin) return M.sobreMas(dedo);
  if (estado === "sobre" && f > L.sobreMax) return M.sobreMenos(dedo);
  return null;
}

function revisarPulgar(regla, m) {
  const L = LIMITES;
  const t = m.ubicar(4);
  if (regla === "afuera") {
    if (t.u > L.afueraMax || m.anguloPulgar < L.pulgarAfueraMin || m.pulgarNudillo < L.pulgarSeparado)
      return M.afuera;
  } else if (regla === "cruzado") {
    if (t.u < L.cruceMin) return M.cruzar;
    if (t.u > L.cruceMax) return M.noMenique;
  } else if (regla === "junto_indice") {
    if (m.pulgarIndice > L.contacto) return M.juntar;
  } else if (regla === "debajo" || regla === "libre") {
    return null;
  } else {
    const frente = (m.ubicar(7).n + m.ubicar(11).n) / 2;
    const puntas = (m.ubicar(8).v + m.ubicar(12).v) / 2;
    if (t.u < L.bajoMin || t.n > frente + 0.1) return M.esconder;
    if (puntas > t.v + 0.05) return M.cubrir;
    if (regla === "bajo_tres" && t.u < L.bordeNM) return M.meter;
    if (regla === "bajo_dos" && t.u > L.bordeNM) return M.soloDos;
    if (t.u > L.bajoMax) return M.retirar;
  }
  return null;
}

export function verificar(letra, puntos) {
  const m = medir(puntos);
  const errores = [];
  // M y N se hacen con la mano hacia abajo (confirmado por R01, 2026-12-20).
  const abajo = letra.orientacion === "abajo";
  const libre = letra.orientacion === "libre";
  if (!libre && (abajo ? m.inclinacion < 180 - LIMITES.inclinacionMax : m.inclinacion > LIMITES.inclinacionMax))
    errores.push({ dedo: "mano", texto: abajo ? M.abajo : M.vertical });
  for (const [dedo, estado] of Object.entries(letra.dedos)) {
    const texto = revisarDedo(dedo, estado, m.flexion[dedo]);
    if (texto) errores.push({ dedo, texto });
  }
  // Con la mano hacia abajo la palma mira al cuerpo: no se revisa.
  if (!abajo && !libre && letra.palma !== false && m.palma !== null && m.palma < LIMITES.palmaMin)
    errores.push({ dedo: "mano", texto: M.palma });
  const pulgar = revisarPulgar(letra.pulgar, m);
  if (pulgar) errores.push({ dedo: "pulgar", texto: pulgar });
  for (const r of letra.rasgos ?? []) {
    const x = MEDIDAS[r.medida](m);
    if (r.min !== undefined && x < r.min) errores.push({ dedo: r.dedo, texto: r.menos });
    else if (r.max !== undefined && x > r.max) errores.push({ dedo: r.dedo, texto: r.mas });
  }
  return { correcta: errores.length === 0, errores, medidas: m };
}

// Letras con movimiento: la forma se revisa cuadro a cuadro con verificar() y el
// recorrido con esta función. "cuadros" son los últimos {t, imagen} de la cámara.
export const MOVIMIENTO = { ventanaMs: 1500, formaMin: 0.5 };
export function recorrido(cuadros, punto) {
  if (cuadros.length < 2) return 0;
  const tam = cuadros.map((c) => Math.hypot(c.imagen[9].x - c.imagen[0].x, c.imagen[9].y - c.imagen[0].y)).sort((a, b) => a - b)[cuadros.length >> 1];
  const xs = cuadros.map((c) => c.imagen[punto].x), ys = cuadros.map((c) => c.imagen[punto].y);
  return Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / (tam || 1e-9);
}
