"""Dibuja el ícono de Señario (una mano dentro del visor de la cámara).

Uso: python herramientas/iconos.py   (necesita Pillow)
Escribe web/icono.svg y las versiones PNG para celular en web/iconos/.
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw

AMARILLO, NOCHE = "#ffd84a", "#04225f"
WEB = Path(__file__).resolve().parent.parent / "web"
DEDOS = [((40.5, 36), (40.5, 54)), ((49.5, 31), (49.5, 54)), ((58.5, 34), (58.5, 54)), ((67, 42), (67, 56)), ((29, 50), (43.5, 64.5))]

SVG = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="22" fill="{AMARILLO}"/>
<g fill="none" stroke="{NOCHE}" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="7" d="M16 31V23A7 7 0 0 1 23 16H31M65 16H73A7 7 0 0 1 80 23V31M80 65V73A7 7 0 0 1 73 80H65M31 80H23A7 7 0 0 1 16 73V65"/><path stroke-width="7.5" d="{''.join(f'M{a[0]} {a[1]}L{b[0]} {b[1]}' for a, b in DEDOS)}"/></g>
<path fill="{NOCHE}" d="M36.75 50H70.75V56A15 15 0 0 1 55.75 71H51A15 15 0 0 1 37 63Z"/></svg>
"""


def png(lado, escala=1.0):
    """Fondo cuadrado: cada celular recorta las esquinas a su manera. escala < 1 deja margen para ese recorte."""
    n = lado * 4
    k = n / 96 * escala
    m = n * (1 - escala) / 2
    img = Image.new("RGB", (n, n), AMARILLO)
    d = ImageDraw.Draw(img)
    p = lambda x, y: (m + x * k, m + y * k)

    def trazo(puntos, grosor):
        r = grosor * k / 2
        for (x1, y1), (x2, y2) in zip(puntos, puntos[1:]):
            pasos = max(2, int(math.hypot(x2 - x1, y2 - y1) * k))
            for i in range(pasos + 1):
                x, y = p(x1 + (x2 - x1) * i / pasos, y1 + (y2 - y1) * i / pasos)
                d.ellipse((x - r, y - r, x + r, y + r), fill=NOCHE)

    curva = [(23 - 7 * math.cos(a), 23 - 7 * math.sin(a)) for a in (math.pi / 2 * i / 12 for i in range(13))]
    esquina = [(16, 31), *curva, (31, 16)]
    for fx in (0, 1):
        for fy in (0, 1):
            trazo([(96 - x if fx else x, 96 - y if fy else y) for x, y in esquina], 7)
    for dedo in DEDOS:
        trazo(dedo, 7.5)
    abajo = [(55.75 + 15 * math.cos(a), 56 + 15 * math.sin(a)) for a in (math.pi / 2 * i / 24 for i in range(25))]
    cierre = [(51 - 14.6 * math.sin(a), 56.5 + 14.5 * math.cos(a)) for a in (1.11 * i / 24 for i in range(25))]
    d.polygon([p(*q) for q in [(36.75, 50), (70.75, 50), *abajo, *cierre, (37, 63)]], fill=NOCHE)
    return img.resize((lado, lado), Image.LANCZOS)


(WEB / "icono.svg").write_text(SVG, encoding="utf-8", newline="\n")
(WEB / "iconos").mkdir(exist_ok=True)
png(180, 0.88).save(WEB / "iconos/icono-180.png", optimize=True)
png(192).save(WEB / "iconos/icono-192.png", optimize=True)
png(512).save(WEB / "iconos/icono-512.png", optimize=True)
png(512, 0.76).save(WEB / "iconos/icono-512-recortable.png", optimize=True)
