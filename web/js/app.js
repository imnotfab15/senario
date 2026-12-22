import { comoLista, entregar, hoy } from "./camara.js?v=4";
import { verificar } from "./verificar.js?v=3";
import { $, el, foto, cargarLeccion, avance, anotarBien, anotarFallo } from "./comun.js?v=2";
import { Revisor, moda } from "./revisor.js?v=1";
import { aviso, progreso, montarCamara } from "./pantalla.js?v=4";
import { pintarAvance, titular, marcarLetras, centrar } from "./marco.js?v=1";

const video = $("video");
let leccion, actual = 0;
let captura = null;
const ejemplos = [];
let descargado = true;

// ---------- Lección ----------
async function cargar() {
  leccion = await cargarLeccion();
  $("letras").append(...leccion.letras.map((l, i) => {
    const b = el("button", { type: "button", textContent: l.letra });
    b.addEventListener("click", () => elegir(i));
    return b;
  }));
  // Desde el abecedario o los juegos se llega con ?letra=B
  const pedida = leccion.letras.findIndex((l) => l.letra === new URLSearchParams(location.search).get("letra"));
  elegir(Math.max(0, pedida));
}

function elegir(i) {
  if (captura) return;
  actual = i;
  const l = leccion.letras[i];
  marcar();
  centrar($("letras"), $("letras").children[i]);
  titular(l.letra);
  $("descripcion").textContent = l.descripcion;
  $("dibujo").replaceChildren(el("img", { src: foto(l.letra), alt: `Imagen de la letra ${l.letra}` }));
  revisor.fijar(l);
  aviso(camara.encendida ? "Muestra la mano a la cámara." : "Enciende la cámara para empezar.");
}

function marcar() {
  marcarLetras($("letras"), leccion.letras, actual, avance.letras);
}

// ---------- Cámara y revisión ----------
const revisor = new Revisor({
  aviso, progreso,
  alAprobar: (l) => { anotarBien(l.letra); pintarAvance(); marcar(); },
  alAtascar: (l, texto) => anotarFallo(l.letra, texto),
});
const camara = montarCamara({
  alCuadro(r, ahora) {
    if (!captura) return camara.pintar(r.landmarks[0], revisor.ver(r, ahora));
    camara.pintar(r.landmarks[0]);
    const puntos = r.worldLandmarks[0];
    registrar(puntos, r.landmarks[0], puntos ? verificar(leccion.letras[actual], puntos) : null, ahora);
  },
  alEncender: () => revisor.fijar(leccion.letras[actual]),
  alApagar() {
    if (captura) terminarCaptura("Se apagó la cámara. No se guardó el ejemplo.");
    revisor.fijar(leccion.letras[actual]);
    aviso("Cámara apagada.");
  },
});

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
  progreso(0);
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
  revisor.fijar(leccion.letras[actual]);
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
$("siguiente").addEventListener("click", () => elegir((actual + 1) % leccion.letras.length));
$("zurda").addEventListener("change", (e) => $("dibujo").classList.toggle("zurda", e.target.checked));
addEventListener("avance-borrado", marcar);
// Herramienta interna para medir con personas: solo aparece al abrir la página con ?medir
$("pruebas").hidden = !new URLSearchParams(location.search).has("medir");
$("grabar").addEventListener("click", grabar);
$("descargar").addEventListener("click", descargar);
$("borrar").addEventListener("click", () => { ejemplos.pop(); descargado = ejemplos.length === 0; contar(); });
addEventListener("beforeunload", (e) => { if (!descargado) e.preventDefault(); });

cargar().catch((e) => {
  console.error(e);
  aviso("No se pudo cargar la lección. Recarga la página.", "corregir");
});
