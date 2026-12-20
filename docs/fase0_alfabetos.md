# Fase 0: comparación de alfabetos

**Estado:** tres de cuatro países. Falta el Perú: el repositorio del Minedu pide una verificación humana para descargar la guía.

## Fuentes

| País | Documento | Página del alfabeto | SHA-256 (inicio) |
|---|---|---|---|
| Ecuador | [Glosario Básico de Lengua de Señas Ecuatoriana](https://www.vicepresidencia.gob.ec/wp-content/uploads/downloads/2013/04/Compilacion-Final-Interactivo.pdf), FENASEC, en el sitio de la Vicepresidencia | 22 (PDF 12) | `31799e91cd71` |
| Bolivia | [Curso de enseñanza de la LSB, módulo 1](https://www.minedu.gob.bo/files/publicaciones/veaye/dgee/CURSO-DE-ENSENANZA-DE-LA-LENGUA-DE-SENAS-BOLIVIANA-Modulo-1.pdf), Ministerio de Educación y Federación Boliviana de Sordos, 2010 | 42 | `57f8d884661a` |
| Colombia | [Diccionario básico de la LSC](https://www.colombiaaprende.edu.co/sites/default/files/files_public/2022-04/Diccionario-lengua-de-senas.pdf), INSOR e Instituto Caro y Cuervo, 2006 | 573 (PDF 625) | `3229f40b115c` |
| Perú | [Guía del Minedu](https://repositorio.minedu.gob.pe/handle/20.500.12799/5545) | Pendiente | – |

El documento boliviano tiene derechos reservados. No se copia ninguna imagen: los dibujos de la página serán propios.

## Resultado

Se comparan las 27 letras del español. La tabla completa está en [comparacion_alfabetos.csv](../lecciones/comparacion_alfabetos.csv).

| Par | Iguales | Variantes | Distintas | Dudosas |
|---|---:|---:|---:|---:|
| Ecuador y Bolivia | 22 | 4 | 1 | 0 |
| Bolivia y Colombia | 16 | 2 | 7 | 2 |
| Ecuador y Colombia | 14 | 4 | 6 | 3 |

- **Iguales en los tres (13):** B, C, D, E, I, J, K, L, O, V, W, X, Y.
- **Ecuador y Bolivia** solo difieren claramente en la T. Cambian detalles en A, M, N y Ñ.
- **Colombia** difiere de Ecuador en F, G, Q, S, U y Z, y de Bolivia también en la T.
- Ecuador y Bolivia incluyen además CH, LL y RR. La CH es distinta en cada uno. Colombia no las muestra.

**Una variante** usa casi la misma mano, pero cambia el pulgar, la orientación o el movimiento.

## Qué significa para el proyecto

1. **Un solo motor sirve para los tres países**, pero cada uno necesita su propia tabla de letras. La misma mano puede significar otra cosa: el índice que dibuja en el aire es la Z en Ecuador y Bolivia, y la S en Colombia.
2. **Añadir Ecuador y Bolivia juntos cuesta poco.** Colombia exige más trabajo.
3. **Algunas letras que solemos creer fijas tienen movimiento** en Colombia: G, H y S.

## Límites

- La comparación la hizo una sola lectura de dibujos y fotos. **No la ha revisado ninguna persona sorda.**
- Los dibujos esconden dedos y profundidad. Las letras dudosas son P, R y T de Colombia.
- Las fuentes tienen más de diez años. El uso actual o regional puede ser distinto.

## Pendiente

Agregar el Perú y confirmar las letras dudosas con una persona de cada país.
