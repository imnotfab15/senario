// Lo que comparten las secciones: letras, fotos y avance guardado en este navegador.
export const $ = (id) => document.getElementById(id);
export const el = (tag, props = {}, ...hijos) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...hijos);
  return e;
};
export const foto = (letra) => `dibujos/${letra === "Ñ" ? "enie" : letra}.webp?v=5`;

export async function cargarLeccion() {
  const r = await fetch("lecciones/peru.json?v=8");
  if (!r.ok) throw new Error("No se pudo cargar la lección");
  return r.json();
}

// ---------- Texto y azar ----------
// "José Ñique" -> ["J","O","S","E"," ","Ñ","I","Q","U","E"]. Las tildes no cambian la seña; la Ñ sí es otra letra.
export function deletrear(texto) {
  const limpio = texto.normalize("NFC").toUpperCase().replace(/Ñ/g, "\u0001")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "Ñ");
  return [...limpio.replace(/[^A-ZÑ]+/g, " ").trim()];
}

export function mezclar(lista, azar = Math.random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Grupos de señas que se parecen: hacen que las opciones equivocadas no sean obvias.
const PARECIDAS = ["AESTX", "BFW", "COQ", "DGLZXH", "IJY", "KPVR", "MNÑQP", "UVWRY", "HGU"];
export function opciones(letra, todas, azar = Math.random) {
  const cerca = new Set(PARECIDAS.filter((g) => g.includes(letra)).flatMap((g) => [...g]).filter((x) => x !== letra));
  const lejos = todas.filter((x) => x !== letra && !cerca.has(x));
  const otras = [...mezclar([...cerca], azar).slice(0, 2), ...mezclar(lejos, azar)].slice(0, 3);
  return mezclar([letra, ...otras], azar);
}

// ---------- Avance ----------
// dias: señas bien hechas por fecha. letras: veces que salió bien cada una.
// fallos: por letra, cuántas veces se quedó en cada corrección. lectura: con qué letra la confundió al leer.
const CLAVE = "senas_avance_v1";
const vacio = () => ({ dias: {}, letras: {}, fallos: {}, lectura: {} });
export let avance = vacio();
try {
  const a = JSON.parse(localStorage.getItem(CLAVE));
  if (a?.dias && a?.letras) avance = { ...vacio(), ...a };
} catch { /* sin almacenamiento: el avance dura mientras la página esté abierta */ }

const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(avance)); } catch { /* ver arriba */ } };
export function fechaHace(n) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}
const clave = (d) => d.toLocaleDateString("sv");
export const hechasHace = (n) => avance.dias[clave(fechaHace(n))] ?? 0;

// Al salir bien, los fallos anteriores pesan la mitad: la letra deja de aparecer en el repaso.
function aliviar(tipo, letra) {
  const quedan = Object.entries(avance[tipo][letra] ?? {}).map(([k, n]) => [k, Math.floor(n / 2)]).filter(([, n]) => n);
  if (quedan.length) avance[tipo][letra] = Object.fromEntries(quedan);
  else delete avance[tipo][letra];
}
function sumar(tipo, letra, que) {
  (avance[tipo][letra] ??= {})[que] = (avance[tipo][letra][que] ?? 0) + 1;
  guardar();
}
export function anotarBien(letra) {
  const dia = clave(fechaHace(0));
  avance.dias[dia] = (avance.dias[dia] ?? 0) + 1;
  avance.letras[letra] = (avance.letras[letra] ?? 0) + 1;
  aliviar("fallos", letra);
  guardar();
}
export const anotarFallo = (letra, correccion) => sumar("fallos", letra, correccion);
export function anotarLectura(letra, elegida) {
  if (elegida !== letra) return sumar("lectura", letra, elegida);
  aliviar("lectura", letra);
  guardar();
}
export function borrarAvance() {
  avance = vacio();
  guardar();
}

// Hasta 3 letras: primero las que más fallan; si faltan, las que nunca se practicaron.
export function repaso(letras, a = avance) {
  const suma = (o) => Object.values(o ?? {}).reduce((s, n) => s + n, 0);
  const mayor = (o) => Object.entries(o).sort((x, y) => y[1] - x[1])[0][0];
  const dificiles = letras.map((l) => ({ letra: l, mano: suma(a.fallos[l]), ojo: suma(a.lectura[l]) }))
    .filter((x) => x.mano + x.ojo > 0)
    .sort((x, y) => y.mano + y.ojo - x.mano - x.ojo)
    .map((x) => ({ letra: x.letra, motivo: x.mano >= x.ojo ? mayor(a.fallos[x.letra]) : `Al leerla, la confundiste con la ${mayor(a.lectura[x.letra])}.` }));
  const nuevas = letras.filter((l) => !a.letras[l] && !dificiles.some((d) => d.letra === l)).map((letra) => ({ letra, motivo: "Todavía no la practicas." }));
  return [...dificiles, ...nuevas].slice(0, 3);
}
