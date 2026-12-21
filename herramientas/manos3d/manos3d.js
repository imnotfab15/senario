// Dibuja una mano en 3D a partir de los 21 puntos reales (metros) con trazado de
// rayos sobre una superficie suave: cada hueso es un cono redondeado y los dedos
// se funden con la palma. Se ve en espejo, como la persona se ve en la cámara.

const LADO = 512; // tamaño final
const SS = 2; // supermuestreo para bordes suaves
const PIEL = [0.88, 0.64, 0.5];
const MANGA = [0.42, 0.31, 0.85]; // #6c4fd8
const BORDE = [0.12, 0.1, 0.2]; // #1f1a33
const ACENTO = "#6c4fd8";

// Radios (m) en la base de cada tramo y en la punta, por dedo.
const DEDOS = [
  { i: [1, 2, 3, 4], r: [0.0125, 0.0112, 0.0102, 0.0092] },
  { i: [5, 6, 7, 8], r: [0.0098, 0.009, 0.0083, 0.0076] },
  { i: [9, 10, 11, 12], r: [0.0101, 0.0093, 0.0085, 0.0078] },
  { i: [13, 14, 15, 16], r: [0.0096, 0.0088, 0.0081, 0.0074] },
  { i: [17, 18, 19, 20], r: [0.0087, 0.008, 0.0074, 0.0068] },
];

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uCentro; uniform float uEscala; uniform vec2 uTam;
uniform vec4 uA[24]; uniform vec4 uB[24]; uniform int uGrupo[24]; uniform int uN;
uniform vec3 uT[12]; // 4 triángulos de la palma
uniform vec4 uMangaA; uniform vec4 uMangaB;
uniform vec3 uUnaA[5]; uniform vec3 uUnaB[5]; uniform vec3 uDorso[5]; uniform float uUnaR[5];
uniform int uModo; // 0 = color; 1 = datos para el dibujo a línea
out vec4 color;

float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h*h*k*0.25; }
float cono(vec3 p, vec3 a, vec3 b, float r1, float r2){
  vec3 ba = b - a, pa = p - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba*h) - mix(r1, r2, h);
}
float tri(vec3 p, vec3 a, vec3 b, vec3 c){
  vec3 ba=b-a, pa=p-a, cb=c-b, pb=p-b, ac=a-c, pc=p-c, n=cross(ba,ac);
  return sqrt((sign(dot(cross(ba,n),pa))+sign(dot(cross(cb,n),pb))+sign(dot(cross(ac,n),pc))<2.0)
    ? min(min(dot(ba*clamp(dot(ba,pa)/dot(ba,ba),0.0,1.0)-pa, ba*clamp(dot(ba,pa)/dot(ba,ba),0.0,1.0)-pa),
              dot(cb*clamp(dot(cb,pb)/dot(cb,cb),0.0,1.0)-pb, cb*clamp(dot(cb,pb)/dot(cb,cb),0.0,1.0)-pb)),
              dot(ac*clamp(dot(ac,pc)/dot(ac,ac),0.0,1.0)-pc, ac*clamp(dot(ac,pc)/dot(ac,ac),0.0,1.0)-pc))
    : dot(n,pa)*dot(n,pa)/dot(n,n));
}
// grupo 0 = palma y muñeca; 1..5 = dedos. Cada dedo se funde solo con la palma.
vec2 escena(vec3 p){
  float palma = 1e3; float dedo[6]; for(int g=0; g<6; g++) dedo[g] = 1e3;
  for(int t=0; t<4; t++) palma = smin(palma, tri(p, uT[t*3], uT[t*3+1], uT[t*3+2]) - 0.0105, 0.006);
  for(int i=0; i<24; i++){
    if(i >= uN) break;
    float d = cono(p, uA[i].xyz, uB[i].xyz, uA[i].w, uB[i].w);
    int g = uGrupo[i];
    if(g == 0) palma = smin(palma, d, 0.012); else dedo[g] = smin(dedo[g], d, 0.0025);
  }
  float piel = palma;
  for(int g=1; g<6; g++) piel = min(piel, smin(palma, dedo[g], g == 1 ? 0.012 : 0.007));
  float manga = cono(p, uMangaA.xyz, uMangaB.xyz, uMangaA.w, uMangaB.w);
  return manga < piel ? vec2(manga, 1.0) : vec2(piel, 0.0);
}
// Distancias sin fundir de la palma y cada dedo: donde dos quedan casi iguales
// hay un pliegue o un dedo que toca a otro, y se dibuja una línea fina.
float pliegue(vec3 p){
  float d[6]; for(int g=0; g<6; g++) d[g] = 1e3;
  for(int t=0; t<4; t++) d[0] = min(d[0], tri(p, uT[t*3], uT[t*3+1], uT[t*3+2]) - 0.0105);
  for(int i=0; i<24; i++){ if(i >= uN) break; int g = uGrupo[i];
    d[g] = min(d[g], cono(p, uA[i].xyz, uB[i].xyz, uA[i].w, uB[i].w)); }
  // solo entre dos dedos (no con la palma), y solo cerca de la superficie de ambos
  float a = 1e3, b = 1e3;
  for(int g=1; g<6; g++){ if(d[g] < a){ b = a; a = d[g]; } else if(d[g] < b) b = d[g]; }
  if(d[0] < a - 0.0004) return 0.0;
  return (1.0 - smoothstep(0.0, 0.0012, b - a)) * (1.0 - smoothstep(0.001, 0.0035, b));
}
// Qué parte se ve en p: grupo (0 palma, 1..5 dedos) y tramo más cercano.
vec2 parte(vec3 p){
  float mejor = 1e3, g = 0.0, tramo = -1.0;
  for(int t=0; t<4; t++){ float d = tri(p, uT[t*3], uT[t*3+1], uT[t*3+2]) - 0.0105; if(d < mejor){ mejor = d; g = 0.0; tramo = -1.0; } }
  for(int i=0; i<24; i++){ if(i >= uN) break;
    float d = cono(p, uA[i].xyz, uB[i].xyz, uA[i].w, uB[i].w);
    if(d < mejor){ mejor = d; g = float(uGrupo[i]); tramo = float(i); } }
  return vec2(g, tramo);
}
float una(vec3 p, vec3 n){
  float u = 0.0;
  for(int f=0; f<5; f++){
    vec3 ba = uUnaB[f] - uUnaA[f], pa = p - uUnaA[f];
    float h = dot(pa, ba) / dot(ba, ba);
    float lado = length(pa - ba*clamp(h, 0.0, 1.0));
    if(h > 0.42 && h < 1.08 && lado < uUnaR[f]*1.4){
      float arriba = dot(n, uDorso[f]);
      u = max(u, smoothstep(0.55, 0.8, arriba) * smoothstep(1.08, 0.98, h) * smoothstep(0.42, 0.55, h));
    }
  }
  return u;
}
vec3 normal(vec3 p){
  vec2 e = vec2(0.0002, 0.0);
  return normalize(vec3(escena(p+e.xyy).x-escena(p-e.xyy).x, escena(p+e.yxy).x-escena(p-e.yxy).x, escena(p+e.yyx).x-escena(p-e.yyx).x));
}
float sombra(vec3 p, vec3 l){
  float s = 1.0, t = 0.002;
  for(int i=0; i<40; i++){ float h = escena(p + l*t).x; s = min(s, 10.0*h/t); t += clamp(h, 0.001, 0.02); if(s < 0.01 || t > 0.25) break; }
  return clamp(s, 0.0, 1.0);
}
float oclusion(vec3 p, vec3 n){
  float o = 0.0, w = 1.0;
  for(int i=1; i<=5; i++){ float h = 0.004*float(i); o += w*(h - escena(p + n*h).x); w *= 0.6; }
  return clamp(1.0 - 18.0*o, 0.0, 1.0);
}
void main(){
  vec2 uv = (gl_FragCoord.xy / uTam - 0.5) * uEscala;
  vec3 o = vec3(uCentro + uv, 0.4), r = vec3(0.0, 0.0, -1.0);
  float t = 0.0, minimo = 1e3; vec2 h = vec2(1e3, 0.0);
  for(int i=0; i<160; i++){ h = escena(o + r*t); minimo = min(minimo, h.x); if(h.x < 0.00005 || t > 0.8) break; t += h.x*0.9; }
  float grosor = uEscala * 0.006;
  if(uModo == 1){
    if(h.x > 0.0005){ color = vec4(0.0, -1.0, 0.0, 0.0); return; }
    vec3 q = o + r*t, nq = normal(q);
    vec2 pt = parte(q);
    float g = h.y > 0.5 ? 6.0 : pt.x;
    float u = h.y > 0.5 ? 0.0 : step(0.5, una(q, nq));
    color = vec4(t, g, dot(nq, -r), pt.y * 2.0 + u);
    return;
  }
  if(h.x > 0.0005){
    if(minimo < grosor) color = vec4(${BORDE.join(",")}, 1.0); else color = vec4(0.0);
    return;
  }
  vec3 p = o + r*t, n = normal(p), v = -r;
  vec3 base = h.y > 0.5 ? vec3(${MANGA.join(",")}) : vec3(${PIEL.join(",")});
  vec3 L1 = normalize(vec3(-0.45, 0.6, 0.65)), L2 = normalize(vec3(0.7, -0.1, 0.5));
  float ao = oclusion(p, n), sh = sombra(p + n*0.0006, L1);
  float d1 = clamp((dot(n, L1) + 0.35) / 1.35, 0.0, 1.0), d2 = clamp(dot(n, L2), 0.0, 1.0);
  if(h.y < 0.5){ float u = una(p, n); base = mix(base, vec3(0.96, 0.8, 0.76), u*0.85); }
  vec3 c = base * (0.32*ao + 0.85*d1*mix(0.45, 1.0, sh) + 0.18*d2);
  c += vec3(1.0, 0.85, 0.75) * pow(clamp(dot(reflect(-L1, n), v), 0.0, 1.0), 24.0) * 0.12 * sh;
  c += vec3(1.0, 0.7, 0.6) * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0) * 0.18;
  // borde oscuro en el contorno visto de canto
  float canto = smoothstep(0.32, 0.12, dot(n, v));
  c = mix(c, vec3(${BORDE.join(",")}), canto*0.85);
  if(h.y < 0.5) c = mix(c, vec3(${BORDE.join(",")}), pliegue(p)*0.75);
  color = vec4(pow(c, vec3(1.0/2.2)), 1.0);
}`;
const VERT = `#version 300 es
in vec2 pos; void main(){ gl_Position = vec4(pos, 0.0, 1.0); }`;

const lienzoGL = document.createElement("canvas");
lienzoGL.width = lienzoGL.height = LADO * SS;
const gl = lienzoGL.getContext("webgl2", { preserveDrawingBuffer: true, premultipliedAlpha: false });
const prog = gl.createProgram();
for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
  const s = gl.createShader(tipo);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog, s);
}
gl.linkProgram(prog);
gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = (n) => gl.getUniformLocation(prog, n);

// ---------- Dibujo a línea ----------
// Primer paso: por cada píxel, profundidad, parte de la mano, orientación y uña.
// Segundo paso (aquí, en JS): donde cambian, va una línea; el resto, blanco.
const N = LADO * SS;
gl.getExtension("EXT_color_buffer_float");
const texDatos = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texDatos);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, N, 0, gl.RGBA, gl.FLOAT, null);
const fbDatos = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fbDatos);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texDatos, 0);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
const buf = new Float32Array(N * N * 4);
const lienzoLinea = document.createElement("canvas");
lienzoLinea.width = lienzoLinea.height = N;

export const TRAZO = { contorno: 7, salto: 4.6, contacto: 3.6, una: 2.6, pliegue: 3.2, saltoMin: 0.0045 };
const TINTA = [31, 26, 51];
const RELLENO_PIEL = [255, 255, 255];
const RELLENO_MANGA = [214, 204, 245];

function lineas() {
  gl.uniform1i(U("uModo"), 1);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbDatos);
  gl.viewport(0, 0, N, N);
  gl.clearColor(0, -1, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.readPixels(0, 0, N, N, gl.RGBA, gl.FLOAT, buf);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // fila 0 de buf es la de abajo
  const idx = (x, y) => ((N - 1 - y) * N + x) * 4;
  // etiqueta por píxel: -1 vacío, -2 palma, -3 manga, 0..14 tramo de dedo
  const T = new Float32Array(N * N), L0 = new Int8Array(N * N), A0 = new Uint8Array(N * N), V = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = idx(x, y), j = y * N + x, gr = Math.round(buf[k + 1]);
    T[j] = buf[k]; V[j] = buf[k + 2];
    const a = buf[k + 3], tr = Math.floor(a / 2);
    L0[j] = gr < 0 ? -1 : gr === 6 ? -3 : gr === 0 || tr < 0 || tr >= 15 ? -2 : tr;
    A0[j] = gr < 0 ? 0 : Math.round(a - 2 * tr);
  }
  // donde dos superficies casi se tocan la etiqueta parpadea: se queda la mayoritaria alrededor
  const moda = (src, r) => {
    const out = new Int8Array(src), cuenta = new Map();
    for (let y = r; y < N - r; y++) for (let x = r; x < N - r; x++) {
      const j = y * N + x, c = src[j];
      let igual = true;
      for (let d = -r; d <= r && igual; d++) if (src[j + d * N - r] !== c || src[j + d * N + r] !== c || src[j - r * N + d] !== c || src[j + r * N + d] !== c) igual = false;
      if (igual) continue;
      cuenta.clear();
      let mejor = c, max = 0;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const v = src[j + dy * N + dx], n = (cuenta.get(v) || 0) + 1;
        cuenta.set(v, n);
        if (n > max) { max = n; mejor = v; }
      }
      out[j] = src[j] === -1 ? -1 : mejor === -1 ? c : mejor; // el contorno no se mueve
    }
    return out;
  };
  const S = moda(L0, 3), A = moda(A0, 2);
  const G = new Int8Array(N * N);
  for (let j = 0; j < N * N; j++) G[j] = S[j] === -1 ? -1 : S[j] === -3 ? 6 : S[j] === -2 ? 0 : Math.floor(S[j] / 3) + 1;
  // bordes de 1 píxel, con el grosor que les toca
  const radio = new Float32Array(N * N);
  const marca = (j, r) => { if (r > radio[j]) radio[j] = r; };
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) {
    const j = y * N + x;
    for (const m of [j + 1, j + N]) {
      const g1 = G[j], g2 = G[m];
      if (g1 < 0 && g2 < 0) continue;
      if (g1 < 0 || g2 < 0) { marca(g1 < 0 ? m : j, TRAZO.contorno); continue; }
      const frente = T[j] < T[m] ? j : m;
      if (Math.abs(T[j] - T[m]) > TRAZO.saltoMin) { marca(frente, (g1 === 6) !== (g2 === 6) ? TRAZO.contorno * 0.8 : TRAZO.salto); continue; }
      if (g1 !== g2) {
        if (g1 === 6 || g2 === 6) marca(frente, TRAZO.salto);
        else if (g1 > 0 && g2 > 0) marca(frente, TRAZO.contacto);
        continue;
      }
      if (A[j] !== A[m]) { marca(frente, TRAZO.una); continue; }
      // pliegue de la articulación: cambio de tramo dentro del mismo dedo, solo del lado de la palma (sin uña cerca)
      // y corto: solo en el centro del dedo (de frente), como un pliegue dibujado a mano
      if (g1 > 0 && S[j] !== S[m] && Math.abs(S[j] - S[m]) === 1 && V[frente] > 0.8) marca(frente, TRAZO.pliegue * 0.7);
    }
  }
  // tinta suave: distancia a la marca más cercana dentro de su radio
  const R = Math.ceil(TRAZO.contorno / 2) + 1;
  const tinta = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = radio[y * N + x];
    if (!r) continue;
    for (let dy = -R; dy <= R; dy++) {
      const yy = y + dy; if (yy < 0 || yy >= N) continue;
      for (let dx = -R; dx <= R; dx++) {
        const xx = x + dx; if (xx < 0 || xx >= N) continue;
        const v = Math.min(1, Math.max(0, r / 2 - Math.hypot(dx, dy) + 0.5));
        const j = yy * N + xx;
        if (v > tinta[j]) tinta[j] = v;
      }
    }
  }
  const g = lienzoLinea.getContext("2d");
  const img = g.createImageData(N, N);
  for (let j = 0; j < N * N; j++) {
    const o = j * 4, t = tinta[j], gr = G[j];
    if (gr < 0 && !t) continue;
    const base = gr === 6 ? RELLENO_MANGA : RELLENO_PIEL;
    if (gr < 0) { img.data.set([...TINTA, Math.round(255 * t)], o); continue; }
    for (let c = 0; c < 3; c++) img.data[o + c] = Math.round(base[c] * (1 - t) + TINTA[c] * t);
    img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return lienzoLinea;
}

// Mundo de MediaPipe (x derecha, y abajo, z lejos) a escena en espejo (X derecha, Y arriba, Z hacia quien mira).
const aEscena = (m) => m.map(([x, y, z]) => [-x, -y, -z]);
const resta = (a, b) => a.map((v, i) => v - b[i]);
const suma = (a, b) => a.map((v, i) => v + b[i]);
const por = (a, k) => a.map((v) => v * k);
const unidad = (a) => por(a, 1 / Math.hypot(...a));

function piezas(P) {
  const lista = [];
  const pieza = (a, b, r1, r2, g) => lista.push({ a: P[a] ?? a, b: P[b] ?? b, r1, r2, g });
  DEDOS.forEach((d, j) => {
    for (let k = 0; k < 3; k++) pieza(d.i[k], d.i[k + 1], d.r[k], d.r[k + 1], j + 1);
  });
  pieza(0, 1, 0.017, 0.0135, 0); // base del pulgar
  for (const [a, b] of [[5, 9], [9, 13], [13, 17]]) pieza(a, b, 0.0105, 0.0105, 0);
  pieza(0, 17, 0.014, 0.0105, 0);
  pieza(0, 5, 0.014, 0.0105, 0);
  // muñeca: sigue la línea del nudillo del medio a la muñeca
  const dir = unidad(resta(P[0], P[9]));
  const codo = suma(P[0], por(dir, 0.045));
  lista.push({ a: P[0], b: codo, r1: 0.0175, r2: 0.019, g: 0 });
  return { lista, manga: { a: suma(P[0], por(dir, 0.04)), b: suma(P[0], por(dir, 0.11)), r1: 0.024, r2: 0.026 } };
}

function suavizar(t, n = 6) {
  return t.map((_, i) => {
    const parte = t.slice(Math.max(0, i - n), i + n + 1);
    return [0, 1].map((k) => parte.reduce((s, q) => s + q[k], 0) / parte.length);
  });
}

export function dibujar(dato, destino, modo = "linea") {
  const P = aEscena(dato.mundo);
  const { lista, manga } = piezas(P);
  // recorrido del movimiento en coordenadas de escena
  let trazo = null;
  if (dato.movimiento) {
    const base = P[dato.movimiento.punto];
    trazo = dato.letra === "Ñ" ? null : suavizar(dato.movimiento.trazo).filter((_, i) => i % 2 === 0).map(([dx, dy]) => [base[0] - dx, base[1] - dy]);
  }
  // encuadre: la mano, la muñeca y el recorrido
  const xs = [], ys = [];
  for (const q of lista) for (const e of [q.a, q.b]) { xs.push(e[0]); ys.push(e[1]); }
  if (trazo) for (const [x, y] of trazo) { xs.push(x); ys.push(y); }
  const dir = unidad(resta(P[0], P[9]));
  const fin = suma(P[0], por(dir, 0.06));
  xs.push(fin[0]); ys.push(fin[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const escala = Math.max(x1 - x0, y1 - y0) + 0.05;
  const centro = [(x0 + x1) / 2, (y0 + y1) / 2];
  if (dato.letra === "Ñ") centro[1] -= 0.012;

  gl.viewport(0, 0, LADO * SS, LADO * SS);
  gl.uniform2f(U("uCentro"), ...centro);
  gl.uniform1f(U("uEscala"), escala + (dato.letra === "Ñ" ? 0.03 : 0));
  gl.uniform2f(U("uTam"), LADO * SS, LADO * SS);
  gl.uniform1i(U("uN"), lista.length);
  gl.uniform4fv(U("uA"), lista.flatMap((q) => [...q.a, q.r1]));
  gl.uniform4fv(U("uB"), lista.flatMap((q) => [...q.b, q.r2]));
  gl.uniform1iv(U("uGrupo"), lista.map((q) => q.g));
  gl.uniform3fv(U("uT"), [[0, 1, 5], [0, 5, 9], [0, 9, 13], [0, 13, 17]].flat().flatMap((i) => P[i]));
  // uñas: en el último tramo de cada dedo, del lado del dorso
  const lado = unidad(resta(P[17], P[5]));
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // el dorso es el lado contrario a donde se cierran los dedos; si ninguno se cierra, el que no mira a la cámara
  const normalPalma = unidad(cruz(resta(P[9], P[0]), lado));
  let hacia = 0;
  for (const d of DEDOS.slice(1)) hacia += punto(resta(P[d.i[3]], P[d.i[0]]), normalPalma) * (Math.hypot(...resta(P[d.i[3]], P[d.i[0]])) < 0.06 ? 1 : 0);
  const signo = hacia !== 0 ? -Math.sign(hacia) : (normalPalma[2] > 0 ? -1 : 1);
  const dorsos = DEDOS.map((d) => {
    const tramo = unidad(resta(P[d.i[3]], P[d.i[2]]));
    const ladoDedo = d.i[0] === 1 ? unidad(cruz(tramo, normalPalma)) : lado;
    return por(unidad(cruz(tramo, ladoDedo)), signo * (d.i[0] === 1 ? -1 : 1));
  });
  gl.uniform3fv(U("uUnaA"), DEDOS.flatMap((d) => P[d.i[2]]));
  gl.uniform3fv(U("uUnaB"), DEDOS.flatMap((d) => P[d.i[3]]));
  gl.uniform3fv(U("uDorso"), dorsos.flat());
  gl.uniform1fv(U("uUnaR"), DEDOS.map((d) => d.r[3]));
  gl.uniform4f(U("uMangaA"), ...manga.a, manga.r1);
  gl.uniform4f(U("uMangaB"), ...manga.b, manga.r2);
  const g = destino.getContext("2d");
  g.clearRect(0, 0, LADO, LADO);
  g.imageSmoothingQuality = "high";
  if (modo === "linea") {
    g.drawImage(lineas(), 0, 0, LADO, LADO);
  } else {
    gl.uniform1i(U("uModo"), 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    g.drawImage(lienzoGL, 0, 0, LADO, LADO);
  }
  // flechas de movimiento, encima
  const esc = escala + (dato.letra === "Ñ" ? 0.03 : 0);
  const aPx = ([x, y]) => [((x - centro[0]) / esc + 0.5) * LADO, (0.5 - (y - centro[1]) / esc) * LADO];
  const flecha = (pts) => {
    g.strokeStyle = ACENTO; g.fillStyle = ACENTO; g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round";
    g.setLineDash([16, 12]);
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.setLineDash([]);
    const [a, b] = [pts[Math.max(0, pts.length - 4)], pts[pts.length - 1]];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.beginPath(); g.moveTo(b[0] + 6 * Math.cos(ang), b[1] + 6 * Math.sin(ang));
    for (const s of [-0.5, 0.5]) g.lineTo(b[0] - 26 * Math.cos(ang + s), b[1] - 26 * Math.sin(ang + s));
    g.closePath(); g.fill();
  };
  if (trazo) flecha(trazo.map(aPx));
  if (dato.letra === "Ñ") {
    const ys2 = lista.map((q) => Math.min(q.a[1], q.b[1]));
    const yb = Math.min(...ys2) - 0.022;
    const cx = (x0 + x1) / 2;
    const ida = [aPx([cx - 0.035, yb]), aPx([cx + 0.035, yb])];
    flecha(ida);
    flecha([ida[1], ida[0]]);
  }
}

// ---------- Página ----------
const datos = await (await fetch("datos.json")).json();
const salida = document.getElementById("salida");
const estado = (t) => (document.getElementById("estado").textContent = t);
for (const d of datos) {
  const b = document.createElement("button");
  b.textContent = d.letra;
  b.onclick = () => { const t = performance.now(); dibujar(d, salida); estado(`${d.letra}: ${Math.round(performance.now() - t)} ms`); };
  document.getElementById("letras").append(b);
}
async function guardar(d) {
  dibujar(d, salida);
  const blob = await new Promise((r) => salida.toBlob(r, "image/webp", 0.9));
  const res = await fetch(`guardar/${d.archivo}.webp`, { method: "POST", body: blob });
  if (!res.ok) throw new Error(`No se guardó ${d.letra}`);
  return blob.size;
}
document.getElementById("todas").onclick = async () => {
  let total = 0;
  for (const d of datos) { total += await guardar(d); estado(`Guardada ${d.letra}`); }
  estado(`Listo: 27 imágenes, ${Math.round(total / 1024)} KB en total.`);
};
window.taller = { datos, dibujar: (l) => dibujar(datos.find((d) => d.letra === l), salida), guardar };
dibujar(datos[0], salida);
