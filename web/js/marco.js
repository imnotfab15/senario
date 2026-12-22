// Lo que se ve igual en todas las secciones: letra, franja, contador «11 de 27» y panel «Tu avance».
import { $, el, foto, cargarLeccion, avance, borrarAvance, fechaHace, hechasHace, repaso } from "./comun.js?v=2";

const TOTAL = 27;
let letras = [];
const cifra = (n, texto) => el("div", {}, el("b", { textContent: n }), texto);
const seccion = (titulo, ...hijos) => [el("h3", { textContent: titulo }), ...hijos];

const cifras = el("div", { className: "cifras" });
const lista = el("ul", { className: "repaso" });
const sinRepaso = el("p", { textContent: "No tienes letras pendientes. Prueba el Reto." });
const barras = el("ul", { className: "barras" });
const cerrar = el("button", { type: "button", className: "cerrar", textContent: "Cerrar" });
const borrar = el("button", { type: "button", className: "enlace", textContent: "Borrar mi avance" });
const parrafo = (t) => el("p", { className: "pequena", textContent: t });
const panel = el("dialog", { className: "panel" },
  el("header", {}, el("h2", { id: "titulo-avance", textContent: "Tu avance" }), cerrar),
  cifras,
  ...seccion("Te conviene practicar", lista, sinRepaso),
  ...seccion("Señas bien hechas en los últimos 7 días", barras),
  parrafo("Tu avance se guarda solo en este navegador."), borrar,
  ...seccion("Sobre Señario",
    parrafo("El abecedario sirve para nombres y palabras sin seña. No es toda la Lengua de Señas Peruana, que también usa el rostro y el cuerpo."),
    parrafo("Es un prototipo revisado con una persona sorda; faltan pruebas con más personas. Si haces bien una letra y no la aprueba, puede ser error de la página."),
    parrafo("Letras según la guía del Ministerio de Educación del Perú (2015). Imágenes hechas con inteligencia artificial. Detección de la mano: MediaPipe, de Google.")));
panel.setAttribute("aria-labelledby", "titulo-avance");
document.body.append(panel);

// Se llama cada vez que sale bien una seña.
export function pintarAvance() {
  const n = Object.keys(avance.letras).length;
  const relleno = el("i");
  relleno.style.transform = `scaleX(${n / TOTAL})`;
  $("abrir-avance").replaceChildren(el("b", { textContent: n }), `de ${TOTAL} letras`, el("i", {}, relleno));
  $("abrir-avance").setAttribute("aria-label", `Tu avance: ${n} de ${TOTAL} letras practicadas`);
  $("abrir-avance").hidden = false;
}

function pintarPanel() {
  // la racha sigue viva si hoy todavía no practicó, pero ayer sí
  let i = hechasHace(0) ? 0 : 1, racha = 0;
  while (hechasHace(i++)) racha++;
  cifras.replaceChildren(
    cifra(Object.keys(avance.letras).length, `de ${TOTAL} letras practicadas`),
    cifra(hechasHace(0), "señas bien hechas hoy"),
    cifra(racha, racha === 1 ? "día seguido" : "días seguidos"));

  const semana = [6, 5, 4, 3, 2, 1, 0].map((n) => ({ n, total: hechasHace(n), dia: fechaHace(n) }));
  const tope = Math.max(1, ...semana.map((x) => x.total));
  barras.replaceChildren(...semana.map(({ n, total, dia }) => {
    const barra = el("i");
    barra.style.height = `${(100 * total) / tope}%`;
    return el("li", { title: `${dia.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" })}: ${total}` },
      el("b", { textContent: total || "" }), el("span", { className: "via" }, barra),
      el("span", { className: n ? "" : "hoy", textContent: n ? dia.toLocaleDateString("es-PE", { weekday: "short" }).slice(0, 3) : "hoy" }));
  }));

  lista.replaceChildren(...repaso(letras).map(({ letra, motivo }) => el("li", {},
    el("a", { href: `./?letra=${encodeURIComponent(letra)}` }, el("img", { src: foto(letra), alt: "" }),
      el("span", {}, el("b", { textContent: `Letra ${letra}` }), motivo)))));
  sinRepaso.hidden = lista.children.length > 0;
}

$("abrir-avance").addEventListener("click", async () => {
  try { if (!letras.length) letras = (await cargarLeccion()).letras.map((l) => l.letra); } catch (e) { console.error(e); }
  pintarPanel();
  panel.showModal();
  panel.scrollTop = 0;
});
cerrar.addEventListener("click", () => panel.close());
panel.addEventListener("click", (e) => { if (e.target === panel) panel.close(); });
borrar.addEventListener("click", () => {
  if (!confirm("¿Borrar tu avance de este navegador? No se puede deshacer.")) return;
  borrarAvance();
  pintarAvance();
  pintarPanel();
  dispatchEvent(new Event("avance-borrado"));
});
pintarAvance();

// ---------- Piezas de la ficha y la franja ----------
// Letra gigante de la ficha. «Letra» solo se lee con lector de pantalla.
export const titular = (letra) =>
  $("titulo-letra").replaceChildren(el("span", { className: "oculto", textContent: "Letra " }), letra);

// Marca en una lista de botones la letra elegida y las ya practicadas.
export function marcarLetras(zona, letras, elegida, hechas) {
  [...zona.children].forEach((b, i) => {
    const { letra } = letras[i], hecha = letra in hechas;
    b.setAttribute("aria-pressed", i === elegida);
    b.classList.toggle("lograda", hecha);
    b.setAttribute("aria-label", `Letra ${letra}${hecha ? ", practicada" : ""}`);
  });
}

// Deja un elemento a la vista moviendo solo su lista, nunca la página.
export function centrar(zona, hijo) {
  const z = zona.getBoundingClientRect(), h = hijo.getBoundingClientRect();
  if (h.left < z.left || h.right > z.right) zona.scrollLeft += h.left - z.left - (z.width - h.width) / 2;
  if (h.top < z.top || h.bottom > z.bottom) zona.scrollTop += h.top - z.top - (z.height - h.height) / 2;
}

// Los 10 cuadros de la franja en los juegos. resultados: lista de true o false.
export function pintarPuntos(total, resultados, actual) {
  $("puntos").replaceChildren(...Array.from({ length: total }, (_, i) => {
    const r = resultados[i];
    const li = el("li", { className: r === undefined ? (i === actual ? "ya" : "") : r ? "bien" : "mal", textContent: r === undefined ? i + 1 : r ? "✓" : "✕" });
    if (r !== undefined) li.setAttribute("aria-label", `${i + 1}: ${r ? "bien" : "mal"}`);
    if (i === actual) li.setAttribute("aria-current", "step");
    return li;
  }));
}
