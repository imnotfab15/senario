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
};

const NOMBRE = { indice: "el índice", medio: "el medio", anular: "el anular", menique: "el meñique" };

function revisarDedo(dedo, estado, f) {
  const L = LIMITES;
  if (estado === "arriba" && f > L.arribaMax) return `Estira ${NOMBRE[dedo]}.`;
  if (estado === "cerrado" && f < L.cerradoMin) return `Cierra más ${NOMBRE[dedo]}.`;
  if (estado === "doblado" && f < L.dobladoMin) return `Dobla ${NOMBRE[dedo]} hacia el pulgar.`;
  if (estado === "doblado" && f > L.dobladoMax) return `Abre un poco ${NOMBRE[dedo]}.`;
  return null;
}

function revisarPulgar(regla, m) {
  const L = LIMITES;
  const t = m.ubicar(4);
  if (regla === "afuera") {
    if (t.u > L.afueraMax || m.anguloPulgar < L.pulgarAfueraMin || m.pulgarNudillo < L.pulgarSeparado)
      return "Separa el pulgar hacia el costado.";
  } else if (regla === "cruzado") {
    if (t.u < L.cruceMin) return "Cruza el pulgar sobre los dedos cerrados.";
    if (t.u > L.cruceMax) return "Retira un poco el pulgar: no debe llegar al meñique.";
  } else if (regla === "junto_indice") {
    if (m.pulgarIndice > L.contacto) return "Acerca el pulgar a la punta del índice.";
  } else {
    const frente = (m.ubicar(7).n + m.ubicar(11).n) / 2;
    const puntas = (m.ubicar(8).v + m.ubicar(12).v) / 2;
    if (t.u < L.bajoMin || t.n > frente + 0.1) return "Esconde el pulgar debajo de los dedos.";
    if (puntas > t.v + 0.05) return "Baja los dedos hasta cubrir el pulgar.";
    if (regla === "bajo_tres" && t.u < L.bordeNM)
      return "Mete más el pulgar, hasta que quede debajo del anular.";
    if (regla === "bajo_dos" && t.u > L.bordeNM)
      return "Retira un poco el pulgar: solo lo cubren el índice y el medio.";
    if (t.u > L.bajoMax) return "Retira un poco el pulgar.";
  }
  return null;
}

export function verificar(letra, puntos) {
  const m = medir(puntos);
  const errores = [];
  if (m.inclinacion > LIMITES.inclinacionMax)
    errores.push({ dedo: "mano", texto: "Pon la mano vertical, con los nudillos hacia arriba." });
  for (const [dedo, estado] of Object.entries(letra.dedos)) {
    const texto = revisarDedo(dedo, estado, m.flexion[dedo]);
    if (texto) errores.push({ dedo, texto });
  }
  if (m.palma !== null && m.palma < LIMITES.palmaMin)
    errores.push({ dedo: "mano", texto: "Gira la palma hacia la cámara." });
  const pulgar = revisarPulgar(letra.pulgar, m);
  if (pulgar) errores.push({ dedo: "pulgar", texto: pulgar });
  return { correcta: errores.length === 0, errores, medidas: m };
}
