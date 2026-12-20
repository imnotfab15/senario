"""Sirve la página por https en la red local, para abrirla desde un celular.

Safari y Chrome solo permiten la cámara en páginas seguras (https). Este programa
crea, la primera vez, un certificado propio para esta laptop y sirve la carpeta web.

Uso, desde C:\\PORTAFOLIO\\senas:
    .venv\\Scripts\\python herramientas\\servidor_celular.py

Ciérralo con Ctrl+C cuando termines: mientras está abierto, cualquier equipo de tu
wifi puede ver la página (no tus archivos: solo la carpeta web) y enviarle ejemplos,
que se guardan en data/referencias o data/ejemplos.
"""
from __future__ import annotations

import functools
import os
import http.server
import json
import time
import shutil
import socket
import ssl
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
WEB = RAIZ / "web"
CERT = RAIZ / ".cert"  # fuera de web: la clave privada nunca se sirve
PUERTO = 8443
MAX_BYTES = 20 * 1024 * 1024
DESTINO = {"referencia": RAIZ / "data" / "referencias", "prueba": RAIZ / "data" / "ejemplos"}
OPENSSL_GIT = [
    Path(r"C:\Program Files\Git\mingw64\bin\openssl.exe"),
    Path(r"C:\Program Files\Git\usr\bin\openssl.exe"),
]


def ip_local() -> str:
    """IP de la laptop en el wifi. No envía nada: solo elige la interfaz de salida."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]


def openssl() -> str:
    ruta = shutil.which("openssl") or next((str(p) for p in OPENSSL_GIT if p.exists()), None)
    if not ruta:
        sys.exit("No encontré openssl. Viene con Git para Windows.")
    return ruta


def entorno() -> dict:
    """Configuración mínima propia: ignora un OPENSSL_CONF del sistema que no exista."""
    CERT.mkdir(exist_ok=True)
    conf = CERT / "openssl.cnf"
    conf.write_text("[req]\ndistinguished_name = dn\n[dn]\n", encoding="ascii")
    return {**os.environ, "OPENSSL_CONF": str(conf)}


def crear_certificado(ip: str) -> None:
    subprocess.run(
        [openssl(), "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-sha256", "-days", "365",
         "-keyout", str(CERT / "clave.pem"), "-out", str(CERT / "certificado.pem"),
         "-subj", "/CN=Senas prueba local",
         "-addext", f"subjectAltName=IP:{ip},DNS:localhost",
         "-addext", "basicConstraints=critical,CA:TRUE"],
        check=True, capture_output=True, env=entorno())
    # Versión para instalar en el iPhone si Safari no permite la cámara.
    subprocess.run(
        [openssl(), "x509", "-in", str(CERT / "certificado.pem"), "-outform", "der",
         "-out", str(CERT / "certificado.cer")], check=True, capture_output=True, env=entorno())


class Servidor(http.server.ThreadingHTTPServer):
    # Sin esto, Windows deja abrir dos servidores en el mismo puerto y no avisa.
    allow_reuse_address = False

    def server_bind(self):
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


class Manejador(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        if self.path == "/certificado.cer":  # solo el certificado público, nunca la clave
            datos = (CERT / "certificado.cer").read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "application/x-x509-ca-cert")
            self.send_header("Content-Length", str(len(datos)))
            self.end_headers()
            self.wfile.write(datos)
            return
        super().do_GET()

    def responder(self, codigo: int, datos: dict) -> None:
        cuerpo = json.dumps(datos, ensure_ascii=False).encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_POST(self):
        """Recibe los ejemplos que envía la página y los guarda en data/."""
        if self.path != "/recibir":
            return self.responder(404, {"error": "no existe"})
        largo = int(self.headers.get("Content-Length") or 0)
        if not 0 < largo <= MAX_BYTES:
            return self.responder(413, {"error": "tamaño no válido"})
        try:
            datos = json.loads(self.rfile.read(largo))
            assert isinstance(datos, dict) and isinstance(datos.get("ejemplos"), list)
            carpeta = DESTINO[datos.get("tipo", "prueba")]
        except (ValueError, AssertionError, KeyError):
            return self.responder(400, {"error": "datos no válidos"})
        carpeta.mkdir(parents=True, exist_ok=True)
        # El nombre lo pone el servidor: nunca se usa uno que venga de la red.
        nombre = f"{datos.get('tipo', 'prueba')}_{time.strftime('%Y-%m-%d_%H%M%S')}_{time.time_ns() % 10**6:06d}.json"
        (carpeta / nombre).write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")
        print(f"Recibido: data/{carpeta.name}/{nombre} ({len(datos['ejemplos'])} {'ejemplo' if len(datos['ejemplos']) == 1 else 'ejemplos'})")
        self.responder(201, {"archivo": nombre})

    def log_message(self, formato, *args):
        pass  # sin registro de visitas


def main() -> None:
    sys.stdout.reconfigure(line_buffering=True)  # que los mensajes salgan enseguida
    ip = ip_local()
    if not (CERT / "certificado.pem").exists() or ip not in subprocess.run(
        [openssl(), "x509", "-in", str(CERT / "certificado.pem"), "-noout", "-ext", "subjectAltName"],
        capture_output=True, text=True, env=entorno()).stdout:
        print("Creando certificado para", ip, "…")
        crear_certificado(ip)
    contexto = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    contexto.load_cert_chain(CERT / "certificado.pem", CERT / "clave.pem")
    puerto = int(sys.argv[1]) if len(sys.argv) > 1 else PUERTO
    try:
        servidor = Servidor(("0.0.0.0", puerto), functools.partial(Manejador, directory=str(WEB)))
    except OSError:
        sys.exit(f"Ya hay un servidor abierto en el puerto {puerto}. Ciérralo con Ctrl+C en su ventana y vuelve a intentarlo.")
    servidor.socket = contexto.wrap_socket(servidor.socket, server_side=True)
    print(f"\nEn el iPhone, abre Safari y entra a:\n\n    https://{ip}:{puerto}\n")
    print("Guardar ejemplos:", f"https://{ip}:{puerto}/ejemplos.html")
    print("Hoja de revisión:", f"https://{ip}:{puerto}/revision.html")
    print("Ciérralo con Ctrl+C.\n")
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        print("Servidor cerrado.")


if __name__ == "__main__":
    main()
