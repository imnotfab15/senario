// El recuadro de la cámara: botones, mensajes y barra de progreso.
import { Camara } from "./camara.js?v=4";
import { $ } from "./comun.js?v=2";

export function aviso(texto, clase = "") {
  const c = $("consejo");
  if (c.textContent !== texto) c.textContent = texto;
  c.className = clase;
}
export const progreso = (x) => ($("progreso").firstElementChild.style.transform = `scaleX(${x})`);

export function montarCamara({ alCuadro, alEncender, alApagar = () => {} }) {
  const camara = new Camara({
    video: $("video"),
    lienzo: $("lienzo"),
    alCuadro,
    alVelocidad: (n) => ($("velocidad").textContent = n ? `${n} imágenes por segundo` : ""),
    alApagar() {
      $("inicio").hidden = false;
      $("apagar").hidden = true;
      document.body.classList.remove("con-camara");
      aviso("Cámara apagada.");
      alApagar();
    },
  });
  $("encender").addEventListener("click", async () => {
    $("encender").disabled = true;
    try {
      await camara.encender({ frontal: true, alEstado: aviso });
      $("inicio").hidden = true;
      $("apagar").hidden = false;
      document.body.classList.add("con-camara");
      aviso("Muestra la mano a la cámara.");
      alEncender();
    } catch (e) {
      console.error(e);
      aviso(e.mensaje ?? "No se pudo iniciar. Recarga la página e inténtalo de nuevo.", "corregir");
    } finally {
      $("encender").disabled = false;
    }
  });
  $("apagar").addEventListener("click", () => camara.apagar());
  return camara;
}
