// Guarda ejemplos de referencia de las 27 letras, sin calificarlos.
import { Camara, comoLista, entregar, hoy } from "./camara.js?v=2";

const $ = (id) => document.getElementById(id);
const CLAVE = "senas_referencias_v1";
const OBJETIVO = 3; // ejemplos por letra y persona
const CUENTA_MS = 3000;
const DURACION_MS = { quieta: 1000, movimiento: 2500 };
const PASO_QUIETA_MS = 100; // en letras quietas basta una muestra cada 0,1 s

let alfabeto, actual = 0, captura = null;
let guardados = cargarGuardados();

function cargarGuardados() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (Array.isArray(d?.ejemplos)) return d;
  } catch {
    // datos dañados: se empieza de cero
  }
  return { ejemplos: [], entregados: 0 };
}

function persistir() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(guardados));
    return true;
  } catch {
    return false; // sin espacio: hay que entregar lo guardado
  }
}

const aviso = (t, clase = "") => {
  const c = $("consejo");
  if (c.textContent !== t) c.textContent = t;
  c.className = clase;
};

// ---------- Datos de la persona ----------
const codigo = () => $("codigo").value.trim().toUpperCase();
const listo = () => [...document.querySelectorAll(".acepta")].every((c) => c.checked) && /^[PR]\d{2}$/.test(codigo());
const cuantos = (letra) => guardados.ejemplos.filter((e) => e.letra === letra && e.codigo === codigo()).length;

function actualizar() {
  [...$("letras").children].forEach((b, i) => {
    const n = cuantos(alfabeto.letras[i].letra);
    b.setAttribute("aria-pressed", i === actual);
    b.classList.toggle("lograda", n >= OBJETIVO);
    b.querySelector("small").textContent = n ? `${n}/${OBJETIVO}` : "";
    b.setAttribute("aria-label", `${alfabeto.letras[i].letra}, ${n} de ${OBJETIVO} ejemplos`);
  });
  const total = guardados.ejemplos.length;
  const pendientes = total - guardados.entregados;
  const completas = alfabeto.letras.filter((l) => cuantos(l.letra) >= OBJETIVO).length;
  $("resumen").textContent =
    `${total} ${total === 1 ? "ejemplo" : "ejemplos"} en este equipo` +
    (codigo() ? `. ${codigo()} completó ${completas} de 27 letras` : "") +
    (pendientes ? `. ${pendientes} sin enviar ni descargar.` : ".");
  $("entregar").disabled = pendientes === 0 && total === 0;
  $("deshacer").disabled = $("vaciar").disabled = total === 0;
}

// ---------- Letras ----------
function elegir(i) {
  if (captura) return;
  actual = i;
  const l = alfabeto.letras[i];
  $("letra").textContent = l.letra;
  $("descripcion").textContent = l.descripcion;
  $("extra").textContent = [
    l.movimiento ? "Tiene movimiento: hazlo completo mientras se guardan los puntos (2,5 segundos)." : "",
    l.lectura_dudosa ? "La descripción es dudosa: haz la seña como la conoces." : "",
  ].join(" ");
  actualizar();
}

function siguientePendiente() {
  for (let k = 1; k <= alfabeto.letras.length; k++) {
    const i = (actual + k) % alfabeto.letras.length;
    if (cuantos(alfabeto.letras[i].letra) < OBJETIVO) return i;
  }
  return (actual + 1) % alfabeto.letras.length;
}

// ---------- Cámara ----------
const camara = new Camara({
  video: $("video"),
  lienzo: $("lienzo"),
  alCuadro: procesar,
  alVelocidad: (n) => ($("velocidad").textContent = n ? `${n} imágenes por segundo` : ""),
  alApagar: () => {
    if (captura) terminar("Se apagó la cámara. No se guardó el ejemplo.");
    $("inicio").hidden = false;
    $("apagar").hidden = true;
    aviso("Cámara apagada.");
  },
});

async function encender() {
  $("encender").disabled = true;
  const frontal = $("lado").value === "frontal";
  try {
    await camara.encender({ frontal, alEstado: aviso });
    $("escena").classList.toggle("espejo", frontal);
    $("inicio").hidden = true;
    $("apagar").hidden = false;
    aviso(listo() ? "Muestra la mano y pulsa «Guardar»." : "Completa el recuadro «Antes de empezar».");
  } catch (e) {
    console.error(e);
    aviso(e.mensaje, "corregir");
  } finally {
    $("encender").disabled = false;
  }
}

// ---------- Captura ----------
function guardar() {
  if (!listo()) return aviso("Primero marca las cuatro casillas y escribe un código como R01.", "corregir");
  if (!camara.encendida) return aviso("Enciende la cámara primero.", "corregir");
  const l = alfabeto.letras[actual];
  captura = {
    letra: l.letra, inicio: performance.now(), ultimo: -Infinity, vistos: 0, cuadros: [],
    duracion: l.movimiento ? DURACION_MS.movimiento : DURACION_MS.quieta, movimiento: l.movimiento,
  };
  $("guardar").disabled = true;
}

function procesar(r, ahora) {
  camara.pintar(r.landmarks[0]);
  if (!captura) {
    if (!listo()) aviso("Completa el recuadro «Antes de empezar».");
    else if (!r.landmarks[0]) aviso("No veo la mano. Acércala y busca buena luz.");
    else if (!$("consejo").classList.contains("bien")) aviso("Mano detectada. Pulsa «Guardar» cuando esté lista.");
    return;
  }
  const t = ahora - captura.inicio;
  if (t < CUENTA_MS) return aviso(`Prepara la ${captura.letra}: ${Math.ceil((CUENTA_MS - t) / 1000)}`);
  if (t < CUENTA_MS + captura.duracion) {
    aviso(captura.movimiento ? "Haz el movimiento completo…" : "Mantén la seña…");
    captura.vistos++;
    const toca = captura.movimiento || ahora - captura.ultimo >= PASO_QUIETA_MS;
    if (r.worldLandmarks[0] && toca) {
      captura.ultimo = ahora;
      captura.cuadros.push({
        t: Math.round(t - CUENTA_MS),
        mundo: comoLista(r.worldLandmarks[0]),
        imagen: comoLista(r.landmarks[0]),
      });
    }
    return;
  }
  const c = captura.cuadros;
  // Al menos la mitad de lo que se pudo tomar: depende de la velocidad del equipo.
  const posibles = captura.movimiento ? captura.vistos : Math.min(captura.vistos, captura.duracion / PASO_QUIETA_MS);
  if (c.length < Math.max(3, posibles / 2)) return terminar("No se vio bien la mano. No se guardó; inténtalo otra vez.");
  const v = $("video");
  guardados.ejemplos.push({
    codigo: codigo(), letra: captura.letra, mano: $("mano").value, camara: $("lado").value,
    fecha: hoy(), ancho: v.videoWidth, alto: v.videoHeight, duracion_ms: captura.duracion, cuadros: c,
  });
  if (!persistir()) {
    guardados.ejemplos.pop();
    return terminar("No hay espacio en este equipo. Envía o descarga lo guardado y bórralo.");
  }
  const letra = captura.letra;
  terminar();
  aviso(`Guardado: ${letra} (${cuantos(letra)} de ${OBJETIVO}).`, "bien");
  if (cuantos(letra) >= OBJETIVO) elegir(siguientePendiente());
}

function terminar(mensaje) {
  captura = null;
  $("guardar").disabled = false;
  actualizar();
  if (mensaje) aviso(mensaje, "corregir");
}

// ---------- Entrega ----------
async function entregarTodo() {
  const datos = { version: 1, tipo: "referencia", pais: alfabeto.pais, ejemplos: guardados.ejemplos };
  $("entregar").disabled = true;
  const donde = await entregar(`referencias_${hoy()}_${Date.now()}.json`, datos);
  guardados.entregados = guardados.ejemplos.length;
  persistir();
  actualizar();
  $("resumen").textContent += ` ${donde}. Cuando confirmes que llegó, puedes borrarlo de este equipo.`;
}

function vaciar() {
  const pendientes = guardados.ejemplos.length - guardados.entregados;
  const texto = pendientes
    ? `Hay ${pendientes} ejemplos sin enviar ni descargar. ¿Borrar todo de todos modos?`
    : "¿Borrar todos los ejemplos de este equipo?";
  if (!confirm(texto)) return;
  guardados = { ejemplos: [], entregados: 0 };
  localStorage.removeItem(CLAVE);
  localStorage.removeItem(AJUSTES);
  actualizar();
}

function deshacer() {
  guardados.ejemplos.pop();
  guardados.entregados = Math.min(guardados.entregados, guardados.ejemplos.length);
  persistir();
  actualizar();
  aviso("Se borró el último ejemplo.");
}

// ---------- Inicio ----------
async function iniciar() {
  const r = await fetch("lecciones/peru_alfabeto.json?v=7");
  if (!r.ok) throw new Error("No se pudo cargar el alfabeto");
  alfabeto = await r.json();
  for (const [i, l] of alfabeto.letras.entries()) {
    const b = document.createElement("button");
    b.append(l.letra, document.createElement("small"));
    b.addEventListener("click", () => elegir(i));
    $("letras").append(b);
  }
  elegir(0);
}

$("encender").addEventListener("click", encender);
$("apagar").addEventListener("click", () => camara.apagar());
$("guardar").addEventListener("click", guardar);
$("siguiente").addEventListener("click", () => elegir((actual + 1) % alfabeto.letras.length));
$("entregar").addEventListener("click", entregarTodo);
$("deshacer").addEventListener("click", deshacer);
$("vaciar").addEventListener("click", vaciar);
$("lado").addEventListener("change", () => camara.encendida && encender());
// Se recuerdan código, mano y cámara; las casillas de permiso se marcan cada vez.
const AJUSTES = "senas_ajustes_v1";
function recordar() {
  localStorage.setItem(AJUSTES, JSON.stringify({ codigo: codigo(), mano: $("mano").value, lado: $("lado").value }));
}
try {
  const a = JSON.parse(localStorage.getItem(AJUSTES)) ?? {};
  if (a.codigo) $("codigo").value = a.codigo;
  if (a.mano) $("mano").value = a.mano;
  if (a.lado) $("lado").value = a.lado;
} catch {
  // ajustes dañados: se usan los valores iniciales
}
$("codigo").addEventListener("input", () => { recordar(); actualizar(); });
$("mano").addEventListener("change", recordar);
$("lado").addEventListener("change", recordar);
addEventListener("beforeunload", (e) => {
  if (guardados.ejemplos.length > guardados.entregados) e.preventDefault();
});

iniciar().catch((e) => {
  console.error(e);
  aviso("No se pudo cargar el alfabeto. Recarga la página.", "corregir");
});
