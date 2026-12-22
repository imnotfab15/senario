// Selectores de color y letra de la maqueta; también se leen de la dirección (?c=granate&t=anybody).
const pr = new URLSearchParams(location.search);
const poner = (k, v) => {
  document.body.dataset[k] = v;
  document.querySelectorAll(`.prueba [data-${k}]`).forEach((b) => b.setAttribute("aria-pressed", b.dataset[k] === v));
};
for (const k of ["c", "t"]) {
  const ok = [...document.querySelectorAll(`.prueba [data-${k}]`)].map((b) => b.dataset[k]);
  poner(k, ok.includes(pr.get(k)) ? pr.get(k) : document.body.dataset[k]);
}
document.querySelector(".prueba").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  for (const k of ["c", "t"]) if (b.dataset[k]) poner(k, b.dataset[k]);
});
