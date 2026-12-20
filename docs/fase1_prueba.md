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

## Antes de grabar a otras personas

1. Probarlo con tu propia mano y ajustar los límites.
2. Revisión de unos 30 minutos con una persona sorda o docente: letras, dibujos y textos.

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
