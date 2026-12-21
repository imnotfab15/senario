// Arma la hoja de revisión con los mismos datos, dibujos y mensajes que usa la práctica.
import { dibujar } from "./dibujo.js?v=2";
import { mensajesPosibles } from "./verificar.js?v=3";

// Mensajes fijos de app.js e index.html que también ve la persona.
const GENERALES = [
  "Prototipo: ninguna persona sorda lo ha validado todavía",
  "El video se analiza en este equipo. No se guarda ni se envía.",
  "Muestra la mano a la cámara.",
  "No veo tu mano. Acércala y busca buena luz.",
  "Así. Mantén la posición…",
  "¡Bien! Cumple lo que reviso de la L.",
  "Los dedos parecen bien. No puedo ver el pulgar: compáralo con el dibujo.",
  "El abecedario sirve para nombres y palabras sin seña. No es toda la lengua, que también usa el rostro y el cuerpo.",
];

const el = (tag, props = {}, ...hijos) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...hijos);
  return e;
};
const caja = () => el("span", { className: "caja", role: "img", ariaLabel: "casilla" });
const opcion = (texto) => el("span", {}, caja(), " ", texto);

function fila(texto) {
  return el("tr", {}, el("td", { textContent: texto }), el("td", { className: "marca" }, caja()),
    el("td", { className: "marca" }, caja()), el("td", { className: "escribir" }));
}

function tabla(textos) {
  return el("table", {},
    el("thead", {}, el("tr", {}, ...["Mensaje", "Bien", "Cambiar", "Cómo lo dirías"].map((t, i) =>
      el("th", { textContent: t, className: i === 1 || i === 2 ? "marca" : "" })))),
    el("tbody", {}, ...textos.map(fila)));
}

const { letras } = await (await fetch("lecciones/peru.json?v=6")).json();
const alfabeto = await (await fetch("lecciones/peru_alfabeto.json?v=5")).json();
for (const l of letras) {
  const figura = el("div");
  const conDibujo = ["afuera", "cruzado", "junto_indice", "debajo"].includes(l.pulgar) && Object.keys(l.dedos).length === 4;
  if (conDibujo) figura.innerHTML = dibujar(l); // SVG generado por nuestro propio código, sin datos externos
  const unicos = [...new Set(mensajesPosibles(l).map((m) => m.texto))];
  document.getElementById("letras").append(
    el("section", { className: "letra" },
      el("div", { className: "cabeza" }, figura,
        el("div", {},
          el("h2", { textContent: `Letra ${l.letra}` }),
          el("p", { textContent: l.descripcion }),
          l.pulgar_oculto ? el("p", { className: "nota", textContent: "En esta letra la cámara no ve bien el pulgar. La página no lo califica." }) : "",
          el("p", { className: "opciones" }, "¿La seña es correcta en el Perú? ", opcion("Sí"), opcion("No"), opcion("Depende de la región")),
          l.movimiento ? el("p", { className: "nota", textContent: "Tiene movimiento." }) : "",
          conDibujo ? el("p", { className: "opciones" }, "¿Se entiende el dibujo? ", opcion("Sí"), opcion("No")) : "")),
      el("p", { textContent: "Mensajes que puede mostrar si algo está mal:" }),
      tabla(unicos),
      el("p", { textContent: "Comentarios:" }), el("span", { className: "linea" })));
}
const conRegla = new Set(letras.map((l) => l.letra));
document.getElementById("parte2").hidden = alfabeto.letras.every((l) => conRegla.has(l.letra));
document.getElementById("resto").append(...alfabeto.letras.filter((l) => !conRegla.has(l.letra)).map((l) =>
  el("tr", {},
    el("td", { className: "estrecha", textContent: l.letra }),
    el("td", {}, l.descripcion,
      l.movimiento ? el("span", { className: "nota", textContent: " Tiene movimiento." }) : "",
      l.lectura_dudosa ? el("span", {}, " ", el("span", { className: "dudosa", textContent: "dibujo poco claro" })) : ""),
    ...[0, 1, 2].map(() => el("td", { className: "marca" }, caja())),
    el("td", { className: "escribir" }))));
document.getElementById("digrafos").textContent = alfabeto.digrafos;
document.getElementById("generales").append(...GENERALES.map(fila));
document.getElementById("imprimir").addEventListener("click", () => print());
