# Fase 0: comparación de alfabetos

**Estado:** completa como borrador. Falta que la revise una persona sorda o docente.

## Fuentes

| País | Documento | Página del alfabeto | SHA-256 (inicio) |
|---|---|---|---|
| Perú | [Lengua de Señas Peruana, guía y vocabulario básico](https://repositorio.minedu.gob.pe/handle/20.500.12799/5545), Ministerio de Educación, 2.ª edición, 2015 | 42, 69 y 70 | `97a2f65b4781` |
| Ecuador | [Glosario Básico de Lengua de Señas Ecuatoriana](https://www.vicepresidencia.gob.ec/wp-content/uploads/downloads/2013/04/Compilacion-Final-Interactivo.pdf), FENASEC, en el sitio de la Vicepresidencia | 22 (PDF 12) | `31799e91cd71` |
| Bolivia | [Curso de enseñanza de la LSB, módulo 1](https://www.minedu.gob.bo/files/publicaciones/veaye/dgee/CURSO-DE-ENSENANZA-DE-LA-LENGUA-DE-SENAS-BOLIVIANA-Modulo-1.pdf), Ministerio de Educación y Federación Boliviana de Sordos, 2010 | 42 | `57f8d884661a` |
| Colombia | [Diccionario básico de la LSC](https://www.colombiaaprende.edu.co/sites/default/files/files_public/2022-04/Diccionario-lengua-de-senas.pdf), INSOR e Instituto Caro y Cuervo, 2006 | 573 (PDF 625) | `3229f40b115c` |

Los documentos de Perú y Bolivia tienen derechos reservados. No se copia ninguna imagen: los dibujos de la página serán propios.

## Resultado

Se comparan las 27 letras del español. La tabla completa está en [comparacion_alfabetos.csv](../lecciones/comparacion_alfabetos.csv).

| Par | Iguales | Variantes | Distintas | Dudosas |
|---|---:|---:|---:|---:|
| **Perú y Bolivia** | **21** | 3 | 1 | 2 |
| **Perú y Ecuador** | **17** | 7 | 2 | 1 |
| **Perú y Colombia** | **17** | 3 | 6 | 1 |
| Ecuador y Bolivia | 22 | 4 | 1 | 0 |
| Bolivia y Colombia | 16 | 2 | 7 | 2 |
| Ecuador y Colombia | 14 | 4 | 6 | 3 |

**Una variante** usa casi la misma mano, pero cambia el pulgar, la orientación o el movimiento.

- **Iguales en los cuatro países (12):** B, C, E, I, J, K, L, O, V, W, X, Y.
- **Perú y Bolivia** solo difieren claramente en la U.
- **Perú y Ecuador** difieren en la T y la U. Las siete variantes son A, D, F, G, M, N y Ñ.
- **Perú y Colombia** difieren en F, G, Q, S, T y Z, pero comparten la U y la P.
- **CH, LL y RR:** en el Perú, la CH es C seguida de H; LL y RR repiten la letra con un movimiento corto al costado. La CH cambia en Ecuador, y Colombia no las muestra.

**La misma mano puede ser otra letra:**

| Mano | Perú | En otro país |
|---|---|---|
| El índice dibuja en el aire | Z | S en Colombia, con otro trazo |
| Índice doblado y tres dedos arriba | F | Muy parecida a la T de Ecuador |

## Qué significa para el proyecto

1. **Un solo motor sirve para los cuatro países**, con una tabla de letras para cada uno.
2. **Bolivia es el siguiente país más fácil**, luego Ecuador y al final Colombia.
3. **P y Q se parecen mucho en el Perú.** Ambas apuntan hacia abajo, así que hará falta probarlas con cuidado.

## Las 5 letras de la primera prueba

| Letra | Por qué |
|---|---|
| **L** | Fácil: todos los dedos se ven. Si falla, el problema es del sistema |
| **U** | Propia del Perú y Colombia. Comprueba que distingue el meñique |
| **F** | Obliga a corregir la posición del índice y el pulgar |
| **M** | Difícil: tres dedos tapan el pulgar |
| **N** | Difícil: se diferencia de la M por un solo dedo |

Se incluyen a propósito dos letras difíciles. Además se harán errores intencionales y letras parecidas, como A y S, para ver si las rechaza.

## Límites

- La comparación la hizo una sola lectura de dibujos y fotos. **No la ha revisado ninguna persona sorda.**
- Los dibujos esconden dedos y profundidad. Siguen dudosas la P y la T del Perú frente a otros países, y la P, R y T de Colombia.
- Las fuentes tienen más de diez años. El uso actual o regional puede ser distinto.
