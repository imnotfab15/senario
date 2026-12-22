import { $, el, foto, cargarLeccion, mezclar, opciones, anotarLectura } from "./comun.js?v=2";

const TOTAL = 10;
let L, todas, ronda, n, fallos, respondida;

function empezar() {
  ronda = mezclar(todas).slice(0, TOTAL);
  n = 0;
  fallos = [];
  $("juego").hidden = false;
  $("final").hidden = true;
  preguntar();
}

function preguntar() {
  respondida = false;
  const letra = ronda[n];
  $("cuenta").textContent = `Seña ${n + 1} de ${TOTAL}`;
  $("aciertos").textContent = `${n - fallos.length} aciertos`;
  $("avance-juego").firstElementChild.style.transform = `scaleX(${n / TOTAL})`;
  $("foto").src = foto(letra);
  $("foto").alt = "Seña por adivinar";
  $("opciones").replaceChildren(...opciones(letra, todas).map((o) => {
    const b = el("button", { type: "button", textContent: o });
    b.addEventListener("click", () => responder(o));
    return b;
  }));
  $("respuesta").textContent = "¿Qué letra es?";
  $("respuesta").className = "";
  $("seguir").hidden = true;
}

function responder(elegida) {
  if (respondida) return;
  respondida = true;
  const letra = ronda[n], bien = elegida === letra;
  anotarLectura(letra, elegida);
  if (!bien) fallos.push({ letra, elegida });
  for (const b of $("opciones").children) {
    b.disabled = true;
    if (b.textContent === letra) b.className = "correcta";
    else if (b.textContent === elegida) b.className = "errada";
  }
  $("respuesta").textContent = bien ? `¡Bien! Es la ${letra}.` : `Es la ${letra}, no la ${elegida}. ${L[letra].descripcion}`;
  $("respuesta").className = bien ? "bien" : "corregir";
  $("aciertos").textContent = `${n + 1 - fallos.length} aciertos`;
  $("avance-juego").firstElementChild.style.transform = `scaleX(${(n + 1) / TOTAL})`;
  $("seguir").firstChild.textContent = n + 1 < TOTAL ? "Siguiente " : "Ver resultado ";
  $("seguir").hidden = false;
  $("seguir").focus({ preventScroll: true });
}

function terminar() {
  $("juego").hidden = true;
  $("final").hidden = false;
  $("puntaje").textContent = `${TOTAL - fallos.length} de ${TOTAL}`;
  $("resumen").textContent = fallos.length ? "Mira otra vez las que confundiste:" : "¡Las leíste todas!";
  $("repasar").replaceChildren(...fallos.map(({ letra, elegida }) =>
    el("li", {}, el("a", { href: `./?letra=${encodeURIComponent(letra)}` },
      el("img", { src: foto(letra), alt: "", width: 96, height: 96 }), el("b", { textContent: letra }), el("span", { textContent: `Elegiste ${elegida}` })))));
  $("otra").focus({ preventScroll: true });
}

$("seguir").addEventListener("click", () => (++n < TOTAL ? preguntar() : terminar()));
$("otra").addEventListener("click", empezar);
addEventListener("keydown", (e) => {
  if ($("juego").hidden || respondida || e.ctrlKey || e.metaKey || e.altKey) return;
  $("opciones").children["1234".indexOf(e.key)]?.click();
});

cargarLeccion().then((d) => {
  L = Object.fromEntries(d.letras.map((l) => [l.letra, l]));
  todas = d.letras.map((l) => l.letra);
  empezar();
}).catch((e) => {
  console.error(e);
  $("respuesta").textContent = "No se pudieron cargar las letras. Recarga la página.";
});
