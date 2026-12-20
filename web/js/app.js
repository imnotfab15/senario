import { FilesetResolver, HandLandmarker } from "../vendor/mediapipe/vision_bundle.mjs";
import { DEDOS } from "./mano.js";
import { verificar } from "./verificar.js";
import { dibujar } from "./dibujo.js";

const $ = (id) => document.getElementById(id);
const video = $("video");
const lienzo = $("lienzo");
const ctx = lienzo.getContext("2d");

const MANTENER_MS = 800; // tiempo que la letra debe sostenerse para aprobarla
const VENTANA_MS = 700; // tiempo que se observa antes de elegir la corrección más repetida

let leccion, actual = 0;
let detector = null, flujo = null, ultimoTiempo = -1;
let desde = null, aprobada = false, recientes = [];
let cuadros = [];
let captura = null;
const ejemplos = [];
let descargado = true;

// ---------- Lección ----------
async function cargar() {
  const r = await fetch("lecciones/peru.json?v=3");
  if (!r.ok) throw new Error("No se pudo cargar la lección");
  leccion = await r.json();
  leccion.letras.forEach((l, i) => {
    const b = document.createElement("button");
    b.textContent = l.letra;
    b.addEventListener("click", () => elegir(i));
    $("letras").append(b);
  });
  elegir(0);
}

function elegir(i) {
  if (captura) return;
  actual = i;
  const l = leccion.letras[i];
  [...$("letras").children].forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  $("titulo-letra").textContent = `Letra ${l.letra}`;
  $("descripcion").textContent = l.descripcion;
  $("dibujo").innerHTML = dibujar(l);
  reiniciar();
  aviso(flujo ? "Muestra la mano a la cámara." : "Enciende la cámara para empezar.");
}

function reiniciar() {
  desde = null;
  aprobada = false;
  recientes = [];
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
async function crearDetector() {
  const archivos = await FilesetResolver.forVisionTasks(new URL("vendor/mediapipe/wasm", document.baseURI).href);
  const opciones = (delegate) => ({
    baseOptions: { modelAssetPath: "vendor/mediapipe/hand_landmarker.task", delegate },
    runningMode: "VIDEO",
    numHands: 1,
  });
  try {
    return await HandLandmarker.createFromOptions(archivos, opciones("GPU"));
  } catch {
    return HandLandmarker.createFromOptions(archivos, opciones("CPU"));
  }
}

const ERRORES_CAMARA = {
  NotAllowedError: "No diste permiso para usar la cámara. Actívalo en el navegador e inténtalo de nuevo.",
  NotFoundError: "No encontré ninguna cámara.",
  NotReadableError: "Otra aplicación está usando la cámara. Ciérrala e inténtalo de nuevo.",
};

async function encender() {
  if (!navigator.mediaDevices?.getUserMedia) {
    aviso("Este navegador no permite usar la cámara aquí. Abre la página con https o desde localhost.", "corregir");
    return;
  }
  $("encender").disabled = true;
  try {
    aviso("Pidiendo permiso para la cámara…");
    flujo = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
      audio: false,
    });
    video.srcObject = flujo;
    await video.play();
    aviso("Preparando el detector de manos…");
    detector ??= await crearDetector();
    $("inicio").hidden = true;
    $("apagar").hidden = false;
    flujo.getVideoTracks()[0].addEventListener("ended", apagar);
    reiniciar();
    aviso("Muestra la mano a la cámara.");
    programar();
  } catch (e) {
    console.error(e);
    apagar();
    aviso(ERRORES_CAMARA[e.name] ?? "No se pudo iniciar. Recarga la página e inténtalo de nuevo.", "corregir");
  } finally {
    $("encender").disabled = false;
  }
}

function apagar() {
  flujo?.getTracks().forEach((t) => t.stop());
  flujo = null;
  video.srcObject = null;
  if (captura) terminarCaptura("Se apagó la cámara. No se guardó el ejemplo.");
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  $("inicio").hidden = false;
  $("apagar").hidden = true;
  $("velocidad").textContent = "";
  ultimoTiempo = -1;
  cuadros = [];
  reiniciar();
  aviso("Cámara apagada.");
}

// Una revisión por cada imagen nueva de la cámara, sin repetir la misma.
function programar() {
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(ciclo);
  else requestAnimationFrame(ciclo);
}

function ciclo() {
  if (!flujo) return;
  if (video.readyState >= 2 && video.currentTime !== ultimoTiempo) {
    ultimoTiempo = video.currentTime;
    const ahora = performance.now();
    procesar(detector.detectForVideo(video, ahora), ahora);
    cuadros = cuadros.filter((t) => ahora - t < 2000).concat(ahora);
    if (cuadros.length > 2)
      $("velocidad").textContent = `${Math.round(((cuadros.length - 1) * 1000) / (ahora - cuadros[0]))} imágenes por segundo`;
  }
  programar();
}

// ---------- Revisión ----------
function procesar(r, ahora) {
  const puntos = r.worldLandmarks[0];
  const resultado = puntos ? verificar(leccion.letras[actual], puntos) : null;
  const letra = leccion.letras[actual];
  if (captura) {
    pintar(r.landmarks[0], null);
    return registrar(puntos, r.landmarks[0], resultado, ahora);
  }
  // El pulgar tapado no se ve bien: en esas letras no se aprueba ni se corrige.
  if (resultado && letra.pulgar_oculto) {
    resultado.errores = resultado.errores.filter((e) => e.dedo !== "pulgar");
    resultado.correcta = resultado.errores.length === 0;
  }
  pintar(r.landmarks[0], resultado);

  if (!resultado) {
    reiniciarSiNoAprobo();
    if (!aprobada) aviso("No veo tu mano. Acércala y busca buena luz.");
    return;
  }
  if (aprobada) return;
  if (resultado.correcta) {
    desde ??= ahora;
    recientes = [];
    progreso(Math.min(1, (ahora - desde) / MANTENER_MS));
    if (ahora - desde >= MANTENER_MS) {
      aprobada = true;
      if (letra.pulgar_oculto) aviso("Los dedos parecen bien. No puedo ver el pulgar: compáralo con el dibujo.");
      else {
        $("letras").children[actual].classList.add("lograda");
        aviso(`¡Bien! Cumple lo que reviso de la ${letra.letra}.`, "bien");
      }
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

function reiniciarSiNoAprobo() {
  if (aprobada) return;
  desde = null;
  recientes = [];
  progreso(0);
}

function moda(lista) {
  const n = new Map();
  for (const x of lista) n.set(x, (n.get(x) ?? 0) + 1);
  const [valor, veces] = [...n].sort((a, b) => b[1] - a[1])[0];
  return { valor, veces };
}

function pintar(p, resultado) {
  if (lienzo.width !== video.videoWidth) {
    lienzo.width = video.videoWidth;
    lienzo.height = video.videoHeight;
  }
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  if (!p) return;
  const malo = resultado?.errores[0]?.dedo;
  const grosor = lienzo.width / 130;
  for (const [dedo, idx] of Object.entries(DEDOS)) {
    ctx.strokeStyle = ctx.fillStyle = dedo === malo || malo === "mano" ? "#ff8a3d" : "#c9f158";
    ctx.lineWidth = dedo === malo ? grosor * 1.8 : grosor;
    ctx.beginPath();
    [0, ...idx].forEach((i, k) => ctx[k ? "lineTo" : "moveTo"](p[i].x * lienzo.width, p[i].y * lienzo.height));
    ctx.stroke();
    for (const i of idx) {
      ctx.beginPath();
      ctx.arc(p[i].x * lienzo.width, p[i].y * lienzo.height, grosor * 1.2, 0, 7);
      ctx.fill();
    }
  }
}

// ---------- Ejemplos para medir ----------
const CUENTA_MS = 3000, CAPTURA_MS = 1000;
const hoy = () => new Date().toLocaleDateString("sv"); // AAAA-MM-DD, hora local
const estado = (t) => ($("estado-pruebas").textContent = t);

function grabar() {
  const codigo = $("codigo").value.trim().toUpperCase();
  if (!$("consentimiento").checked) return estado("Primero confirma que la persona es mayor de edad y aceptó.");
  if (!/^P\d{2}$/.test(codigo)) return estado("Escribe un código como P01. No uses el nombre.");
  if (!flujo) return estado("Enciende la cámara primero.");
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
      const lista = (p) => p.map((q) => [q.x, q.y, q.z].map((n) => +n.toFixed(5)));
      captura.cuadros.push({ mundo: lista(puntos), imagen: lista(imagen), correcta: resultado.correcta, dedo: resultado.errores[0]?.dedo ?? null });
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

function descargar() {
  const datos = { version: 1, pais: leccion.pais, ejemplos };
  const url = URL.createObjectURL(new Blob([JSON.stringify(datos)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `ejemplos_${hoy()}_${Date.now()}.json` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  descargado = true;
}

// ---------- Eventos ----------
$("encender").addEventListener("click", encender);
$("apagar").addEventListener("click", apagar);
$("siguiente").addEventListener("click", () => elegir((actual + 1) % leccion.letras.length));
$("zurda").addEventListener("change", (e) => $("dibujo").classList.toggle("zurda", e.target.checked));
$("grabar").addEventListener("click", grabar);
$("descargar").addEventListener("click", descargar);
$("borrar").addEventListener("click", () => { ejemplos.pop(); descargado = ejemplos.length === 0; contar(); });
addEventListener("beforeunload", (e) => { if (!descargado) e.preventDefault(); });

cargar().catch((e) => {
  console.error(e);
  aviso("No se pudo cargar la lección. Recarga la página.", "corregir");
});
