import { $, el, foto, cargarLeccion, avance } from "./comun.js?v=2";
import { titular, marcarLetras, centrar } from "./marco.js?v=1";

cargarLeccion().then(({ letras }) => {
  const boton = (l, ...dentro) => {
    const b = el("button", { type: "button" }, ...dentro, l.letra);
    b.addEventListener("click", () => elegir(l));
    return b;
  };
  $("fotos").append(...letras.map((l) => boton(l, el("img", { src: foto(l.letra), alt: "", width: 512, height: 512 }))));
  $("letras").append(...letras.map((l) => boton(l)));

  function elegir(l) {
    const i = letras.indexOf(l);
    for (const zona of ["fotos", "letras"]) {
      marcarLetras($(zona), letras, i, avance.letras);
      centrar($(zona), $(zona).children[i]);
    }
    titular(l.letra);
    $("dibujo").replaceChildren(el("img", { src: foto(l.letra), alt: `Seña de la letra ${l.letra}` }));
    $("descripcion").textContent = l.descripcion;
    $("practicar").textContent = `Practicar la ${l.letra}`;
    $("practicar").href = `./?letra=${encodeURIComponent(l.letra)}`;
  }
  elegir(letras[0]);
  addEventListener("avance-borrado", () => location.reload());
}).catch((e) => {
  console.error(e);
  $("error").hidden = false;
});
