# Señario

Página gratuita para practicar el abecedario de la Lengua de Señas Peruana con la cámara. Está en prototipo: revisa las 27 letras, con reglas hechas a partir de los ejemplos de **una** persona sorda. Falta probarla con más personas (ver [reglas_27.md](docs/reglas_27.md)).

## Abrirla

```powershell
python -m http.server 8124 --bind 127.0.0.1 --directory C:\PORTAFOLIO\senas\web
```

Luego entra a http://localhost:8124. La cámara solo funciona en `localhost` o con https.

### Desde el celular

El celular debe estar en el mismo wifi. Ejecuta:

```powershell
cd C:\PORTAFOLIO\senas
.venv\Scripts\python herramientas\servidor_celular.py
```

Abre en el celular la dirección https que aparece. Desde el celular, «Enviar a la laptop» guarda los ejemplos en `data/referencias` o `data/ejemplos`. El certificado es propio de esta laptop, así que el navegador avisará que no es privado: es esperado. La clave se guarda en `.cert`, fuera del repositorio. Cierra el servidor con Ctrl+C al terminar.

## Cómo funciona

1. MediaPipe ubica 21 puntos de la mano, dentro del navegador.
2. [mano.js](web/js/mano.js) mide cuánto se dobla cada dedo y dónde está el pulgar.
3. [verificar.js](web/js/verificar.js) compara esas medidas con la letra pedida y elige qué corregir primero.
4. Las letras están en [peru.json](web/lecciones/peru.json), separadas del programa.

La página bloquea toda conexión externa. El video no se guarda ni se envía.

## Secciones

- **Practicar**: la cámara revisa una letra y sugiere cuáles repasar según tus errores.
- **Abecedario**: las 27 letras en grande.
- **Deletrear**: escribe un nombre y hazlo letra por letra. El nombre no se guarda.
- **Adivinar**: mira una seña y elige la letra. No usa la cámara.
- **Reto**: 10 letras de memoria, con 20 segundos para cada una.

## Herramientas internas

No están en el menú; se abren con su dirección.

- http://localhost:8124/?medir: muestra en Practicar el panel para guardar ejemplos de la prueba con personas (Fase 1).

- [ejemplos.html](web/ejemplos.html): guarda ejemplos de referencia de las 27 letras, sin calificarlos. Solo puntos de la mano, nunca video.
- [revision.html](web/revision.html): hoja para que una persona sorda o docente revise las 27 letras, las fotos y los textos.
- [evaluar.py](analisis/evaluar.py): calcula si la prueba con personas cumple las metas.

## Pruebas

- Reglas: abre http://localhost:8124/pruebas/. Usa manos simuladas: comprueba la lógica, **no** la precisión con personas.
- Cálculo de resultados: `.venv\Scripts\python -X utf8 -m unittest discover -s analisis`.

Más detalle: [diseño](docs/diseno.md), [alfabetos](docs/fase0_alfabetos.md) y [primera prueba](docs/fase1_prueba.md).

## Imágenes de las letras

Las imágenes de `web/dibujos/` se generaron con inteligencia artificial, se corrigieron comparándolas con las señas grabadas de una persona sorda y todavía le falta revisarlas. Las hojas originales van en `data/dibujos/ia/hojas/`, fuera del repositorio. Este programa les iguala el tono de piel y recorta las 27 letras (necesita numpy y Pillow):

```
python -X utf8 herramientas/igualar_piel.py
```

`herramientas/taller_dibujos.py` genera la versión anterior, a línea y con los puntos reales, en `data/dibujos/linea/`.
