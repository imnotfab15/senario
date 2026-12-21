# Fase 1: prueba de 5 letras

**Estado:** prototipo construido. Falta probarlo con manos reales.

## Qué se comprobó

| Comprobación | Resultado |
|---|---|
| Reglas con manos simuladas | 88 de 88 pasan |
| Dibujos de la guía, coloreados, con el detector real | Aprueba L, U y F. Rechaza las letras equivocadas que se probaron, con la corrección esperada |
| Velocidad en la laptop | 20 imágenes por segundo, el máximo de la cámara simulada |
| Conexiones externas | Bloqueadas |

Esto demuestra que el programa funciona, **no que acierte con personas**. El límite de dedo estirado (100°) se ajustó mirando esos mismos dibujos, así que no son una medición independiente.

## Primer hallazgo: M y N

En estos dibujos, el detector ubicó mal el pulgar tapado: varias M habrían pasado como N, y a veces no vio la mano. Por eso, en M y N la página solo revisa los dedos, avisa que no puede ver el pulgar y no marca la letra como lograda.

**Consecuencia:** tampoco distingue con seguridad otras letras de puño, como A o S. Los ejemplos guardados sí registran lo que decidirían las reglas completas, para medirlo con manos reales.

## Antes de guardar ejemplos de otras personas

**Guardar un ejemplo no es grabar video.** La página toma durante 1 segundo los 21 puntos de la mano que calcula MediaPipe: unas 20 listas de números. La imagen de la cámara nunca se guarda.

1. ~~Probarlo con tu propia mano.~~ Hecho el 2026-12-20: detectó la mano en las 5 letras y rechazó los errores a propósito.
2. Para guardar ejemplos, abre la práctica con http://localhost:8124/?medir. Sin eso, el panel no aparece.
3. Revisión de unos 30 minutos con una persona sorda o docente, con la [hoja de revisión](http://localhost:8124/revision.html) ([código](../web/revision.html)).

### La hoja de revisión

Muestra cada letra con su dibujo, su descripción y **todos** los mensajes de corrección que puede dar. Toma los textos de los mismos archivos que la práctica, así que siempre coinciden. Se imprime o se guarda como PDF con el botón del final.

- Envíala antes de la reunión, para que la persona pueda leerla con calma.
- Si la persona es sorda, el español escrito puede ser su segunda lengua: acuerda antes si prefiere comentar por escrito, en señas con intérprete o mostrando las señas en video.
- Anota sus cambios en la hoja y pásamelos; yo actualizo letras, dibujos y textos.

## Cómo hacer la prueba

Cinco personas, mayores de edad y con consentimiento. Unos 15 minutos cada una.

1. Explica que se guardan 21 puntos de la mano, no el video, y que puede pedir que se borren.
2. Asigna un código: P01, P02, etc. No anotes nombres en el archivo.
3. Por cada letra, guarda **4 ejemplos correctos** y **4 con un error a propósito**, indicando qué dedo está mal.
4. Alguien que conozca la letra confirma, sin mirar el veredicto de la página, que cada ejemplo es lo que dice ser. Si no, usa «Borrar el último».
5. Descarga el archivo antes de cerrar y guárdalo en `data/ejemplos`.

Son 40 ejemplos por persona y 200 en total. Con tan pocos se publican conteos e intervalos.

## Se continúa si

En al menos 4 de las 5 letras: aprueba 85 % o más de las correctas, aprueba 5 % o menos de las incorrectas y señala el dedo equivocado en 80 % o más. Si M y N fallan las dos, no se cumple: habrá que cambiar el método o enseñarlas sin calificación.

## Cómo calcular los resultados

Guarda los archivos descargados en `data/ejemplos` y ejecuta:

```powershell
cd C:\PORTAFOLIO\senas
.venv\Scripts\python -X utf8 analisis\evaluar.py --salida docs\resultados_fase1.md
```

El programa une los archivos y quita los ejemplos repetidos (cada descarga incluye los anteriores). Calcula, por letra, las tres tasas con su intervalo del 95 % y dice si se cumple la meta. También muestra los resultados por persona y qué dedo corrigió cuando se equivocó.

**Las metas quedaron fijadas en el código el 2026-12-20, antes de tener datos.** Si se cambian después de ver los resultados, la prueba deja de valer.

Detalles del cálculo:

- *Corrige el dedo correcto* se mide solo entre los errores que rechazó. Los que aprobó ya cuentan como falla en la segunda columna.
- En M y N se mide la regla completa, con el pulgar, aunque la página no lo muestre. Así sabremos si se puede volver a activar.
- Los archivos tienen los puntos de cada cuadro, así que se puede recalcular si cambian los límites. Pero entonces la medición deja de ser independiente: hace falta un grupo nuevo de personas.

Pruebas del programa: `.venv\Scripts\python -X utf8 -m unittest discover -s analisis`.
