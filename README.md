# Señario

**Practica el abecedario de la Lengua de Señas Peruana (LSP) con la cámara.** Haces la seña y la página te dice qué dedo corregir. Es gratuita, funciona en el navegador y tu video nunca sale de tu equipo.

**[Abrir Señario](https://imnotfab15.github.io/senario/)**

![Practicar: la letra U y el aviso «Cierra más el medio», con ese dedo marcado en rojo](docs/capturas/practicar.webp)

*La mano de la captura es una foto de prueba.*

> **Prototipo.** Las reglas se ajustaron con los ejemplos de **una** persona sorda. Todavía no se ha medido cuánto acierta con otras personas, y las fotos de las 27 letras están pendientes de su revisión.

## El problema

Un video o una lámina muestran la seña, pero no te dicen si la estás haciendo bien. Señario mira tu mano y da una corrección concreta, como «Cierra más el medio».

## Qué puedes hacer

| Sección | Para qué sirve |
|---|---|
| Practicar | Haz una letra y recibe correcciones. Sugiere cuáles repasar según tus errores |
| Abecedario | Mira las 27 letras en grande |
| Deletrear | Escribe tu nombre y hazlo letra por letra. El nombre no se guarda |
| Adivinar | Mira una seña y elige la letra, sin cámara |
| Reto | Haz 10 letras de memoria, con 20 segundos para cada una |

![Abecedario con las fotos de las letras](docs/capturas/abecedario.webp)

## Cómo funciona

1. [MediaPipe](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) ubica 21 puntos de la mano, dentro del navegador.
2. [mano.js](web/js/mano.js) mide cuánto se dobla cada dedo y dónde está el pulgar.
3. [verificar.js](web/js/verificar.js) compara esas medidas con las reglas de la letra y elige qué corregir primero. J, Ñ, S y Z también revisan el movimiento.

Está hecho con HTML, CSS y JavaScript, sin frameworks ni servidor propio.

## Decisiones

- **Reglas en vez de una red entrenada.** Con los ejemplos de una sola persona no alcanza para entrenar un modelo confiable. Las reglas, además, permiten decir *qué* corregir.
- **Privacidad.** El video se analiza en el equipo, y la página bloquea las conexiones a otros sitios. El avance se guarda solo en tu navegador.
- **Revisión con una persona sorda.** Indicó, por ejemplo, que la S lleva movimiento, aunque la guía oficial la dibuja quieta, y que M, N y Ñ se hacen con la mano hacia abajo.
- **Medir antes de prometer.** Las metas de la prueba con personas nuevas se fijaron [antes de hacerla](docs/fase1_prueba.md).

## Qué falta

- Que la persona sorda revise las 27 fotos.
- Probarlo con al menos 5 personas que no participaron en el ajuste.
- Pasar del abecedario a palabras y frases, y después a otros países.

Más detalle: [diseño](docs/diseno.md), [reglas y límites](docs/reglas_27.md) y [comparación de alfabetos](docs/fase0_alfabetos.md).

## Créditos y uso de IA

Proyecto de **Fabiana Pineda**, estudiante de Ingeniería de Sistemas: decisiones de producto y de diseño, coordinación de la revisión con la persona sorda y pruebas en laptop e iPhone.

- El código y la documentación se hicieron con ayuda de Claude Code.
- Las fotos de las manos se generaron con IA y se corrigieron comparándolas con las señas de la persona sorda.
- La persona sorda que colaboró aparece de forma anónima y dio su permiso. Sus ejemplos no están en este repositorio.

Terceros: MediaPipe (Apache-2.0) y Familjen Grotesk y Poppins (SIL OFL 1.1). Sus licencias están en `web/vendor/`.

## Ejecutarlo en tu equipo

Necesitas Python. Desde la carpeta del proyecto:

```
python -m http.server 8124 --bind 127.0.0.1 --directory web
```

Luego abre http://localhost:8124. La cámara solo funciona en `localhost` o con https. Para probarlo en un celular del mismo wifi, usa `python herramientas/servidor_celular.py`, que crea un certificado propio (necesita OpenSSL).

**Pruebas:** abre http://localhost:8124/pruebas/ para las reglas. Usan manos simuladas: comprueban la lógica, no la precisión con personas. El cálculo de resultados se prueba con `python -m unittest discover -s analisis`.

**Herramientas internas**, que no se publican en el sitio: [ejemplos.html](web/ejemplos.html) guarda puntos de la mano (nunca video) y [revision.html](web/revision.html) es la hoja de revisión.
