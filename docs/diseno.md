# Plataforma para aprender lengua de señas con la cámara

- **Nombre:** pendiente
- **Versión:** 0.19, borrador del 22 de diciembre de 2026
- **Estado:** fase 0 completa, por validar. Prototipo de la [fase 1](fase1_prueba.md) construido, sin probar con personas.

## 1. Qué es

Una página web gratuita para aprender lengua de señas en la computadora o el celular. La persona ve una seña, la imita frente a la cámara y la página le dice si está bien y qué corregir. Avanza del abecedario a palabras, frases cortas y un test por nivel.

**Pregunta del proyecto:** ¿puede una cámara común corregir una seña de forma útil y confiable, sin enviar el video a ningún servidor?

**Para quién:** personas oyentes que quieren comunicarse con personas sordas, como familiares, compañeros y personal de atención. También puede servir a quienes perdieron la audición y están aprendiendo.

## 2. Principios

1. **Gratis y abierta.** Sin pagos, anuncios ni cuentas. Código y lecciones reutilizables.
2. **El video no sale del dispositivo.** El progreso se guarda en el navegador.
3. **Corrige, no solo califica.** "Estira el índice" en vez de "incorrecto".
4. **Cada país con su lengua.** Nunca se muestra una seña peruana como si fuera de otro país.
5. **Ante la duda, no aprueba ni inventa.** Dice "no lo veo bien" y explica cómo ubicarse.

## 3. Países

Perú y los tres países con vocabulario más parecido al peruano:

| País | Lengua | Parecido con la peruana | Material oficial encontrado |
|---|---|---:|---|
| Perú | LSP | – | [Guía del Minedu](https://repositorio.minedu.gob.pe/handle/20.500.12799/5545?show=full): alfabeto y 24 capítulos |
| Ecuador | LSEC | 54 % | [Glosario básico de FENASEC](https://www.vicepresidencia.gob.ec/wp-content/uploads/downloads/2013/04/Compilacion-Final-Interactivo.pdf) |
| Bolivia | LSB | 53 % | [Curso del Ministerio de Educación](https://www.minedu.gob.bo/files/publicaciones/veaye/dgee/CURSO-DE-ENSENANZA-DE-LA-LENGUA-DE-SENAS-BOLIVIANA-Modulo-1.pdf), con unidad de alfabeto |
| Colombia | LSC | 47 % | [Diccionario de INSOR y Caro y Cuervo](https://www.colombiaaprende.edu.co/sites/default/files/files_public/2022-04/Diccionario-lengua-de-senas.pdf) |

Los porcentajes son de Brenda Clark (2017), citados en [Wikipedia](https://en.wikipedia.org/wiki/Peruvian_Sign_Language). No hemos leído el artículo original.

**Qué significa 54 %:** casi la mitad del vocabulario es distinto. No basta con traducir lecciones; cada país necesita las suyas y alguien que las valide.

**Cómo se reparte el trabajo:**

| Contenido | Perú | Ecuador, Bolivia y Colombia |
|---|---|---|
| Nivel 1, abecedario | Primero | Después del peruano. Las letras iguales se reutilizan |
| Nivel 2, palabras | 15 señas | Cuando haya material y validación de cada país |
| Nivel 3, frases | 5 a 8 frases | Fuera de la primera versión |

No encontramos ninguna comparación letra por letra publicada, así que la hicimos: ver [fase 0](fase0_alfabetos.md). El Perú comparte 21 de 27 letras con Bolivia, y 17 con Ecuador y con Colombia. Por eso el orden será Bolivia, Ecuador y Colombia.

## 4. Niveles

Cada lección tiene tres momentos: **mirar**, **imitar** con correcciones y **recordar** sin ver el modelo.

| Nivel | Contenido | Test |
|---|---|---|
| 1A | Letras sin movimiento | Hacer 10 letras al azar |
| 1B | Letras con movimiento | Deletrear nombres que no salieron en las lecciones |
| 2 | Palabras cotidianas | Hacer la seña a partir de la palabra, y reconocerla en un video |
| 3 | Frases cortas | Completar una conversación simulada |

La página debe aclarar que **el abecedario no es la lengua**: sirve sobre todo para nombres y palabras sin seña. Las señas usan también el rostro y el cuerpo, y la gramática no es la del español.

## 5. Cómo funciona

1. **Ubicar la mano.** [MediaPipe](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/web_js) encuentra 21 puntos de la mano dentro del navegador.
2. **Comparar.** Se calculan la flexión de cada dedo, las separaciones y la orientación. Así importan menos el tamaño de la mano y la distancia. La mano izquierda se refleja.
3. **Decidir.** Como la página sabe qué seña pidió, solo *verifica* esa seña. Es más fácil que traducir cualquier cosa.
4. **Corregir.** Se muestra una sola corrección, la más importante, y se resalta el dedo en pantalla.

| Parte | Método inicial | Si no alcanza |
|---|---|---|
| Letras sin movimiento | Rangos por dedo, calculados con ejemplos | Clasificador pequeño |
| Letras con movimiento y palabras | Comparar la trayectoria con varios ejemplos | Modelo pequeño de secuencias |
| Frases | Verificar las señas en orden | Queda como demostración |

**Tecnología:** HTML, CSS y JavaScript, sin compilación; Python para analizar y evaluar. La web se puede instalar en el celular como una aplicación. MediaPipe se aloja junto a la página. Todo cabe en una laptop de 8 GB.

**Lecciones separadas del programa:** cada país es una carpeta con sus señas, textos y referencias. Añadir un país no obliga a cambiar el código.

## 6. Datos

| Fuente | Uso | Condición |
|---|---|---|
| [Alfabeto peruano estático](https://github.com/Expo99/Static-Hand-Gestures-of-the-Peruvian-Sign-Language-Alphabet): 24 letras, 150 imágenes por letra | Arranque | CC BY-SA 4.0: citar y compartir igual. No indica cuántas personas aparecen |
| Ejemplos propios: los 21 puntos de la mano, sin video | Referencias y evaluación | Solo mayores de edad, con consentimiento |
| Materiales oficiales | Saber cómo es cada seña | No se copian sus imágenes sin permiso. Haremos dibujos propios |

De cada participante se guardan **los puntos de la mano, no el video**, con un código en vez del nombre. Puede pedir que se borren.

## 7. Cómo sabremos si funciona

Metas fijadas antes de tener datos. Toda medición se hace con **personas que el sistema no vio**.

| Qué se mide | Meta |
|---|---|
| Señas correctas que aprueba | ≥ 85 % |
| Señas incorrectas que aprueba por error | ≤ 5 % |
| Correcciones que señalan el dedo o movimiento equivocado de verdad | ≥ 80 % |
| Peor letra | Aprueba ≥ 70 % de las correctas |
| Velocidad en un celular de gama media | ≥ 15 imágenes por segundo |

- Aprobar algo incorrecto es el error más grave, porque enseña mal. Por eso su límite es más estricto.
- Para medir correcciones, los participantes harán errores a propósito, como doblar un dedo que debe ir estirado.
- Los resultados se revisan también por tono de piel, mano usada, luz y tipo de cámara.
- Una letra que no llegue a la meta se enseña sin calificación automática, y la página lo dice.
- Con grupos pequeños se publican conteos e intervalos, no solo porcentajes.

**¿Se aprende?** Al menos 8 personas que empiezan de cero hacen un test antes, al terminar y una semana después.

## 8. Validación con personas sordas

La propuesta es hacerla en **dos momentos**, no solo al final:

| Momento | Qué revisa | Tiempo |
|---|---|---|
| **Antes de guardar ejemplos** | Que las letras y los dibujos estén bien | Unos 30 minutos, puede ser por videollamada |
| **Antes de publicar** | Señas, frases, correcciones y textos | 1 a 2 horas |

Si un error aparece solo al final, habría que repetir dibujos, ejemplos y mediciones. Quien valide recibe crédito, si lo desea, y de ser posible un pago.

Para los otros países se buscará a una persona o asociación de cada uno. **Mientras un país no esté validado, se muestra como "en preparación" y no se publica como lección.**

## 9. Fases

| Fase | Resultado | Se continúa si |
|---|---|---|
| **0. Comparación** | Tabla de los cuatro alfabetos, con fuente por letra | Hay fuente oficial para cada país |
| **1. Prueba rápida** | 5 letras peruanas, 5 personas | Cumple las metas de error y de corrección en 4 de 5 letras |
| **2. Abecedario peruano** | Nivel 1 completo, con test. Al menos 12 personas para ajustar y 5 nuevas para la prueba final | Cumple la sección 7 |
| **3. Tres países más** | Nivel 1 de Ecuador, Bolivia y Colombia | Cada país tiene validación |
| **4. Palabras** | 15 señas peruanas | Distingue las parecidas |
| **5. Frases** | 5 a 8 frases peruanas | Validación de una persona sorda o docente |
| **6. Portafolio** | README, caso de estudio y video de 2 minutos | – |

**Con las fases 0 a 2 ya hay un proyecto completo para mostrar.** Las demás lo amplían. Las 5 letras de la fase 1 son L, U, F, M y N; las dos últimas son difíciles a propósito.

## 10. Riesgos

| Riesgo | Respuesta |
|---|---|
| Enseñar una seña equivocada | Fuente oficial por seña y validación en dos momentos |
| Dedos ocultos: la cámara no ve bien la profundidad | Probarlo en la fase 1. Pedir otro ángulo o no calificar esa letra |
| Cuatro países multiplican el trabajo | Solo el abecedario en la primera versión, y país por país |
| No conseguir validadores de otros países | Se publica solo lo validado |
| Confundirla con un traductor o un certificado | Aclararlo en la página |
| Ya existen plataformas parecidas | Mencionarlas. Lo propio: gratis, abierta, privada, para varios países y con resultados medidos en público |

**Fuera del alcance:** traducir conversaciones, certificar, reemplazar a docentes sordos, cuentas de usuario y guardar datos de menores de edad.

## 11. Plataformas de referencia

INCLUEDU (Perú), ELdeS (Uruguay), Hand Talk (Brasil), Comuseñas (Argentina), Daktilos (México), SignTown (Hong Kong y Japón) y Lingvano (Austria). No las hemos probado a fondo.

## 12. Decisiones pendientes

1. Nombre del proyecto.
2. Aceptar la validación en dos momentos.
3. Aceptar que Ecuador, Bolivia y Colombia empiecen solo con el abecedario.

## 13. Cambios

| Fecha | Cambio |
|---|---|
| 2026-12-19 | 0.1: primer borrador |
| 2026-12-19 | 0.2: fuentes oficiales de Ecuador, Bolivia y Colombia, y comparación de sus alfabetos |
| 2026-12-19 | 0.3: alfabeto peruano, orden de los países y letras de la primera prueba |
| 2026-12-19 | 0.4: prototipo de 5 letras; M y N sin calificación automática del pulgar |
| 2026-12-20 | 0.5: hoja de revisión y cálculo de resultados con metas fijadas; «grabar» cambia a «guardar ejemplos» |
| 2026-12-20 | 0.6: página para guardar ejemplos de las 27 letras, hoja de revisión completa y envío desde el celular |
| 2026-12-20 | 0.7: primera revisión de una persona sorda (R01): la S tiene movimiento |
| 2026-12-20 | 0.8: M, N y Ñ con la mano hacia abajo, confirmado por R01; reglas nuevas de M y N |
| 2026-12-20 | 0.9: reglas de las 27 letras a partir de R01, con rasgos y movimiento; la práctica ya tiene el abecedario completo |
| 2026-12-20 | 0.10: dibujos de las 27 letras generados desde los puntos de R01; prompt para ilustrarlos con IA |
| 2026-12-20 | 0.11: dibujos 3D propios de las 27 letras, generados desde los puntos de R01 (la IA de imágenes no respetó los dedos) |
| 2026-12-20 | 0.12: dibujos a línea propios (la lámina del Minedu no se puede usar: todos los derechos reservados) |
| 2026-12-20 | 0.13: fotos generadas con IA para las 27 letras, con la piel igualada, con la S corregida; pendiente la revisión de R01 |
| 2026-12-20 | 0.14: rediseño como tablero (gris azulado, blanco y negro), avance local por letra y por día, menú inferior en celular |
| 2026-12-20 | 0.15: secciones Abecedario, Deletrear, Adivinar y Reto, y Repaso en Practicar; las herramientas internas salen del menú |
| 2026-12-20 | 0.16: tipografía Poppins (licencia OFL) guardada en web/vendor/poppins, sin conexión a Google |
| 2026-12-22 | 0.17: nombre Señario, ícono Visor (herramientas/iconos.py) y paleta amarillo #ffc83d y azul noche #14213d; amarillo solo como fondo, nunca como texto |
| 2026-12-22 | 0.18: flechas de J, Ñ, S y Z en azul noche (igualar_piel.py las cambia al generar las fotos) |
| 2026-12-22 | 0.19: rediseño «Escenario»: el marco mide siempre la ventana y las cinco secciones comparten escenario, ficha y franja; colores cobalto #0a47c9 y amarillo #ffd84a; letra Familjen Grotesk (OFL, en web/vendor/familjen); cifras, repaso y semana pasan al panel «Tu avance» (js/marco.js); ejemplos.html y revision.html conservan el aspecto anterior con interno.css |
