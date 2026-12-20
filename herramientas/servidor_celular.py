"""Sirve la página por https en la red local, para abrirla desde un celular.

Safari y Chrome solo permiten la cámara en páginas seguras (https). Este programa
crea, la primera vez, un certificado propio para esta laptop y sirve la carpeta web.

Uso, desde C:\\PORTAFOLIO\\senas:
    .venv\\Scripts\\python herramientas\\servidor_celular.py

Ciérralo con Ctrl+C cuando termines: mientras está abierto, cualquier equipo de tu
wifi puede ver la página (no tus archivos: solo la carpeta web).
"""
from __future__ import annotations

import functools
import os
import http.server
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
    servidor = http.server.ThreadingHTTPServer(
        ("0.0.0.0", PUERTO), functools.partial(Manejador, directory=str(WEB)))
    servidor.socket = contexto.wrap_socket(servidor.socket, server_side=True)
    print(f"\nEn el iPhone, abre Safari y entra a:\n\n    https://{ip}:{PUERTO}\n")
    print("Hoja de revisión:", f"https://{ip}:{PUERTO}/revision.html")
    print("Ciérralo con Ctrl+C.\n")
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        print("Servidor cerrado.")


if __name__ == "__main__":
    main()
