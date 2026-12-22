"""Copia web/ a la carpeta que se publica, sin las páginas internas.

Uso: python herramientas/preparar_sitio.py [destino]   (por defecto, .sitio/senario)
"""
import shutil
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
INTERNOS = {"ejemplos.html", "revision.html", "revision.css", "interno.css",
            "js/ejemplos.js", "js/revision.js", "pruebas", "vendor/poppins"}


def preparar(destino: Path) -> int:
    web = RAIZ / "web"
    faltan = [r for r in INTERNOS if not (web / r).exists()]
    if faltan:  # si algo cambia de nombre, se detiene en vez de publicarlo por error
        sys.exit(f"No encontré lo que debía excluir: {', '.join(sorted(faltan))}")
    if destino.exists() and any(destino.iterdir()):
        sys.exit(f"{destino} no está vacía. Elige otra carpeta o vacíala tú.")
    shutil.copytree(web, destino, dirs_exist_ok=True,
                    ignore=lambda c, ns: [n for n in ns if (Path(c) / n).relative_to(web).as_posix() in INTERNOS])
    return sum(1 for p in destino.rglob("*") if p.is_file())


if __name__ == "__main__":
    destino = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / ".sitio" / "senario"
    print(f"{preparar(destino)} archivos en {destino}")
