import { $, el, foto, cargarLeccion, mezclar, anotarBien, anotarFallo } from "./comun.js?v=1";
import { Revisor } from "./revisor.js?v=1";
import { aviso, progreso, montarCamara, enfocar } from "./pantalla.js?v=3";

const TOTAL = 10, TIEMPO_MS = 20000, PAUSA_MS = 1200, RESPUESTA_MS = 3500;
let letras, ronda = [], n = -1, resultados = [], queda = 0, antes = 0, jugando = false;

// En el reto no se dice qué corregir: solo si se ve la mano y si salió.
function sinPistas(texto, clase) {
  if (clase === "corregir") return aviso("Todavía no. Sigue intentando.");
  if (clase === "bien" && !revisor.aprobada) return aviso("Vas bien. Sigue…", "bien");
  aviso(texto, clase);
}
const revisor = new Revisor({
  aviso: sinPistas, progreso,
  alAprobar(l) {
    anotarBien(l.letra);
    cerrar(true);
    aviso(`¡Bien! Era la ${l.letra}.`, "bien");
  },
  alAtascar: (l, texto) => anotarFallo(l.letra, texto),
});
const camara = montarCamara({
  alCuadro(r, ahora) {
    camara.pintar(r.landmarks[0]);
    if (jugando) revisor.ver(r, ahora);
  },
  alEncender() {
    enfocar("juego");
    if (n < 0) empezar();
    else aviso("Seguimos donde te quedaste.");
  },
  alApagar: () => { if (n >= 0) aviso("Reto en pausa. Enciende la cámara para seguir."); },
});

function empezar() {
  ronda = mezclar(letras).slice(0, TOTAL);
  n = 0;
  resultados = [];
  $("final").hidden = true;
  $("juego").hidden = false;
  pedir();
}

function pedir() {
  const l = ronda[n];
  $("cuenta").textContent = `Letra ${n + 1} de ${TOTAL}`;
  $("letra").textContent = l.letra;
  $("letra").hidden = false;
  $("solucion").hidden = true;
  $("pista").textContent = l.movimiento ? "Esta letra tiene movimiento." : "Hazla y mantén la posición.";
  $("saltar").disabled = false;
  queda = TIEMPO_MS;
  revisor.fijar(l);
  jugando = true;
  aviso(`Haz la ${l.letra} de memoria.`);
}

function cerrar(bien) {
  jugando = false;
  $("saltar").disabled = true;
  resultados.push({ letra: ronda[n].letra, bien });
  $("puntos").replaceChildren(...ronda.map((_, i) => el("li", { className: resultados[i] ? (resultados[i].bien ? "bien" : "mal") : "" })));
  setTimeout(() => (++n < TOTAL ? pedir() : terminar()), bien ? PAUSA_MS : RESPUESTA_MS);
}

function fallar(motivo) {
  const l = ronda[n];
  cerrar(false);
  progreso(0);
  $("letra").hidden = true;
  $("solucion").src = foto(l.letra);
  $("solucion").alt = `Seña de la letra ${l.letra}`;
  $("solucion").hidden = false;
  $("pista").textContent = l.descripcion;
  aviso(`${motivo} Así se hace la ${l.letra}.`, "corregir");
}

function terminar() {
  n = -1;
  const mal = resultados.filter((r) => !r.bien);
  $("juego").hidden = true;
  $("final").hidden = false;
  $("puntaje").textContent = `${TOTAL - mal.length} de ${TOTAL}`;
  $("resumen").textContent = mal.length ? "Practica estas y vuelve a intentarlo:" : "¡Te sabes las 10 de memoria!";
  $("repasar").replaceChildren(...mal.map(({ letra }) => el("li", {}, el("a", { href: `./?letra=${encodeURIComponent(letra)}` },
    el("img", { src: foto(letra), alt: "", width: 96, height: 96 }), el("b", { textContent: letra }), el("span", { textContent: "Practicar" })))));
  camara.apagar(false);
  $("inicio").hidden = false;
  $("apagar").hidden = true;
  $("otra").focus({ preventScroll: true });
}

// El tiempo solo corre con la cámara encendida y la página a la vista.
setInterval(() => {
  const ahora = performance.now(), paso = ahora - antes;
  antes = ahora;
  if (!jugando || !camara.encendida || document.hidden || paso > 1000) return;
  queda = Math.max(0, queda - paso);
  $("tiempo").textContent = `${Math.ceil(queda / 1000)} s`;
  $("reloj").firstElementChild.style.transform = `scaleX(${queda / TIEMPO_MS})`;
  if (queda === 0) fallar("Se acabó el tiempo.");
}, 200);

$("saltar").addEventListener("click", () => jugando && fallar("No pasa nada."));
$("otra").addEventListener("click", () => {
  $("final").hidden = true;
  $("juego").hidden = false;
  $("encender").click();
});

cargarLeccion().then((d) => {
  letras = d.letras;
  $("encender").disabled = false;
}).catch((e) => {
  console.error(e);
  aviso("No se pudieron cargar las letras. Recarga la página.", "corregir");
});
