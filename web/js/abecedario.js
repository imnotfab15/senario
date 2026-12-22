import { $, el, foto, cargarLeccion, avance } from "./comun.js?v=2";

cargarLeccion().then(({ letras }) => {
  $("fotos").append(...letras.map((l) => el("li", {},
    el("a", { href: `./?letra=${encodeURIComponent(l.letra)}`, className: l.letra in avance.letras ? "lograda" : "" },
      el("img", { src: foto(l.letra), alt: "", loading: "lazy", width: 512, height: 512 }),
      el("h2", { textContent: l.letra, ariaLabel: `Letra ${l.letra}${l.letra in avance.letras ? ", practicada" : ""}` }),
      el("p", { textContent: l.descripcion })))));
}).catch((e) => {
  console.error(e);
  $("error").hidden = false;
});
