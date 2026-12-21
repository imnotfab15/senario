"""Taller local para generar los dibujos 3D de las 27 letras.

Uso: .venv/Scripts/python -X utf8 -I herramientas/taller_dibujos.py
Abre http://127.0.0.1:8125/ : la página dibuja cada mano en 3D con los puntos
reales (data/referencias) y guarda las imágenes en data/dibujos/linea/. Solo escucha en
este equipo (127.0.0.1) y solo acepta guardar imágenes con nombres de letra.
"""
import http.server
import json
import math
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dibujar_manos as dm  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
PAGINA = Path(__file__).resolve().parent / "manos3d"
SALIDA = RAIZ / "data" / "dibujos" / "linea"  # la página usa las fotos de igualar_piel.py
PUERTO = 8125
NOMBRE = re.compile(r"^/guardar/([A-Z]|enie|hoja\d)\.webp$")


def datos():
    por = {}
    for x in dm.ejemplos():
        por.setdefault(x["letra"], []).append(x)
    salida = []
    for letra in sorted(por, key=lambda k: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".index(k)):
        x, q = dm.elegir(por[letra], letra)
        W, H = x["ancho"], x["alto"]
        img = [(a * W, b * H) for a, b, _ in q["imagen"]]
        mov = None
        if letra in dm.MOVIMIENTO:
            k = dm.MOVIMIENTO[letra]
            # el recorrido pasa de píxeles a metros con la escala de esta mano
            escala = math.dist(q["mundo"][0], q["mundo"][9]) / math.dist(img[0], img[9])
            base = img[k]
            mov = {"punto": k, "trazo": [[(c["imagen"][k][0] * W - base[0]) * escala,
                                          (c["imagen"][k][1] * H - base[1]) * escala] for c in x["cuadros"]]}
        salida.append({"letra": letra, "archivo": "enie" if letra == "Ñ" else letra,
                       "mundo": q["mundo"], "movimiento": mov})
    return salida


class Manejador(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(PAGINA), **k)

    def log_message(self, *a):
        pass

    def do_GET(self):
        if self.path == "/datos.json":
            cuerpo = json.dumps(datos()).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(cuerpo)))
            self.end_headers()
            self.wfile.write(cuerpo)
            return
        super().do_GET()

    def do_POST(self):
        m = NOMBRE.match(self.path)
        largo = int(self.headers.get("Content-Length", 0))
        if not m or not 0 < largo < 5_000_000:
            self.send_error(400)
            return
        cuerpo = self.rfile.read(largo)
        if cuerpo[:4] != b"RIFF" or cuerpo[8:12] != b"WEBP":
            self.send_error(400)
            return
        # las hojas de revisión quedan fuera del repositorio, en data/dibujos
        destino = RAIZ / "data" / "dibujos" if m.group(1).startswith("hoja") else SALIDA
        destino.mkdir(parents=True, exist_ok=True)
        (destino / f"{m.group(1)}.webp").write_bytes(cuerpo)
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    sys.stdout.reconfigure(line_buffering=True)
    print(f"Taller abierto en http://127.0.0.1:{PUERTO}/  (Ctrl+C para cerrar)")
    http.server.ThreadingHTTPServer(("127.0.0.1", PUERTO), Manejador).serve_forever()
