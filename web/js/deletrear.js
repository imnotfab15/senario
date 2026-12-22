import { $, el, foto, cargarLeccion, deletrear, anotarBien, anotarFallo } from "./comun.js?v=2";
import { Revisor } from "./revisor.js?v=1";
import { aviso, progreso, montarCamara } from "./pantalla.js?v=4";
import { pintarAvance, titular, centrar } from "./marco.js?v=1";

const PAUSA_MS = 1100; // para leer el mensaje antes de pasar a la siguiente letra
const POR_LETRA_MS = 1200;
let L, letras = [], hechas = new Set(), actual = -1, espera = null, muestra = null;

const revisor = new Revisor({
  aviso, progreso,
  alAprobar(l) {
    anotarBien(l.letra);
    pintarAvance();
    hechas.add(actual);
    pintar();
    espera = setTimeout(() => ir(siguiente()), PAUSA_MS);
  },
  alAtascar: (l, texto) => anotarFallo(l.letra, texto),
});
const camara = montarCamara({
  alCuadro(r, ahora) {
    if (actual < 0 || muestra) return camara.pintar(r.landmarks[0]);
    camara.pintar(r.landmarks[0], revisor.aprobada ? null : revisor.ver(r, ahora));
  },
  alEncender: () => { parar(); ir(siguiente()); },
});

// Próxima letra pendiente después de la actual; -1 si ya están todas.
function siguiente() {
  const orden = letras.map((_, i) => (Math.max(actual, 0) + i) % letras.length);
  return orden.find((i) => letras[i] !== " " && !hechas.has(i)) ?? -1;
}

function escribir() {
  parar();
  letras = deletrear($("nombre").value);
  hechas = new Set();
  actual = -1;
  const texto = letras.join("");
  $("tira").replaceChildren(...letras.map((l, i) => {
    if (l === " ") return el("li", { className: "espacio", ariaHidden: "true" });
    const b = el("button", { type: "button" }, el("img", { src: foto(l), alt: "", width: 96, height: 96 }), l);
    b.addEventListener("click", () => { parar(); ir(i); });
    return el("li", {}, b);
  }));
  const dobles = ["LL", "RR"].filter((d) => texto.includes(d));
  $("dobles").hidden = !dobles.length;
  $("dobles").textContent = `${dobles.join(" y ")}: en la LSP se repite la letra con un movimiento corto al costado. La cámara revisa cada letra por separado.`;
  $("ver").disabled = $("encender").disabled = !letras.length;
  $("zona").hidden = !letras.length;
  $("vacio").hidden = letras.length > 0;
  $("reiniciar").hidden = true;
  if (letras.length) return ir(siguiente());
  progreso(0);
  aviso("Escribe un nombre para empezar.");
}

function ir(i) {
  clearTimeout(espera);
  if (i < 0) {
    actual = -1;
    pintar();
    progreso(1);
    return aviso(`¡Listo! Deletreaste ${$("nombre").value.trim()}.`, "bien");
  }
  actual = i;
  revisor.fijar(L[letras[i]]);
  if (camara.encendida) aviso(`Haz la ${letras[i]}.`);
  else aviso("Enciende la cámara para practicarlo, o pulsa «Ver en orden».");
  pintar();
}

function pintar() {
  [...$("tira").children].forEach((li, i) => {
    const b = li.firstElementChild;
    if (!b) return;
    b.classList.toggle("lograda", hechas.has(i));
    b.setAttribute("aria-label", `${letras[i]}${hechas.has(i) ? ", bien hecha" : ""}`);
    if (i === actual) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
  });
  if ($("tira").children[actual]) centrar($("tira"), $("tira").children[actual]);
  $("reiniciar").hidden = !hechas.size;
  const total = letras.filter((l) => l !== " ").length;
  $("cuenta").textContent = `${hechas.size} de ${total} letras`;
  const l = letras[actual] ?? letras.findLast((x) => x !== " ");
  if (!l) return;
  titular(l);
  $("dibujo").firstElementChild.src = foto(l);
  $("dibujo").firstElementChild.alt = `Seña de la letra ${l}`;
  $("descripcion").textContent = L[l].descripcion;
}

// ---------- Ver las señas en orden ----------
function parar() {
  clearTimeout(espera);
  clearInterval(muestra);
  muestra = null;
  $("ver").textContent = "Ver en orden";
}
function ver() {
  if (muestra) { parar(); return ir(siguiente()); }
  parar();
  const orden = letras.map((_, i) => i).filter((i) => letras[i] !== " ");
  let k = 0;
  const paso = () => {
    if (k >= orden.length) { parar(); actual = -1; return ir(siguiente()); }
    actual = orden[k++];
    aviso(`Mira la ${letras[actual]}.`);
    pintar();
  };
  muestra = setInterval(paso, POR_LETRA_MS);
  $("ver").textContent = "Detener";
  paso();
}

$("ver").addEventListener("click", ver);
$("nombre").addEventListener("input", escribir);
$("saltar").addEventListener("click", () => {
  parar();
  const orden = letras.map((_, k) => (actual + 1 + k) % letras.length);
  ir(orden.find((i) => letras[i] !== " " && !hechas.has(i)) ?? -1);
});
$("reiniciar").addEventListener("click", () => { parar(); hechas = new Set(); actual = -1; ir(siguiente()); });

cargarLeccion().then((d) => {
  L = Object.fromEntries(d.letras.map((l) => [l.letra, l]));
  escribir();
}).catch((e) => {
  console.error(e);
  $("vacio-texto").textContent = "No se pudieron cargar las letras. Recarga la página.";
});
