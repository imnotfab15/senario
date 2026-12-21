"""Dibuja una mano por letra a partir de los puntos reales guardados (data/referencias).

Uso: .venv/Scripts/python -X utf8 -I herramientas/dibujar_manos.py
Escribe web/dibujos/<letra>.svg (para la página) y data/dibujos/<letra>.png (referencias,
fuera del repositorio). Los dibujos son propios: no copian ninguna imagen.
"""
import glob
import hashlib
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
SALIDA_SVG = RAIZ / "web" / "dibujos"
SALIDA_PNG = RAIZ / "data" / "dibujos"
MOVIMIENTO = {"J": 20, "Z": 8, "S": 9, "Ñ": 9}
# Letras que R01 hizo de dos formas: se usa la vista de frente (sus ejemplos más nuevos).
PREFERIR_NUEVO = {"P", "X"}

PIEL, BORDE, ACENTO = "#e6dffb", "#1f1a33", "#6c4fd8"
HUESOS = [(1, 2), (2, 3), (3, 4), (5, 6), (6, 7), (7, 8), (9, 10), (10, 11), (11, 12),
          (13, 14), (14, 15), (15, 16), (17, 18), (18, 19), (19, 20)]
ANCHO = {1: 0.25, 2: 0.23, 3: 0.21, 5: 0.21, 6: 0.19, 7: 0.17, 9: 0.22, 10: 0.2, 11: 0.18,
         13: 0.2, 14: 0.18, 15: 0.16, 17: 0.17, 18: 0.15, 19: 0.14}
PALMA = [0, 1, 5, 9, 13, 17]


def huella(x):
    return hashlib.sha1(json.dumps(x["cuadros"]).encode()).hexdigest()[:16]


def ejemplos():
    excl = json.load(open(RAIZ / "analisis" / "excluidos.json", encoding="utf-8"))["excluidos"]
    vistos, todos = set(), []
    for orden, f in enumerate(sorted(glob.glob(str(RAIZ / "data" / "referencias" / "*.json")))):
        for x in json.load(open(f, encoding="utf-8"))["ejemplos"]:
            k = huella(x)
            if k in vistos or k in excl:
                continue
            vistos.add(k)
            x["orden"] = orden
            todos.append(x)
    return todos


def rasgos(m):
    """Medidas simples para elegir el cuadro más típico: ángulo de cada articulación."""
    def ang(a, b, c):
        u = [m[a][i] - m[b][i] for i in range(3)]
        v = [m[c][i] - m[b][i] for i in range(3)]
        nu, nv = math.hypot(*u), math.hypot(*v)
        return math.degrees(math.acos(max(-1, min(1, sum(p * q for p, q in zip(u, v)) / (nu * nv or 1)))))
    cadenas = [(0, 1, 2, 3, 4), (0, 5, 6, 7, 8), (0, 9, 10, 11, 12), (0, 13, 14, 15, 16), (0, 17, 18, 19, 20)]
    return [ang(c[i - 1], c[i], c[i + 1]) for c in cadenas for i in (1, 2, 3)]


def elegir(lista, letra):
    if letra in PREFERIR_NUEVO:
        ultimo = max(x["orden"] for x in lista)
        lista = [x for x in lista if x["orden"] == ultimo]
    if letra in MOVIMIENTO:
        x = lista[0]
        return x, x["cuadros"][0]
    cuadros = [(x, q, rasgos(q["mundo"])) for x in lista for q in x["cuadros"]]
    mediana = [sorted(r[2][i] for r in cuadros)[len(cuadros) // 2] for i in range(len(cuadros[0][2]))]
    x, q, _ = min(cuadros, key=lambda c: sum((a - b) ** 2 for a, b in zip(c[2], mediana)))
    return x, q


def geometria(x, q):
    """Puntos en píxeles, en espejo (como la persona se ve en la cámara frontal)."""
    W, H = x["ancho"], x["alto"]
    p = [(W - a * W, b * H, c * W) for a, b, c in q["imagen"]]
    tam = math.dist(p[0][:2], p[9][:2])
    trazo = None
    if x["letra"] in MOVIMIENTO:
        k = MOVIMIENTO[x["letra"]]
        bruto = [(W - c["imagen"][k][0] * W, c["imagen"][k][1] * H) for c in x["cuadros"]]
        n = 6  # media móvil para suavizar el temblor
        trazo = [(sum(b[0] for b in bruto[max(0, i - n):i + n + 1]) / len(bruto[max(0, i - n):i + n + 1]),
                  sum(b[1] for b in bruto[max(0, i - n):i + n + 1]) / len(bruto[max(0, i - n):i + n + 1]))
                 for i in range(0, len(bruto), 2)]
        # el trazo se dibuja desde la posición de la mano dibujada
        dx, dy = p[k][0] - trazo[0][0], p[k][1] - trazo[0][1]
        trazo = [(a + dx, b + dy) for a, b in trazo]
        if x["letra"] == "Ñ":
            # el vaivén real es corto: se muestra como una flecha de lado a lado bajo la mano
            y = max(b for _, b, _ in p) + 0.35 * tam
            cx = sum(a for a, _, _ in p) / len(p)
            trazo = [(cx - 0.6 * tam, y), (cx + 0.6 * tam, y)]
    return p, tam, trazo


def muneca(p):
    """Un trozo de antebrazo: sigue la línea del nudillo del medio a la muñeca."""
    d = (p[0][0] - p[9][0], p[0][1] - p[9][1])
    return (p[0][0] + 0.35 * d[0], p[0][1] + 0.35 * d[1])


def piezas(p, tam):
    """Huesos y palma ordenados de atrás hacia adelante (z mayor = más lejos)."""
    lista = [("brazo", max(q[2] for q in p) + tam, None), ("palma", sum(p[i][2] for i in PALMA) / len(PALMA) + 0.02 * tam, PALMA)]
    for a, b in HUESOS:
        lista.append(("hueso", (p[a][2] + p[b][2]) / 2, (a, b)))
    return sorted(lista, key=lambda x: -x[1])


def caja(p, trazo, tam):
    w = muneca(p)
    xs = [a for a, _, _ in p] + [w[0]] + ([a for a, _ in trazo] if trazo else [])
    ys = [b for _, b, _ in p] + [w[1]] + ([b for _, b in trazo] if trazo else [])
    m = 0.3 * tam
    return min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m


def flecha(trazo, tam):
    (x1, y1), (x2, y2) = trazo[-min(4, len(trazo))], trazo[-1]
    ang = math.atan2(y2 - y1, x2 - x1)
    L = 0.22 * tam
    return [(x2, y2), (x2 - L * math.cos(ang - 0.45), y2 - L * math.sin(ang - 0.45)),
            (x2 - L * math.cos(ang + 0.45), y2 - L * math.sin(ang + 0.45))]


def svg(letra, p, tam, trazo):
    x0, y0, x1, y1 = caja(p, trazo, tam)
    borde = 0.035 * tam
    partes = []
    for tipo, _, datos in piezas(p, tam):
        if tipo == "brazo":
            w = muneca(p)
            l = f'x1="{p[0][0]:.1f}" y1="{p[0][1]:.1f}" x2="{w[0]:.1f}" y2="{w[1]:.1f}"'
            partes.append(f'<line {l} stroke="{BORDE}" stroke-width="{0.55 * tam + 2 * borde:.1f}"/>'
                          f'<line {l} stroke="{PIEL}" stroke-width="{0.55 * tam:.1f}"/>')
        elif tipo == "palma":
            pts = " ".join(f"{p[i][0]:.1f},{p[i][1]:.1f}" for i in datos)
            partes.append(f'<polygon points="{pts}" fill="{BORDE}" stroke="{BORDE}" stroke-width="{2 * borde + 0.12 * tam:.1f}" stroke-linejoin="round"/>'
                          f'<polygon points="{pts}" fill="{PIEL}" stroke="{PIEL}" stroke-width="{0.12 * tam:.1f}" stroke-linejoin="round"/>')
        else:
            a, b = datos
            w = ANCHO[a] * tam
            l = f'x1="{p[a][0]:.1f}" y1="{p[a][1]:.1f}" x2="{p[b][0]:.1f}" y2="{p[b][1]:.1f}"'
            partes.append(f'<line {l} stroke="{BORDE}" stroke-width="{w + 2 * borde:.1f}" stroke-linecap="round"/>'
                          f'<line {l} stroke="{PIEL}" stroke-width="{w:.1f}" stroke-linecap="round"/>')
    if trazo:
        pts = " ".join(f"{a:.1f},{b:.1f}" for a, b in trazo)
        cab = " ".join(f"{a:.1f},{b:.1f}" for a, b in flecha(trazo, tam))
        partes.append(f'<polyline points="{pts}" fill="none" stroke="{ACENTO}" stroke-width="{0.07 * tam:.1f}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="{0.12 * tam:.1f} {0.1 * tam:.1f}"/>'
                      f'<polygon points="{cab}" fill="{ACENTO}"/>')
        if letra == "Ñ":  # flecha doble: de lado a lado
            otra = " ".join(f"{a:.1f},{b:.1f}" for a, b in flecha(trazo[::-1], tam))
            partes.append(f'<polygon points="{otra}" fill="{ACENTO}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1 - x0:.0f} {y1 - y0:.0f}" '
            f'role="img" aria-label="Dibujo de la letra {letra}">' + "".join(partes) + "</svg>\n")


def png(letra, p, tam, trazo, lado=900):
    x0, y0, x1, y1 = caja(p, trazo, tam)
    k = lado / max(x1 - x0, y1 - y0)
    T = lambda a, b: ((a - x0) * k + (lado - (x1 - x0) * k) / 2, (b - y0) * k + (lado - (y1 - y0) * k) / 2)
    im = Image.new("RGB", (lado, lado), "white")
    g = ImageDraw.Draw(im)
    borde = 0.035 * tam * k

    def capsula(a, b, w, color):
        g.line([a, b], fill=color, width=round(w))
        for c in (a, b):
            g.ellipse((c[0] - w / 2, c[1] - w / 2, c[0] + w / 2, c[1] + w / 2), fill=color)

    for tipo, _, datos in piezas(p, tam):
        if tipo == "brazo":
            a, b = T(*p[0][:2]), T(*muneca(p))
            g.line([a, b], fill=BORDE, width=round(0.55 * tam * k + 2 * borde))
            g.line([a, b], fill=PIEL, width=round(0.55 * tam * k))
        elif tipo == "palma":
            pts = [T(*p[i][:2]) for i in datos]
            r = 0.06 * tam * k
            for i in range(len(pts)):
                capsula(pts[i], pts[(i + 1) % len(pts)], 2 * r + 2 * borde, BORDE)
            g.polygon(pts, fill=BORDE)
            for i in range(len(pts)):
                capsula(pts[i], pts[(i + 1) % len(pts)], 2 * r, PIEL)
            g.polygon(pts, fill=PIEL)
        else:
            a, b = (T(*p[i][:2]) for i in datos)
            w = ANCHO[datos[0]] * tam * k
            capsula(a, b, w + 2 * borde, BORDE)
            capsula(a, b, w, PIEL)
    if trazo:
        pts = [T(a, b) for a, b in trazo]
        g.line(pts, fill=ACENTO, width=round(0.06 * tam * k), joint="curve")
        g.polygon([T(a, b) for a, b in flecha(trazo, tam)], fill=ACENTO)
        if letra == "Ñ":
            g.polygon([T(a, b) for a, b in flecha(trazo[::-1], tam)], fill=ACENTO)
    return im


def main():
    SALIDA_SVG.mkdir(parents=True, exist_ok=True)
    SALIDA_PNG.mkdir(parents=True, exist_ok=True)
    por = {}
    for x in ejemplos():
        por.setdefault(x["letra"], []).append(x)
    elegidos = {}
    for letra, lista in por.items():
        x, q = elegir(lista, letra)
        p, tam, trazo = geometria(x, q)
        nombre = "enie" if letra == "Ñ" else letra  # nombres de archivo sin tildes
        (SALIDA_SVG / f"{nombre}.svg").write_text(svg(letra, p, tam, trazo), encoding="utf-8", newline="\n")
        png(letra, p, tam, trazo).save(SALIDA_PNG / f"{nombre}.png")
        elegidos[letra] = {"ejemplo": huella(x), "t": q["t"]}
    json.dump(elegidos, open(SALIDA_PNG / "elegidos.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(elegidos), "dibujos")


if __name__ == "__main__":
    main()
