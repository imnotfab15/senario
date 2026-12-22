const $ = (i) => document.getElementById(i), foto = (l) => `fotos/${l === "Ñ" ? "enie" : l}.webp`;
const desc = Object.fromEntries(LETRAS), TODAS = LETRAS.map((x) => x[0]);
let s = "practicar", letra = "A", nombre = "LUCÍA", paso = 0, resp = null;
const TIT = { practicar: "Practicar", abecedario: "Abecedario", deletrear: "Deletrea tu nombre", adivinar: "Adivina la letra", reto: "Reto de memoria" };
const camara = (t) => `<div class="visor"><i></i><i></i><i></i><i></i><button class="ppal" data-cam>${t}</button><p id="msj">El video se analiza en este equipo. No se guarda ni se envía.</p></div>`;
const ficha = (l, boton) => `<strong class="grande">${l}</strong><div class="lamina"><img src="${foto(l)}" alt="Seña de la letra ${l}"></div><p>${desc[l]}</p>${boton}`;
const pasos = (n) => `<ol class="pasos">${[...Array(10)].map((_, i) => `<li class="${i < n ? "ok" : i === n ? "ya" : ""}">${i + 1}</li>`).join("")}</ol>`;
const JUEGO = [["V", "UVWR"], ["C", "OCQG"], ["Y", "IYLU"], ["M", "NÑMP"]];
const limpio = (t) => [...t.toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "Ñ").replace(/[^A-ZÑ]/g, "")];
function pintar() {
  document.body.dataset.s = s;
  $("titulo").textContent = TIT[s];
  document.querySelectorAll(".menu a").forEach((a) => a.dataset.s === s ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  const abc = `<div class="letras">${TODAS.map((l, i) => `<button data-l="${l}" aria-pressed="${l === letra}" class="${i < 11 ? "ok" : ""}">${l}</button>`).join("")}</div>`;
  if (s === "practicar") {
    $("escena").innerHTML = camara("Encender cámara");
    $("ficha").innerHTML = ficha(letra, `<button class="sec" data-sig>Siguiente letra</button>`);
    $("tira").innerHTML = abc;
  } else if (s === "abecedario") {
    $("escena").innerHTML = `<div class="fotos">${TODAS.map((l) => `<button data-l="${l}" aria-pressed="${l === letra}"><img src="${foto(l)}" alt=""><b>${l}</b></button>`).join("")}</div>`;
    $("ficha").innerHTML = ficha(letra, `<button class="ppal" data-ir="practicar">Practicar la ${letra}</button>`);
    $("tira").innerHTML = abc;
  } else if (s === "deletrear") {
    const n = limpio(nombre); if (!n.includes(letra)) letra = n[0] ?? "A";
    $("escena").innerHTML = camara("Encender cámara");
    $("ficha").innerHTML = ficha(letra, `<button class="sec" data-ver>Ver en orden</button>`);
    $("tira").innerHTML = `<label>Tu nombre<input id="nombre" value="${nombre.replace(/[^\p{L} ]/gu, "")}" maxlength="14"></label><div class="letras con">${n.map((l) => `<button data-l="${l}" aria-pressed="${l === letra}"><img src="${foto(l)}" alt="">${l}</button>`).join("")}</div>`;
    $("nombre").onchange = (e) => { nombre = e.target.value; pintar(); };
  } else if (s === "adivinar") {
    const [ok, ops] = JUEGO[paso % 4];
    $("escena").innerHTML = `<div class="lamina"><img class="adivina" src="${foto(ok)}" alt="Seña por adivinar"></div>`;
    $("ficha").innerHTML = `<h2>¿Qué letra es?</h2><div class="ops">${[...ops].map((o) => `<button data-op="${o}" ${resp ? "disabled" : ""} class="${resp ? (o === ok ? "bien" : o === resp ? "mal" : "") : ""}">${o}</button>`).join("")}</div><p>${resp ? (resp === ok ? `¡Bien! Es la ${ok}.` : `Es la ${ok}, no la ${resp}.`) : "Mira la seña y elige una."}</p><button class="ppal" data-otra ${resp ? "" : "disabled"}>Siguiente seña</button>`;
    $("tira").innerHTML = pasos(paso);
  } else {
    $("escena").innerHTML = camara("Empezar el reto");
    $("ficha").innerHTML = `<strong class="grande sola">R</strong><p>Hazla de memoria. La foto aparece solo si no te sale.</p><div class="reloj"><span><b>20</b> segundos</span><i><i></i></i></div><button class="sec">No me acuerdo</button>`;
    $("tira").innerHTML = pasos(3);
  }
  const a = document.querySelector('.tira [aria-pressed=true]'); if (a) a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.clientWidth / 2;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-d],[data-s],[data-l],[data-sig],[data-ir],[data-op],[data-otra],[data-cam],[data-ver]");
  if (!b || b === document.body) return; const d = b.dataset;
  if (d.d) { document.body.dataset.d = d.d; document.querySelectorAll(".prueba button").forEach((x) => x.setAttribute("aria-pressed", x === b)); return; }
  if (d.s) { e.preventDefault(); s = d.s; resp = null; }
  else if (d.l) letra = d.l;
  else if ("sig" in d) letra = TODAS[(TODAS.indexOf(letra) + 1) % 27];
  else if (d.ir) s = d.ir;
  else if (d.op) resp = d.op;
  else if ("otra" in d) { paso = (paso + 1) % 10; resp = null; }
  else if ("cam" in d) { $("msj").textContent = "Es una maqueta: en la página real aquí verás tu cámara."; return; }
  else if ("ver" in d) { const n = limpio(nombre); letra = n[(n.indexOf(letra) + 1) % n.length]; }
  const y = document.querySelector(".fotos")?.scrollTop; pintar(); if (y && s === "abecedario") document.querySelector(".fotos").scrollTop = y;
});
const q = new URLSearchParams(location.search); if (q.get("d")) document.body.dataset.d = q.get("d"); if (TIT[q.get("s")]) s = q.get("s");
document.querySelector(`.prueba [data-d="${document.body.dataset.d}"]`)?.setAttribute("aria-pressed", true); pintar();
