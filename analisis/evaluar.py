"""Calcula si la prueba de la fase 1 cumple sus metas.

Lee los archivos que descarga la página ("Descargar ejemplos") y responde, letra por
letra, cuántas señas correctas aprueba, cuántas incorrectas deja pasar y si la
corrección señala el dedo que de verdad estaba mal.

Uso:
    python analisis/evaluar.py                      # lee data/ejemplos/*.json
    python analisis/evaluar.py archivo1.json ...    # o los archivos indicados
    python analisis/evaluar.py --salida informe.md  # guarda también el informe

Solo usa la biblioteca estándar de Python.
"""
from __future__ import annotations

import argparse
import glob
import hashlib
import json
import math
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path

# Metas fijadas el 2026-12-20, ANTES de tener datos de personas.
# Cambiarlas después de ver los resultados invalida la prueba.
METAS = {
    "aprueba_correctas_min": 0.85,
    "aprueba_incorrectas_max": 0.05,
    "corrige_bien_min": 0.80,
    "peor_letra_min": 0.70,
    "letras_que_deben_cumplir": 4,
}
MINIMO_POR_GRUPO = 20  # con menos ejemplos, el resultado se marca como poco confiable
LETRAS = ["L", "U", "F", "M", "N"]
NOMBRES = {"indice": "el índice", "medio": "el medio", "anular": "el anular", "menique": "el meñique",
           "pulgar": "el pulgar", "mano": "la posición de la mano"}
ERRORES = set(NOMBRES)


def pct(x: float) -> str:
    return f"{x * 100:.0f} %"


@dataclass
class Tasa:
    exitos: int
    total: int

    @property
    def valor(self) -> float | None:
        return self.exitos / self.total if self.total else None

    def intervalo(self, z: float = 1.96) -> tuple[float, float] | None:
        """Intervalo de Wilson al 95 %: sirve con muestras pequeñas."""
        n, k = self.total, self.exitos
        if not n:
            return None
        p = k / n
        centro = (p + z * z / (2 * n)) / (1 + z * z / n)
        margen = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
        return max(0.0, centro - margen), min(1.0, centro + margen)

    def texto(self) -> str:
        if not self.total:
            return "sin datos"
        a, b = self.intervalo()
        return f"{self.exitos}/{self.total} = {pct(self.valor)} ({pct(a)} a {pct(b)})"


def cargar(rutas: list[str]) -> tuple[list[dict], list[str]]:
    """Une los archivos y quita repetidos: cada descarga incluye todo lo anterior."""
    vistos, ejemplos, avisos = set(), [], []
    for ruta in rutas:
        try:
            datos = json.loads(Path(ruta).read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as e:
            avisos.append(f"No se pudo leer {ruta}: {e}")
            continue
        if datos.get("version") != 1:
            avisos.append(f"{ruta}: versión desconocida, se omite.")
            continue
        for e in datos.get("ejemplos", []):
            if e.get("letra") not in LETRAS or e.get("intento") not in ERRORES | {"correcta"}:
                avisos.append(f"{ruta}: ejemplo con letra o intento inválido, se omite.")
                continue
            huella = hashlib.sha256(
                json.dumps([e["codigo"], e["letra"], e["intento"], e["cuadros"]]).encode()
            ).hexdigest()
            if huella not in vistos:
                vistos.add(huella)
                ejemplos.append(e)
    return ejemplos, avisos


def evaluar(ejemplos: list[dict]) -> dict:
    por_letra = {}
    for letra in LETRAS:
        de_letra = [e for e in ejemplos if e["letra"] == letra]
        correctas = [e for e in de_letra if e["intento"] == "correcta"]
        errores = [e for e in de_letra if e["intento"] != "correcta"]
        rechazados = [e for e in errores if not e["aprobada"]]
        r = {
            "aprueba_correctas": Tasa(sum(e["aprobada"] for e in correctas), len(correctas)),
            "aprueba_incorrectas": Tasa(sum(e["aprobada"] for e in errores), len(errores)),
            # Solo entre los errores que rechazó: los aprobados ya cuentan como falla arriba.
            "corrige_bien": Tasa(sum(e["dedo_corregido"] == e["intento"] for e in rechazados), len(rechazados)),
            "personas": len({e["codigo"] for e in de_letra}),
            "confusiones": Counter(
                (e["intento"], e["dedo_corregido"]) for e in rechazados if e["dedo_corregido"] != e["intento"]
            ),
        }
        v = {k: r[k].valor for k in ("aprueba_correctas", "aprueba_incorrectas", "corrige_bien")}
        if None in v.values():
            r["cumple"] = None  # falta algún grupo: no se puede decidir
        else:
            r["cumple"] = (
                v["aprueba_correctas"] >= METAS["aprueba_correctas_min"]
                and v["aprueba_incorrectas"] <= METAS["aprueba_incorrectas_max"]
                and v["corrige_bien"] >= METAS["corrige_bien_min"]
            )
        r["pocos_datos"] = len(correctas) < MINIMO_POR_GRUPO or len(errores) < MINIMO_POR_GRUPO
        por_letra[letra] = r

    cumplen = [l for l, r in por_letra.items() if r["cumple"]]
    tasas = [r["aprueba_correctas"].valor for r in por_letra.values() if r["aprueba_correctas"].total]
    peor = min(tasas) if tasas else None
    completa = all(r["cumple"] is not None for r in por_letra.values())
    aprobada = (
        completa
        and len(cumplen) >= METAS["letras_que_deben_cumplir"]
        and peor >= METAS["peor_letra_min"]
    )

    por_persona = defaultdict(lambda: [0, 0])
    for e in ejemplos:
        if e["intento"] == "correcta":
            por_persona[e["codigo"]][0] += e["aprobada"]
            por_persona[e["codigo"]][1] += 1

    return {
        "por_letra": por_letra,
        "cumplen": cumplen,
        "peor": peor,
        "completa": completa,
        "aprobada": aprobada,
        "por_persona": {c: Tasa(*v) for c, v in sorted(por_persona.items())},
        "personas": len({e["codigo"] for e in ejemplos}),
        "total": len(ejemplos),
    }


def informe(r: dict, avisos: list[str]) -> str:
    L = []
    L.append("# Resultados de la fase 1\n")
    L.append(f"{r['total']} ejemplos de {r['personas']} personas. Entre paréntesis, el intervalo de confianza del 95 %.\n")
    if not r["completa"]:
        decision = "**Incompleta:** faltan datos de alguna letra."
    elif r["aprobada"]:
        decision = f"**Cumple:** {len(r['cumplen'])} de 5 letras alcanzan las metas."
    else:
        decision = f"**No cumple:** {len(r['cumplen'])} de 5 letras alcanzan las metas; se necesitan {METAS['letras_que_deben_cumplir']}."
    L.append(decision + "\n")
    if r["peor"] is not None and r["peor"] < METAS["peor_letra_min"]:
        L.append(f"La peor letra aprueba solo el {pct(r['peor'])} de las señas correctas; la meta mínima es {pct(METAS['peor_letra_min'])}.\n")

    L.append("| Letra | Aprueba correctas (meta ≥ 85 %) | Aprueba incorrectas (meta ≤ 5 %) | Corrige el dedo correcto (meta ≥ 80 %) | Cumple |")
    L.append("|---|---|---|---|---|")
    for letra, x in r["por_letra"].items():
        cumple = {True: "Sí", False: "No", None: "Sin datos"}[x["cumple"]]
        if x["pocos_datos"] and x["cumple"] is not None:
            cumple += " (pocos datos)"
        L.append(f"| {letra} | {x['aprueba_correctas'].texto()} | {x['aprueba_incorrectas'].texto()} | {x['corrige_bien'].texto()} | {cumple} |")

    confusiones = [(l, k, n) for l, x in r["por_letra"].items() for k, n in x["confusiones"].most_common(3)]
    if confusiones:
        L.append("\n## Correcciones equivocadas más frecuentes\n")
        for letra, (real, dicho), n in confusiones:
            L.append(f"- {letra}: el error era {NOMBRES[real]}, pero corrigió {NOMBRES.get(dicho, dicho)} ({n} {'vez' if n == 1 else 'veces'}).")

    L.append("\n## Señas correctas aprobadas por persona\n")
    L.append("Sirve para ver si el sistema falla con alguien en particular.\n")
    for codigo, t in r["por_persona"].items():
        L.append(f"- {codigo}: {t.texto()}")

    L.append(f"\nCon menos de {MINIMO_POR_GRUPO} ejemplos por grupo, un porcentaje puede cambiar mucho con pocos casos más.")
    if avisos:
        L.append("\n## Avisos\n")
        L.extend(f"- {a}" for a in avisos)
    return "\n".join(L) + "\n"


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("archivos", nargs="*", help="archivos descargados de la página")
    p.add_argument("--salida", help="guarda el informe en este archivo Markdown")
    a = p.parse_args(argv)
    raiz = Path(__file__).resolve().parent.parent
    rutas = a.archivos or sorted(glob.glob(str(raiz / "data" / "ejemplos" / "*.json")))
    if not rutas:
        print("No hay archivos. Guarda las descargas en data/ejemplos.", file=sys.stderr)
        return 1
    ejemplos, avisos = cargar(rutas)
    texto = informe(evaluar(ejemplos), avisos)
    print(texto)
    if a.salida:
        Path(a.salida).write_text(texto, encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
