import { Camara, comoLista, entregar, hoy } from "./camara.js?v=2";
import { verificar, recorrido, MOVIMIENTO } from "./verificar.js?v=3";

const $ = (id) => document.getElementById(id);
const video = $("video");

const MANTENER_MS = 800; // tiempo que la letra debe sostenerse para aprobarla
const VENTANA_MS = 700; // tiempo que se observa antes de elegir la corrección más repetida

let leccion, actual = 0;
let desde = null, aprobada = false, recientes = [], trazo = [];
let captura = null;
const ejemplos = [];
let descargado = true;
const foto = (letra) => `dibujos/${letra === "Ñ" ? "enie" : letra}.webp?v=5`;

// ---------- Avance: solo en este navegador ----------
// dias: señas bien hechas por fecha; letras: veces que salió bien cada una.
const CLAVE = "senas_avance_v1";
let avance = { dias: {}, letras: {} }, filtro = "todas";
try {
  const a = JSON.parse(localStorage.getItem(CLAVE));
  if (a?.dias && a?.letras) avance = a;
} catch { /* sin almacenamiento: el avance dura mientras la página esté abierta */ }

function fechaHace(n) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}
const clave = (d) => d.toLocaleDateString("sv");

function guardarAvance() {
  try { localStorage.setItem(CLAVE, JSON.stringify(avance)); } catch { /* ver arriba */ }
  pintarAvance();
}

function anotar(letra) {
  const dia = clave(fechaHace(0));
  avance.dias[dia] = (avance.dias[dia] ?? 0) + 1;
  avance.letras[letra] = (avance.letras[letra] ?? 0) + 1;
  guardarAvance();
}

function pintarAvance() {
  const cuenta = (n) => avance.dias[clave(fechaHace(n))] ?? 0;
  $("n-letras").textContent = Object.keys(avance.letras).length;
  $("n-hoy").textContent = cuenta(0);
  // la racha sigue viva si hoy todavía no practicó, pero ayer sí
  let i = cuenta(0) ? 0 : 1, racha = 0;
  while (cuenta(i++)) racha++;
  $("n-dias").textContent = racha;

  const semana = [6, 5, 4, 3, 2, 1, 0].map((n) => ({ n, total: cuenta(n), dia: fechaHace(n) }));
  const tope = Math.max(1, ...semana.map((x) => x.total));
  $("barras").replaceChildren(...semana.map(({ n, total, dia }) => {
    const li = document.createElement("li"), num = document.createElement("b"), via = document.createElement("span"), barra = document.createElement("i"), nombre = document.createElement("span");
    const largo = dia.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
    li.title = `${largo}: ${total}`;
    num.textContent = total || "";
    via.className = "via";
    barra.style.height = `${(100 * total) / tope}%`;
    via.append(barra);
    nombre.textContent = n === 0 ? "hoy" : dia.toLocaleDateString("es-PE", { weekday: "short" }).slice(0, 3);
    if (n === 0) nombre.className = "hoy";
    li.append(num, via, nombre);
    return li;
  }));

  let visibles = 0;
  [...$("letras").children].forEach((b, j) => {
    const letra = leccion.letras[j].letra, hecha = letra in avance.letras;
    b.classList.toggle("lograda", hecha);
    b.setAttribute("aria-label", `Letra ${letra}${hecha ? ", practicada" : ""}`);
    b.hidden = (filtro === "faltan" && hecha) || (filtro === "hechas" && !hecha);
    if (!b.hidden) visibles++;
  });
  $("sin-letras").hidden = visibles > 0;
  $("sin-letras").textContent = filtro === "hechas" ? "Aún no hay letras practicadas. Enciende la cámara y haz la primera." : "Ya practicaste las 27 letras.";
}

// ---------- Lección ----------
async function cargar() {
  const r = await fetch("lecciones/peru.json?v=8");
  if (!r.ok) throw new Error("No se pudo cargar la lección");
  leccion = await r.json();
  leccion.letras.forEach((l, i) => {
    const b = document.createElement("button");
    b.append(Object.assign(document.createElement("img"), { src: foto(l.letra), alt: "", width: 52, height: 52 }), l.letra);
    b.addEventListener("click", () => {
      elegir(i);
      if (matchMedia("(max-width:900px)").matches) $("titulo-letra").scrollIntoView({ block: "start" });
    });
    $("letras").append(b);
  });
  pintarAvance();
  elegir(0);
}

function elegir(i) {
  if (captura) return;
  actual = i;
  const l = leccion.letras[i];
  [...$("letras").children].forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  $("titulo-letra").textContent = `Letra ${l.letra}`;
  $("descripcion").textContent = l.descripcion;
  const img = Object.assign(document.createElement("img"), {
    src: foto(l.letra),
    alt: `Imagen de la letra ${l.letra}`,
  });
  $("dibujo").replaceChildren(img);
  reiniciar();
  aviso(camara.encendida ? "Muestra la mano a la cámara." : "Enciende la cámara para empezar.");
}

function reiniciar() {
  desde = null;
  aprobada = false;
  recientes = [];
  trazo = [];
  progreso(0);
}

// ---------- Mensajes ----------
function aviso(texto, clase = "") {
  const c = $("consejo");
  if (c.textContent !== texto) c.textContent = texto;
  c.className = clase;
}
const progreso = (x) => ($("progreso").firstElementChild.style.transform = `scaleX(${x})`);

// ---------- Cámara ----------
const camara = new Camara({
  video,
  lienzo: $("lienzo"),
  alCuadro: procesar,
  alVelocidad: (n) => ($("velocidad").textContent = n ? `${n} imágenes por segundo` : ""),
  alApagar: apagado,
});

async function encender() {
  $("encender").disabled = true;
  try {
    await camara.encender({ frontal: true, alEstado: aviso });
    $("inicio").hidden = true;
    $("apagar").hidden = false;
    reiniciar();
    aviso("Muestra la mano a la cámara.");
  } catch (e) {
    console.error(e);
    aviso(e.mensaje, "corregir");
  } finally {
    $("encender").disabled = false;
  }
}

function apagado() {
  if (captura) terminarCaptura("Se apagó la cámara. No se guardó el ejemplo.");
  $("inicio").hidden = false;
  $("apagar").hidden = true;
  reiniciar();
  aviso("Cámara apagada.");
}

// ---------- Revisión ----------
function procesar(r, ahora) {
  const puntos = r.worldLandmarks[0];
  const resultado = puntos ? verificar(leccion.letras[actual], puntos) : null;
  const letra = leccion.letras[actual];
  if (captura) {
    camara.pintar(r.landmarks[0]);
    return registrar(puntos, r.landmarks[0], resultado, ahora);
  }
  // El pulgar tapado no se ve bien: en esas letras no se aprueba ni se corrige.
  if (resultado && letra.pulgar_oculto) {
    resultado.errores = resultado.errores.filter((e) => e.dedo !== "pulgar");
    resultado.correcta = resultado.errores.length === 0;
  }
  camara.pintar(r.landmarks[0], resultado?.errores[0]?.dedo);

  if (!resultado) {
    reiniciarSiNoAprobo();
    if (!aprobada) aviso("No veo tu mano. Acércala y busca buena luz.");
    return;
  }
  if (aprobada) return;
  if (letra.movimiento) return conMovimiento(letra, resultado, r.landmarks[0], ahora);
  if (resultado.correcta) {
    desde ??= ahora;
    recientes = [];
    progreso(Math.min(1, (ahora - desde) / MANTENER_MS));
    if (ahora - desde >= MANTENER_MS) {
      aprobada = true;
      anotar(letra.letra);
      if (letra.pulgar_oculto) aviso("Los dedos parecen bien. No puedo ver el pulgar: compáralo con la foto.");
      else aviso(`¡Bien! Cumple lo que reviso de la ${letra.letra}.`, "bien");
    } else aviso("Así. Mantén la posición…", "bien");
    return;
  }
  desde = null;
  progreso(0);
  recientes = recientes.filter((x) => ahora - x.t < VENTANA_MS * 1.5).concat({ t: ahora, texto: resultado.errores[0].texto });
  if (ahora - recientes[0].t < VENTANA_MS) return;
  const masRepetido = moda(recientes.map((x) => x.texto));
  if (masRepetido.veces >= recientes.length / 2) aviso(masRepetido.valor, "corregir");
}

// Letras con movimiento: se aprueban cuando, en la última ventana, la forma fue
// correcta en buena parte de los cuadros y la mano recorrió lo suficiente.
function conMovimiento(letra, resultado, imagen, ahora) {
  trazo = trazo.filter((c) => ahora - c.t < MOVIMIENTO.ventanaMs).concat({ t: ahora, imagen, ok: resultado.correcta });
  const bien = trazo.filter((c) => c.ok);
  const forma = bien.length / trazo.length;
  const largo = recorrido(bien, letra.movimiento.punto);
  const lleno = ahora - trazo[0].t > MOVIMIENTO.ventanaMs * 0.6;
  progreso(forma >= MOVIMIENTO.formaMin ? Math.min(1, largo / letra.movimiento.minimo) : 0);
  if (lleno && forma >= MOVIMIENTO.formaMin && largo >= letra.movimiento.minimo) {
    aprobada = true;
    progreso(1);
    anotar(letra.letra);
    if (letra.pulgar_oculto) aviso("La forma y el movimiento parecen bien. No puedo ver el pulgar: compáralo con la foto.");
    else aviso(`¡Bien! Cumple lo que reviso de la ${letra.letra}.`, "bien");
    return;
  }
  if (resultado.correcta) {
    recientes = [];
    return aviso(`Bien la forma. ${letra.movimiento.texto}`, "bien");
  }
  recientes = recientes.filter((x) => ahora - x.t < VENTANA_MS * 1.5).concat({ t: ahora, texto: resultado.errores[0].texto });
  if (ahora - recientes[0].t < VENTANA_MS) return;
  const masRepetido = moda(recientes.map((x) => x.texto));
  if (masRepetido.veces >= recientes.length / 2) aviso(masRepetido.valor, "corregir");
}

function reiniciarSiNoAprobo() {
  if (aprobada) return;
  desde = null;
  recientes = [];
  trazo = [];
  progreso(0);
}

function moda(lista) {
  const n = new Map();
  for (const x of lista) n.set(x, (n.get(x) ?? 0) + 1);
  const [valor, veces] = [...n].sort((a, b) => b[1] - a[1])[0];
  return { valor, veces };
}

// ---------- Ejemplos para medir ----------
const CUENTA_MS = 3000, CAPTURA_MS = 1000;
const estado = (t) => ($("estado-pruebas").textContent = t);

function grabar() {
  const codigo = $("codigo").value.trim().toUpperCase();
  if (!$("consentimiento").checked) return estado("Primero confirma que la persona es mayor de edad y aceptó.");
  if (!/^P\d{2}$/.test(codigo)) return estado("Escribe un código como P01. No uses el nombre.");
  if (!camara.encendida) return estado("Enciende la cámara primero.");
  captura = { codigo, letra: leccion.letras[actual].letra, intento: $("intento").value, inicio: performance.now(), cuadros: [], vistos: 0 };
  $("grabar").disabled = true;
  reiniciar();
}

function registrar(puntos, imagen, resultado, ahora) {
  const t = ahora - captura.inicio;
  if (t < CUENTA_MS) return aviso(`Prepara la letra ${captura.letra}: ${Math.ceil((CUENTA_MS - t) / 1000)}`);
  if (t < CUENTA_MS + CAPTURA_MS) {
    aviso("No te muevas…");
    captura.vistos++;
    if (puntos) {
      captura.cuadros.push({ mundo: comoLista(puntos), imagen: comoLista(imagen), correcta: resultado.correcta, dedo: resultado.errores[0]?.dedo ?? null });
    }
    return;
  }
  const c = captura.cuadros;
  if (!c.length || c.length < captura.vistos / 2) return terminarCaptura("No se vio bien la mano. No se guardó el ejemplo.");
  const aprobo = c.filter((x) => x.correcta).length > c.length / 2;
  const dedos = c.filter((x) => !x.correcta).map((x) => x.dedo);
  ejemplos.push({
    codigo: captura.codigo, letra: captura.letra, intento: captura.intento,
    aprobada: aprobo, dedo_corregido: aprobo ? null : moda(dedos).valor,
    fecha: hoy(), alto: video.videoHeight, ancho: video.videoWidth, cuadros: c,
  });
  descargado = false;
  terminarCaptura();
}

function terminarCaptura(mensaje) {
  captura = null;
  $("grabar").disabled = false;
  contar(mensaje);
  aviso("Muestra la mano a la cámara.");
}

function contar(mensaje = "") {
  const n = ejemplos.length;
  $("descargar").disabled = $("borrar").disabled = n === 0;
  // No se dice si aprobó: saberlo cambiaría lo que la persona hace después.
  estado(`${mensaje} ${n} ${n === 1 ? "ejemplo" : "ejemplos"}. Se pierden si cierras la página sin descargarlos.`.trim());
}

async function descargar() {
  const datos = { version: 1, tipo: "prueba", pais: leccion.pais, ejemplos };
  estado(await entregar(`ejemplos_${hoy()}_${Date.now()}.json`, datos));
  descargado = true;
}

// ---------- Eventos ----------
$("encender").addEventListener("click", encender);
$("apagar").addEventListener("click", () => camara.apagar());
$("siguiente").addEventListener("click", () => elegir((actual + 1) % leccion.letras.length));
$("zurda").addEventListener("change", (e) => $("dibujo").classList.toggle("zurda", e.target.checked));
$("filtros").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  filtro = b.dataset.filtro;
  [...$("filtros").children].forEach((x) => x.setAttribute("aria-pressed", x === b));
  pintarAvance();
});
$("borrar-avance").addEventListener("click", () => {
  if (!confirm("¿Borrar tu avance de este navegador? No se puede deshacer.")) return;
  avance = { dias: {}, letras: {} };
  guardarAvance();
});
$("grabar").addEventListener("click", grabar);
$("descargar").addEventListener("click", descargar);
$("borrar").addEventListener("click", () => { ejemplos.pop(); descargado = ejemplos.length === 0; contar(); });
addEventListener("beforeunload", (e) => { if (!descargado) e.preventDefault(); });

cargar().catch((e) => {
  console.error(e);
  aviso("No se pudo cargar la lección. Recarga la página.", "corregir");
});
