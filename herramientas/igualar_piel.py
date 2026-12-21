"""Iguala el tono de piel de las hojas de ilustraciones hechas con IA.

Cada hoja salió con una piel distinta. Se mide la piel en Lab y se lleva la media y la
variación de cada hoja a un mismo objetivo. Fondo, títulos, flechas y mangas no cambian.

Uso (necesita numpy y Pillow):  python herramientas/igualar_piel.py
Lee data/dibujos/ia/hojas/ y escribe data/dibujos/ia/iguales/<hoja>.png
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
        Image.fromarray((a_rgb(res) * 255 + 0.5).astype(np.uint8)).save(salida / f"{k}.png")


if __name__ == "__main__":
    main()
