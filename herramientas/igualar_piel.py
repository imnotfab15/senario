"""Prepara las hojas de ilustraciones hechas con IA: iguala la piel y recorta las letras.

Cada hoja salió con una piel distinta. Se mide la piel en Lab y se lleva la media y la
variación de cada hoja a un mismo objetivo. Fondo, títulos, flechas y mangas no cambian.

Uso (necesita numpy y Pillow):  python herramientas/igualar_piel.py
Lee data/dibujos/ia/hojas/ y escribe data/dibujos/ia/iguales/<hoja>.png y web/dibujos/<letra>.webp
"""
from pathlib import Path

import numpy as np
from PIL import Image

CARPETA = Path(__file__).resolve().parent.parent / "data" / "dibujos" / "ia"
M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
BLANCO = M.sum(1)


def a_lab(rgb):
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    t = lin @ M.T / BLANCO
    f = np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def a_rgb(lab):
    y = (lab[..., 0] + 16) / 116
    f = np.stack([y + lab[..., 1] / 500, y, y - lab[..., 2] / 200], -1)
    lin = np.where(f > 0.206893, f**3, (f - 16 / 116) / 7.787) * BLANCO @ np.linalg.inv(M).T
    lin = np.clip(lin, 0, 1)
    return np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055)


def suave(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def peso_piel(lab):
    """1 en la piel, 0 en blanco, gris, morado y títulos; intermedio en los bordes."""
    croma = np.hypot(lab[..., 1], lab[..., 2])
    tono = np.degrees(np.arctan2(lab[..., 2], lab[..., 1]))
    return suave(croma, 3, 14) * suave(tono, -5, 20) * (1 - suave(tono, 85, 100))


def medir(lab):
    piel = lab[peso_piel(lab) > 0.95]
    return piel.mean(0), piel.std(0)


# Por hoja: letras y, de cada fila, desde y hasta qué altura está la mano (sin el título).
HOJAS = {
    "A-J": ("ABCDEFGHIJ", [(42, 332), (378, 668)]),
    "K-S": ("KLMNÑOPQRS", [(73, 412), (488, 828)]),
    "T-Z": ("TUVWXYZ", [(42, 332), (378, 668)]),
}
LADO = 512


def recortar(img, nombre, salida):
    letras, filas = HOJAS[nombre]
    ancho = img.shape[1] / 5
    for i, letra in enumerate(letras):
        y0, y1 = filas[i // 5]
        c = i % 5
        celda = img[y0:y1, round(c * ancho) + 4 : round((c + 1) * ancho) - 4]
        alto, an = celda.shape[:2]
        falta = max(0, alto - an)
        # si el brazo sale por un costado, la mano se pega a ese costado y el blanco va al otro
        izq = (celda[:, :3].min(2) < 200).mean()
        der = (celda[:, -3:].min(2) < 200).mean()
        antes = 0 if izq > max(der, 0.03) else falta if der > 0.03 else falta // 2
        celda = np.pad(celda, ((0, 0), (antes, falta - antes), (0, 0)), constant_values=255)
        archivo = "enie" if letra == "Ñ" else letra
        Image.fromarray(celda).resize((LADO, LADO), Image.LANCZOS).save(salida / f"{archivo}.webp", quality=88, method=6)


def main():
    hojas = {p.stem: a_lab(np.asarray(Image.open(p).convert("RGB")) / 255) for p in sorted((CARPETA / "hojas").iterdir())}
    medidas = {k: medir(v) for k, v in hojas.items()}
    media = np.mean([m for m, _ in medidas.values()], 0)
    desv = np.mean([d for _, d in medidas.values()], 0)
    print("objetivo", media.round(1), desv.round(1))
    salida = CARPETA / "iguales"
    salida.mkdir(exist_ok=True)
    for k, lab in hojas.items():
        m, d = medidas[k]
        nuevo = (lab - m) * (desv / d) + media
        w = peso_piel(lab)[..., None]
        res = lab + (nuevo - lab) * w
        print(k, "antes", m.round(1), d.round(1), "| después", medir(res)[0].round(1))
        # el fondo casi blanco pasa a blanco puro, para que no se note el recorte
        fondo = suave(res[..., 0], 95, 98) * (1 - suave(np.hypot(res[..., 1], res[..., 2]), 2, 5))
        rgb = a_rgb(res)
        rgb = rgb + (1 - rgb) * fondo[..., None]
        img = (rgb * 255 + 0.5).astype(np.uint8)
        Image.fromarray(img).save(salida / f"{k}.png")
        recortar(img, k, CARPETA.parents[2] / "web" / "dibujos")


if __name__ == "__main__":
    main()
