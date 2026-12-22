"""Prepara las hojas de ilustraciones hechas con IA: iguala la piel y recorta las letras.

Cada hoja salió con una piel distinta. Se mide la piel en Lab y se lleva la media y la
variación de cada hoja a un mismo objetivo. Las flechas moradas pasan al azul noche de la marca.

Uso (necesita numpy y Pillow):  python herramientas/igualar_piel.py
Lee data/dibujos/ia/hojas/ y sueltas/ (letras que reemplazan a las de su hoja) y escribe data/dibujos/ia/iguales/<hoja>.png y web/dibujos/<letra>.webp
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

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


AZUL_NOCHE = (20, 33, 61)  # el color de la marca, #14213d


def flechas_azules(img):
    """Cambia el morado de las flechas por azul noche. En los bordes, solo la parte morada de la mezcla."""
    lab = a_lab(img / 255)
    morado = (lab[..., 2] < -20) & (lab[..., 1] > 8)
    if morado.sum() < 200:
        return img
    base = np.median(img[lab[..., 2] < np.percentile(lab[morado][:, 2], 40)], 0)
    # Lo que hay detrás (blanco o piel) se estima con el valor más amarillo de alrededor.
    b = lab[..., 2]
    detras = np.asarray(Image.fromarray(np.clip(b * 2 + 128, 0, 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))) / 2 - 64
    detras = np.maximum(detras, 0)
    parte = np.clip((detras - b) / (detras - a_lab(base / 255)[2]), 0, 1)
    cerca = Image.fromarray((morado * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1))
    croma = np.hypot(lab[..., 1], b)
    blanco = suave(lab[..., 0], 88, 95) * (1 - suave(croma, 5, 12))  # el fondo no se toca
    parte = suave(parte, 0.08, 0.8) * np.asarray(cerca) / 255 * (1 - blanco)
    nuevo = img + parte[..., None] * (np.array(AZUL_NOCHE) - base)
    return (np.clip(nuevo, 0, 255) + 0.5).astype(np.uint8)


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


# Letras en una imagen aparte: recorte cuadrado (x, y, lado) y flecha en puntos de control
# de curvas de Bézier, en píxeles de la imagen original.
SUELTAS = {
    "S": ((0, 130, 760), [
        [(245, 265), (215, 225), (75, 215), (75, 320)],
        [(75, 320), (75, 430), (250, 395), (250, 510)],
        [(250, 510), (250, 625), (130, 625), (70, 585)],
    ]),
}


def igualar(lab, media, desv):
    """Lleva la piel al objetivo y devuelve la imagen con el fondo blanco puro."""
    m, d = medir(lab)
    res = lab + ((lab - m) * (desv / d) + media - lab) * peso_piel(lab)[..., None]
    # el fondo casi blanco pasa a blanco puro, para que no se note el recorte
    fondo = suave(res[..., 0], 95, 98) * (1 - suave(np.hypot(res[..., 1], res[..., 2]), 2, 5))
    rgb = a_rgb(res)
    rgb = rgb + (1 - rgb) * fondo[..., None]
    print("  antes", m.round(1), "| después", medir(res)[0].round(1))
    return (rgb * 255 + 0.5).astype(np.uint8)


def flecha(img, curvas, grosor=11):
    k = 4  # se dibuja más grande y se reduce, para que el borde quede suave
    capa = Image.new("L", (img.width * k, img.height * k), 0)
    d = ImageDraw.Draw(capa)
    t = np.linspace(0, 1, 200)[:, None]
    pts = np.concatenate([(1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t**2 * c + t**3 * e
                          for a, b, c, e in (np.array(q, float) for q in curvas)])
    for x, y in pts * k:
        r = grosor * k / 2
        d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    fin = pts[-1]
    u = (fin - np.array(curvas[-1][2], float)) / np.linalg.norm(fin - np.array(curvas[-1][2], float))
    n = np.array([-u[1], u[0]])
    d.polygon([tuple(q * k) for q in (fin + u * 34, fin + n * 21, fin - n * 21)], fill=255)
    img.paste(AZUL_NOCHE, (0, 0), capa.resize(img.size, Image.LANCZOS))


def main():
    hojas = {p.stem: a_lab(np.asarray(Image.open(p).convert("RGB")) / 255) for p in sorted((CARPETA / "hojas").iterdir())}
    medidas = {k: medir(v) for k, v in hojas.items()}
    media = np.mean([m for m, _ in medidas.values()], 0)
    desv = np.mean([d for _, d in medidas.values()], 0)
    print("objetivo", media.round(1), desv.round(1))
    salida = CARPETA / "iguales"
    salida.mkdir(exist_ok=True)
    web = CARPETA.parents[2] / "web" / "dibujos"
    for k, lab in hojas.items():
        print(k)
        img = flechas_azules(igualar(lab, media, desv))
        Image.fromarray(img).save(salida / f"{k}.png")
        recortar(img, k, web)
    for letra, ((x, y, lado), curvas) in SUELTAS.items():
        print(letra)
        lab = a_lab(np.asarray(Image.open(CARPETA / "sueltas" / f"{letra}.png").convert("RGB")) / 255)
        img = Image.fromarray(igualar(lab, media, desv))
        flecha(img, curvas)
        img.crop((x, y, x + lado, y + lado)).resize((LADO, LADO), Image.LANCZOS).save(web / f"{letra}.webp", quality=88, method=6)


if __name__ == "__main__":
    main()
