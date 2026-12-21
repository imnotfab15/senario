// Cámara y detector de manos, compartidos por la práctica y la página de ejemplos.
import { FilesetResolver, HandLandmarker } from "../vendor/mediapipe/vision_bundle.mjs";
import { DEDOS } from "./mano.js";

let detector = null; // se crea una vez: cargar el modelo tarda unos segundos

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

const ERRORES = {
  NotAllowedError: "No diste permiso para usar la cámara. Actívalo en el navegador e inténtalo de nuevo.",
  NotFoundError: "No encontré ninguna cámara.",
  NotReadableError: "Otra aplicación está usando la cámara. Ciérrala e inténtalo de nuevo.",
  OverconstrainedError: "Esta cámara no está disponible. Prueba con la otra.",
};
export const mensajeError = (e) =>
  ERRORES[e?.name] ?? "No se pudo iniciar. Recarga la página e inténtalo de nuevo.";

export class Camara {
  // alCuadro(resultado, ahora) recibe lo que detecta MediaPipe en cada imagen nueva.
  constructor({ video, lienzo, alCuadro, alVelocidad = () => {}, alApagar = () => {} }) {
    Object.assign(this, { video, lienzo, alCuadro, alVelocidad, alApagar });
    this.ctx = lienzo.getContext("2d");
    this.flujo = null;
    this.frontal = true;
    this.ultimo = -1;
    this.tiempos = [];
  }

  get encendida() {
    return this.flujo !== null;
  }

  async encender({ frontal = true, alEstado = () => {} } = {}) {
    if (!navigator.mediaDevices?.getUserMedia)
      throw Object.assign(new Error("Sin cámara"), {
        mensaje: "Este navegador no permite usar la cámara aquí. Abre la página con https o desde localhost.",
      });
    this.apagar(false);
    alEstado("Pidiendo permiso para la cámara…");
    try {
      this.flujo = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: frontal ? "user" : "environment" },
        audio: false,
      });
      this.frontal = frontal;
      this.video.srcObject = this.flujo;
      await this.video.play();
      alEstado("Preparando el detector de manos…");
      detector ??= await crearDetector();
      this.flujo.getVideoTracks()[0].addEventListener("ended", () => this.apagar());
      this.programar();
    } catch (e) {
      this.apagar(false);
      e.mensaje ??= mensajeError(e);
      throw e;
    }
  }

  apagar(avisar = true) {
    if (!this.flujo) return;
    this.flujo.getTracks().forEach((t) => t.stop());
    this.flujo = null;
    this.video.srcObject = null;
    this.ctx.clearRect(0, 0, this.lienzo.width, this.lienzo.height);
    this.ultimo = -1;
    this.tiempos = [];
    this.alVelocidad(null);
    if (avisar) this.alApagar();
  }

  // Una detección por cada imagen nueva de la cámara, sin repetir la misma.
  programar() {
    const seguir = () => this.ciclo();
    if (this.video.requestVideoFrameCallback) this.video.requestVideoFrameCallback(seguir);
    else requestAnimationFrame(seguir);
  }

  ciclo() {
    if (!this.flujo) return;
    const v = this.video;
    if (v.readyState >= 2 && v.currentTime !== this.ultimo) {
      this.ultimo = v.currentTime;
      const ahora = performance.now();
      this.alCuadro(detector.detectForVideo(v, ahora), ahora);
      this.tiempos = this.tiempos.filter((t) => ahora - t < 2000).concat(ahora);
      if (this.tiempos.length > 2)
        this.alVelocidad(Math.round(((this.tiempos.length - 1) * 1000) / (ahora - this.tiempos[0])));
    }
    this.programar();
  }

  // Dibuja los 21 puntos. resaltado: dedo en naranja, o "mano" para toda la mano.
  pintar(p, resaltado = null) {
    const { lienzo, ctx, video } = this;
    if (lienzo.width !== video.videoWidth) {
      lienzo.width = video.videoWidth;
      lienzo.height = video.videoHeight;
    }
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    if (!p) return;
    const grosor = lienzo.width / 130;
    for (const [dedo, idx] of Object.entries(DEDOS)) {
      ctx.strokeStyle = ctx.fillStyle = dedo === resaltado || resaltado === "mano" ? "#ff8a3d" : "#5be3a5";
      ctx.lineWidth = dedo === resaltado ? grosor * 1.8 : grosor;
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
}

// Puntos con 4 decimales: suficiente precisión y archivos más livianos.
export const comoLista = (p) => p.map((q) => [q.x, q.y, q.z].map((n) => Math.round(n * 1e4) / 1e4));
export const hoy = () => new Date().toLocaleDateString("sv"); // AAAA-MM-DD, hora local

// Envía los datos a la laptop si la página se abrió con servidor_celular.py.
// Si no se puede, los descarga como archivo. Devuelve dónde quedaron.
export async function entregar(nombre, datos) {
  const texto = JSON.stringify(datos);
  try {
    const r = await fetch("recibir", { method: "POST", headers: { "Content-Type": "application/json" }, body: texto });
    if (r.ok) return `Enviado a la laptop: ${(await r.json()).archivo}`;
  } catch {
    // sin servidor que reciba: se descarga
  }
  const url = URL.createObjectURL(new Blob([texto], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: nombre }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return `Descargado como ${nombre}`;
}
