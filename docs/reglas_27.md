# Reglas de las 27 letras

**Fecha:** 2026-12-20. **Base:** los ejemplos de una persona sorda (R01): 87 útiles, unos 3 por letra, tomados con el iPhone y la cámara frontal. Los excluidos están en `analisis/excluidos.json`.

## Cómo se hicieron

1. Para cada letra se midieron, cuadro por cuadro, la flexión de cada dedo, la posición del pulgar respecto de la palma, hacia dónde apuntan la mano, el índice y el medio, la separación y el cruce de índice y medio, y la distancia del pulgar a las puntas.
2. Cada regla usa solo los rasgos que distinguen esa letra, con un rango algo más amplio que el de R01 y un mensaje de corrección por cada lado del rango.
3. J, Ñ, S y Z tienen además **movimiento**: la forma debe ser correcta en la mitad de los cuadros de la última ventana de 1,5 segundos, y un punto de la mano debe recorrer una distancia mínima, medida en tamaños de mano:

| Letra | Punto | Mínimo | R01 |
|---|---|---|---|
| J | punta del meñique | 1,2 | 3,4–3,8 |
| Z | punta del índice | 1,2 | 3,7–7,4 |
| S | nudillo del medio | 1,0 | 2,1–2,6 |
| Ñ | nudillo del medio | 0,35 | 0,4–0,8 |

Las letras quietas de R01 se movieron como máximo 0,27 en 1 segundo.

## Resultado con los ejemplos de R01

- **Cada regla aprueba todos los cuadros de su propia letra** (las 27).
- Solo confunde letras que tienen la misma forma y se diferencian por el movimiento: la regla de I acepta cuadros de J (24 %), la de N los de Ñ (100 %) y la de X algunos de Z (5 %). Al revés no pasa: pedida la J, una I quieta no se aprueba; lo mismo con Ñ/N, S/E y Z/X/D.
- Pasan 150 pruebas automáticas.

## Límites: por qué esto todavía no es una validación

- **Los rangos se ajustaron con los mismos ejemplos con los que se probaron.** El 100 % es optimista: con otras personas bajará. Las medidas honestas saldrán de la fase 1, con personas nuevas.
- **Una sola persona, una cámara, una mano (derecha).** Manos más grandes o pequeñas, la mano izquierda u otra luz pueden cambiar las medidas.
- **El ángulo de la cámara importa.** R01 hizo P y X de costado y de frente; las reglas aceptan las dos, pero letras como K, O, P y Q dependen de cómo se gire la mano.
- Márgenes estrechos (menos de 10° o 0,08 de distancia): E (altura del pulgar), G y V (índice estirado) y P (medio, frente a la Q).
- 18 letras no tienen dibujo propio todavía: la página muestra solo la descripción.

## Siguiente paso

Extender la fase 1 a las 27 letras: ejemplos de al menos 5 personas que no participaron en el ajuste, con las mismas metas de `analisis/evaluar.py`.
