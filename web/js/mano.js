// Geometría de la mano. Recibe los 21 puntos 3D de MediaPipe y devuelve medidas
// que no dependen del tamaño, la distancia ni de si la mano es derecha o izquierda.

export const DEDOS = {
  pulgar: [1, 2, 3, 4],
  indice: [5, 6, 7, 8],
  medio: [9, 10, 11, 12],
  anular: [13, 14, 15, 16],
  menique: [17, 18, 19, 20],
};

const resta = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const punto = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const norma = (a) => Math.sqrt(punto(a, a));
const escala = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const unidad = (a) => escala(a, 1 / (norma(a) || 1e-9));
const cruz = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const angulo = (a, b) =>
  (Math.acos(Math.max(-1, Math.min(1, punto(unidad(a), unidad(b))))) * 180) / Math.PI;

const direccion = (a, b) => (Math.atan2(Math.abs(b.x - a.x), -(b.y - a.y)) * 180) / Math.PI;

export function medir(p) {
  const tam = norma(resta(p[9], p[0]));
  const arriba = unidad(resta(p[9], p[0]));
  const bruto = resta(p[17], p[5]); // del índice al meñique
  const lado = resta(bruto, escala(arriba, punto(bruto, arriba)));
  const ancho = norma(lado);
  const ladoU = unidad(lado);

  const flexion = {};
  for (const d of ["indice", "medio", "anular", "menique"]) {
    const [a, b, c, e] = DEDOS[d].map((i) => p[i]);
    const tramos = [resta(a, p[0]), resta(b, a), resta(c, b), resta(e, c)];
    flexion[d] =
      angulo(tramos[0], tramos[1]) + angulo(tramos[1], tramos[2]) + angulo(tramos[2], tramos[3]);
  }

  // La normal apunta hacia donde se cierran los dedos: ese es el lado de la palma.
  let normal = unidad(cruz(arriba, ladoU));
  let hacia = 0;
  for (const d of ["indice", "medio", "anular", "menique"]) {
    if (flexion[d] > 90) hacia += punto(resta(p[DEDOS[d][2]], p[DEDOS[d][0]]), normal);
  }
  if (hacia < 0) normal = escala(normal, -1);

  const ubicar = (i) => {
    const r = resta(p[i], p[5]);
    return {
      u: punto(r, ladoU) / ancho, // 0 = nudillo del índice, 1 = nudillo del meñique
      v: punto(r, arriba) / tam, // altura respecto de los nudillos
      n: punto(r, normal) / tam, // distancia delante de la palma
    };
  };

  return {
    flexion,
    ubicar,
    anguloPulgar: angulo(resta(p[4], p[2]), resta(p[8], p[5])),
    pulgarIndice: norma(resta(p[4], p[8])) / tam,
    pulgarNudillo: norma(resta(p[4], p[5])) / tam,
    // 1 = palma de frente a la cámara; -1 = dorso. null si no hay dedos cerrados.
    palma: hacia === 0 ? null : -normal.z,
    // Grados de inclinación de la mano respecto de la vertical de la imagen.
    inclinacion: direccion(p[0], p[9]),
    // Hacia dónde apunta cada dedo, de la base a la punta: 0 = arriba, 90 = de lado, 180 = abajo.
    dirIndice: direccion(p[5], p[8]),
    dirMedio: direccion(p[9], p[12]),
    pulgarMedio: norma(resta(p[4], p[12])) / tam,
    // Ángulo entre índice y medio: separados en V, juntos en H.
    separacion: angulo(resta(p[8], p[5]), resta(p[12], p[9])),
    // Positivo si la punta del índice pasó al otro lado de la del medio (R).
    cruce: ubicar(8).u - ubicar(12).u,
  };
}
