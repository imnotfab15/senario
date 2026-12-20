"""Pruebas del cálculo de resultados con datos inventados. Ejecutar:
    python -m unittest discover analisis
"""
import json
import tempfile
import unittest
from pathlib import Path

import evaluar as ev

_n = 0


def ej(letra, intento, aprobada, dedo=None, codigo="P01"):
    global _n
    _n += 1  # cada ejemplo con puntos distintos, como en la realidad
    return {"codigo": codigo, "letra": letra, "intento": intento, "aprobada": aprobada,
            "dedo_corregido": dedo, "cuadros": [{"mundo": [[_n, 0, 0]]}]}


def lote(letra, correctas_ok=20, correctas_mal=0, errores_pasan=0, errores_bien=20, errores_mal=0, codigo="P01"):
    return ([ej(letra, "correcta", True, codigo=codigo) for _ in range(correctas_ok)]
            + [ej(letra, "correcta", False, "indice", codigo) for _ in range(correctas_mal)]
            + [ej(letra, "medio", True, codigo=codigo) for _ in range(errores_pasan)]
            + [ej(letra, "medio", False, "medio", codigo) for _ in range(errores_bien)]
            + [ej(letra, "medio", False, "pulgar", codigo) for _ in range(errores_mal)])


class Pruebas(unittest.TestCase):
    def test_todo_bien_cumple(self):
        r = ev.evaluar(sum((lote(l) for l in ev.LETRAS), []))
        self.assertTrue(r["aprobada"])
        self.assertEqual(r["cumplen"], ev.LETRAS)

    def test_cuatro_de_cinco_basta(self):
        datos = sum((lote(l) for l in "LUFM"), []) + lote("N", errores_pasan=5, errores_bien=15)
        r = ev.evaluar(datos)
        self.assertFalse(r["por_letra"]["N"]["cumple"])
        self.assertTrue(r["aprobada"])

    def test_tres_de_cinco_no_basta(self):
        datos = sum((lote(l) for l in "LUF"), []) + sum((lote(l, errores_pasan=3, errores_bien=17) for l in "MN"), [])
        self.assertFalse(ev.evaluar(datos)["aprobada"])

    def test_limites_exactos_cumplen(self):
        # 17/20 = 85 %, 1/20 = 5 %, 16/19 rechazados bien = 84 %
        r = ev.evaluar(lote("L", correctas_ok=17, correctas_mal=3, errores_pasan=1, errores_bien=16, errores_mal=3))
        self.assertTrue(r["por_letra"]["L"]["cumple"])

    def test_peor_letra_bajo_70_rechaza(self):
        datos = sum((lote(l) for l in "LUFM"), []) + lote("N", correctas_ok=13, correctas_mal=7)
        r = ev.evaluar(datos)
        self.assertAlmostEqual(r["peor"], 0.65)
        self.assertFalse(r["aprobada"])

    def test_correccion_solo_entre_rechazados(self):
        x = ev.evaluar(lote("L", errores_pasan=4, errores_bien=8, errores_mal=8))["por_letra"]["L"]
        self.assertEqual((x["corrige_bien"].exitos, x["corrige_bien"].total), (8, 16))
        self.assertEqual(x["confusiones"][("medio", "pulgar")], 8)

    def test_letra_sin_datos_no_rompe(self):
        r = ev.evaluar(lote("L"))
        self.assertIsNone(r["por_letra"]["U"]["cumple"])
        self.assertFalse(r["completa"])
        self.assertFalse(r["aprobada"])
        self.assertIn("Incompleta", ev.informe(r, []))

    def test_pocos_datos(self):
        self.assertTrue(ev.evaluar(lote("L", correctas_ok=5))["por_letra"]["L"]["pocos_datos"])

    def test_intervalo_wilson(self):
        a, b = ev.Tasa(17, 20).intervalo()
        self.assertAlmostEqual(a, 0.640, places=2)
        self.assertAlmostEqual(b, 0.948, places=2)
        self.assertEqual(ev.Tasa(0, 0).texto(), "sin datos")

    def test_por_persona(self):
        r = ev.evaluar(lote("L", codigo="P01") + lote("L", correctas_ok=10, correctas_mal=10, codigo="P02"))
        self.assertEqual(r["por_persona"]["P02"].valor, 0.5)

    def test_descargas_repetidas_no_duplican(self):
        datos = lote("L")
        with tempfile.TemporaryDirectory() as d:
            rutas = []
            for i, parte in enumerate([datos[:10], datos]):  # la segunda descarga incluye la primera
                p = Path(d, f"{i}.json")
                p.write_text(json.dumps({"version": 1, "ejemplos": parte}), encoding="utf-8")
                rutas.append(str(p))
            Path(d, "malo.json").write_text("{", encoding="utf-8")
            ejemplos, avisos = ev.cargar(rutas + [str(Path(d, "malo.json"))])
        self.assertEqual(len(ejemplos), len(datos))
        self.assertEqual(len(avisos), 1)

    def test_ejemplo_invalido_se_omite(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d, "x.json")
            p.write_text(json.dumps({"version": 1, "ejemplos": [ej("Z", "correcta", True)]}), encoding="utf-8")
            ejemplos, avisos = ev.cargar([str(p)])
        self.assertEqual((len(ejemplos), len(avisos)), (0, 1))


if __name__ == "__main__":
    unittest.main()
