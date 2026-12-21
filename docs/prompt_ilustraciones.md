# Prompt para las ilustraciones del abecedario

Las referencias son los dibujos hechos con los puntos de la mano de la persona sorda (R01). Están en `data/dibujos/` (fuera del repositorio). La IA solo debe darles estilo: **la posición de los dedos no se toca**.

## Antes de empezar

- **Pregúntale a la persona sorda si está de acuerdo** con que los dibujos hechos desde su mano se suban a ChatGPT. No muestran su cara ni su mano real, pero vienen de sus datos.
- **Una letra por imagen.** Pedir varias manos en una sola imagen aumenta los errores de dedos.
- **Todo en el mismo chat**, para que el estilo sea igual en las 27.

## Mensaje 1: el estilo

Adjunta `data/dibujos/L.png` (la L es fácil y sirve para fijar el estilo) y escribe:

> Vas a ilustrar las 27 letras del abecedario de la Lengua de Señas Peruana para una página educativa gratuita. Te enviaré, una por una, una imagen de referencia hecha con los puntos reales de la mano de una persona sorda.
>
> Reglas que no puedes romper:
> 1. Copia **exactamente** la posición de cada dedo de la referencia: qué dedos están estirados, cuáles doblados y dónde está el pulgar. Si dudas, sigue la referencia, no lo que creas que es la seña.
> 2. Una sola mano derecha, con **exactamente 5 dedos**, vista desde el mismo ángulo que la referencia, con un trozo de muñeca y el puño de una manga.
> 3. Sin texto, sin letras, sin números, sin marcas de agua ni fondo decorado.
>
> Estilo: ilustración vectorial plana pero con volumen suave, de calidad editorial, no un ícono ni un dibujo simple. Contornos limpios de grosor medio en color #1f1a33. Piel en un tono cálido medio, neutro. Uñas visibles, pliegues suaves en los nudillos y sombras ligeras que ayuden a entender qué dedo está delante. Manga en morado #6c4fd8. Fondo blanco liso. Imagen cuadrada, mano centrada, ocupando el 80 %.
>
> Primero haz la letra L para fijar el estilo: índice arriba y pulgar hacia el costado; medio, anular y meñique cerrados.

Cuando la L te guste, pide: «Usa exactamente este estilo para todas las siguientes».

## Mensaje 2 en adelante: una letra por mensaje

Si una imagen sale mal, **no la arregles con otra petición larga**: pide «Repite la letra X; el [dedo] debe estar [estirado/doblado], como en la referencia».

### A

Adjunta `data/dibujos/A.png` y escribe:

> Letra A de la Lengua de Señas Peruana. Puño cerrado con el pulgar estirado hacia arriba, pegado al costado del índice. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** 4 dedos cerrados en puño; pulgar estirado hacia arriba, pegado al costado del índice (no delante).

### B

Adjunta `data/dibujos/B.png` y escribe:

> Letra B de la Lengua de Señas Peruana. Cuatro dedos estirados y juntos hacia arriba. El pulgar, doblado sobre la palma. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** 4 dedos estirados y juntos hacia arriba; pulgar doblado sobre la palma.

### C

Adjunta `data/dibujos/C.png` y escribe:

> Letra C de la Lengua de Señas Peruana. Dedos y pulgar curvos, formando una C. La mano se ve de costado. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** 4 dedos curvos y juntos; pulgar curvo enfrente, separado: forman una C abierta, de costado.

### D

Adjunta `data/dibujos/D.png` y escribe:

> Letra D de la Lengua de Señas Peruana. Índice arriba. Medio, anular y meñique doblados, tocando la punta del pulgar. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice estirado hacia arriba; medio, anular y meñique doblados con sus puntas tocando la punta del pulgar.

### E

Adjunta `data/dibujos/E.png` y escribe:

> Letra E de la Lengua de Señas Peruana. Los cuatro dedos doblados, con las puntas sobre el pulgar, que queda debajo. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** 4 dedos doblados con las puntas hacia abajo; pulgar doblado debajo de las puntas.

### F

Adjunta `data/dibujos/F.png` y escribe:

> Letra F de la Lengua de Señas Peruana. Medio, anular y meñique arriba. El índice se dobla hacia el pulgar. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Medio, anular y meñique estirados hacia arriba; índice doblado tocando la punta del pulgar (círculo).

### G

Adjunta `data/dibujos/G.png` y escribe:

> Letra G de la Lengua de Señas Peruana. Índice y pulgar estirados en horizontal, paralelos y separados. Los otros dedos, cerrados. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice estirado en horizontal, hacia el costado; pulgar estirado paralelo, separado; los otros 3 cerrados.

### H

Adjunta `data/dibujos/H.png` y escribe:

> Letra H de la Lengua de Señas Peruana. Índice y medio estirados y juntos en horizontal. El pulgar, debajo. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice y medio estirados, juntos y en horizontal; anular y meñique cerrados; pulgar debajo.

### I

Adjunta `data/dibujos/I.png` y escribe:

> Letra I de la Lengua de Señas Peruana. Meñique arriba. Los otros dedos, cerrados con el pulgar encima. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Meñique estirado hacia arriba; los otros 3 cerrados; pulgar cruzado por encima de ellos.

### J

Adjunta `data/dibujos/J.png` y escribe:

> Letra J de la Lengua de Señas Peruana. Empieza como la I, con la palma al frente. El meñique dibuja una J en el aire: baja y se curva hacia un lado, mientras la mano gira hasta mostrar el dorso. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Meñique estirado; los otros 3 cerrados; flecha que baja y se curva hacia un lado (la J).
- **Movimiento:** dibuja una flecha morada (#6c4fd8) que muestre el recorrido, igual que en la referencia.

### K

Adjunta `data/dibujos/K.png` y escribe:

> Letra K de la Lengua de Señas Peruana. Índice y medio arriba y separados. El pulgar se apoya entre los dos. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice estirado hacia arriba; medio estirado hacia adelante; pulgar entre los dos; anular y meñique cerrados.

### L

Adjunta `data/dibujos/L.png` y escribe:

> Letra L de la Lengua de Señas Peruana. Índice arriba y pulgar hacia el costado. Los otros tres dedos, cerrados. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice estirado hacia arriba; pulgar estirado hacia el costado; los otros 3 cerrados.

### M

Adjunta `data/dibujos/M.png` y escribe:

> Letra M de la Lengua de Señas Peruana. Mano hacia abajo. Índice, medio y anular doblados sobre el pulgar. Meñique cerrado. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Mano hacia abajo; índice, medio y anular doblados sobre el pulgar (que no se ve); meñique cerrado.

### N

Adjunta `data/dibujos/N.png` y escribe:

> Letra N de la Lengua de Señas Peruana. Mano hacia abajo. Índice y medio doblados sobre el pulgar. Anular y meñique cerrados. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Mano hacia abajo; índice y medio doblados sobre el pulgar; anular y meñique cerrados.

### Ñ

Adjunta `data/dibujos/enie.png` y escribe:

> Letra Ñ de la Lengua de Señas Peruana. La forma de la N, con la mano hacia abajo, moviéndola de un lado a otro. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Igual que la N, mano hacia abajo; flecha doble de lado a lado.
- **Movimiento:** dibuja una flecha morada (#6c4fd8) que muestre el recorrido, igual que en la referencia.

### O

Adjunta `data/dibujos/O.png` y escribe:

> Letra O de la Lengua de Señas Peruana. Dedos y pulgar curvos, con las puntas juntas, formando un círculo. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Los 4 dedos curvos y el pulgar se juntan por las puntas: forman un círculo.

### P

Adjunta `data/dibujos/P.png` y escribe:

> Letra P de la Lengua de Señas Peruana. La mano forma una P hacia abajo: el medio estirado hacia abajo es el palo, y el índice doblado, con la punta apoyada en el medio, forma la curva. El pulgar queda aparte, sobre los dedos cerrados. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Medio estirado hacia abajo (el palo de la P); índice doblado, con la punta en el medio, forma la curva; pulgar aparte; anular y meñique cerrados.

### Q

Adjunta `data/dibujos/Q.png` y escribe:

> Letra Q de la Lengua de Señas Peruana. Mano hacia abajo. Índice curvo y pulgar separado, como una pinza abierta. Los otros dedos, cerrados. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Mano hacia abajo; índice curvo y pulgar separados, como una pinza abierta; los otros 3 cerrados.

### R

Adjunta `data/dibujos/R.png` y escribe:

> Letra R de la Lengua de Señas Peruana. Índice y medio arriba, cruzados. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice y medio estirados hacia arriba y cruzados (el medio por encima); anular y meñique cerrados.

### S

Adjunta `data/dibujos/S.png` y escribe:

> Letra S de la Lengua de Señas Peruana. Puño cerrado con el pulgar cruzado por delante de los dedos. La mano dibuja una S en el aire. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Puño cerrado con el pulgar cruzado por delante de los dedos; flecha en forma de S.
- **Movimiento:** dibuja una flecha morada (#6c4fd8) que muestre el recorrido, igual que en la referencia.

### T

Adjunta `data/dibujos/T.png` y escribe:

> Letra T de la Lengua de Señas Peruana. Índice doblado en gancho sobre la punta del pulgar. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice doblado en gancho, apoyado en la punta del pulgar; los otros 3 cerrados.

### U

Adjunta `data/dibujos/U.png` y escribe:

> Letra U de la Lengua de Señas Peruana. Índice y meñique arriba. El pulgar sujeta el medio y el anular. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice y meñique estirados hacia arriba; medio y anular cerrados, sujetos por el pulgar.

### V

Adjunta `data/dibujos/V.png` y escribe:

> Letra V de la Lengua de Señas Peruana. Índice y medio arriba y separados. Los otros dedos, cerrados. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice y medio estirados hacia arriba y separados en V; anular y meñique cerrados bajo el pulgar.

### W

Adjunta `data/dibujos/W.png` y escribe:

> Letra W de la Lengua de Señas Peruana. Índice, medio y anular arriba y separados. El pulgar sujeta el meñique. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice, medio y anular estirados y separados; meñique cerrado, sujeto por el pulgar.

### X

Adjunta `data/dibujos/X.png` y escribe:

> Letra X de la Lengua de Señas Peruana. Índice doblado en gancho. Los otros dedos, cerrados. Se puede ver de frente o de costado. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice hacia arriba con la punta doblada en gancho; los otros 3 cerrados; pulgar encima de ellos.

### Y

Adjunta `data/dibujos/Y.png` y escribe:

> Letra Y de la Lengua de Señas Peruana. Pulgar y meñique estirados. Los otros dedos, cerrados. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Meñique y pulgar estirados hacia los lados; los otros 3 cerrados.

### Z

Adjunta `data/dibujos/Z.png` y escribe:

> Letra Z de la Lengua de Señas Peruana. Índice arriba, que dibuja una Z en el aire. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Índice estirado; los otros 3 cerrados; flecha que dibuja una Z.
- **Movimiento:** dibuja una flecha morada (#6c4fd8) que muestre el recorrido, igual que en la referencia.

## Opción: 10 manos en una sola imagen

Más rápido, pero con más riesgo de dedos equivocados. Si sale mal, usa una letra por imagen (arriba) o prueba otra IA. Las hojas de referencia están en `data/dibujos/hojas/`.

Después de cada hoja, revisa mano por mano con su lista. Si solo fallan algunas, pide: «Mantén todo igual y corrige solo la letra X: el [dedo] debe estar [estirado/doblado], como en la referencia». Si fallan muchas, no insistas: cambia a una letra por imagen.

### Hoja 1: A a J

Adjunta `data/dibujos/hojas/hoja1_A-J.png` y escribe:

> Te adjunto una hoja de referencia con 10 letras del abecedario de la Lengua de Señas Peruana. Cada mano se dibujó con los puntos reales de la mano de una persona sorda. Necesito la misma hoja convertida en ilustraciones para una página educativa gratuita.
>
> **Reglas que no puedes romper:**
> 1. Las 10 manos en el mismo orden y en la misma cuadrícula: 2 filas de 5, una mano por casilla, con la letra en mayúscula encima de cada casilla, igual que en la referencia.
> 2. Copia **exactamente** la posición de cada dedo de cada mano: qué dedos están estirados, cuáles doblados y dónde está el pulgar. No inventes la seña: sigue la referencia aunque te parezca rara.
> 3. Cada mano es una mano derecha con **exactamente 5 dedos**, vista desde el mismo ángulo que en la referencia, con un trozo de muñeca y el puño de una manga.
> 4. Las flechas moradas indican movimiento: mantenlas con la misma forma.
> 5. Sin otro texto, sin marcas de agua y sin fondo decorado.
>
> **Estilo:** ilustración vectorial de calidad editorial, no íconos ni dibujos simples. Volumen suave, uñas visibles, pliegues ligeros en los nudillos y sombras suaves que dejen claro qué dedo está delante. Contornos limpios color #1f1a33, piel en un tono cálido medio, manga morada #6c4fd8, flechas #6c4fd8, fondo blanco. Todas las manos del mismo tamaño y con el mismo estilo.
>
> **Así debe quedar cada mano:**
> - **A:** 4 dedos cerrados en puño; pulgar estirado hacia arriba, pegado al costado del índice (no delante).
> - **B:** 4 dedos estirados y juntos hacia arriba; pulgar doblado sobre la palma.
> - **C:** 4 dedos curvos y juntos; pulgar curvo enfrente, separado: forman una C abierta, de costado.
> - **D:** Índice estirado hacia arriba; medio, anular y meñique doblados con sus puntas tocando la punta del pulgar.
> - **E:** 4 dedos doblados con las puntas hacia abajo; pulgar doblado debajo de las puntas.
> - **F:** Medio, anular y meñique estirados hacia arriba; índice doblado tocando la punta del pulgar (círculo).
> - **G:** Índice estirado en horizontal, hacia el costado; pulgar estirado paralelo, separado; los otros 3 cerrados.
> - **H:** Índice y medio estirados, juntos y en horizontal; anular y meñique cerrados; pulgar debajo.
> - **I:** Meñique estirado hacia arriba; los otros 3 cerrados; pulgar cruzado por encima de ellos.
> - **J:** Meñique estirado; los otros 3 cerrados; flecha que baja y se curva hacia un lado (la J).

### Hoja 2: K a S

Adjunta `data/dibujos/hojas/hoja2_K-S.png` y escribe:

> Te adjunto una hoja de referencia con 10 letras del abecedario de la Lengua de Señas Peruana. Cada mano se dibujó con los puntos reales de la mano de una persona sorda. Necesito la misma hoja convertida en ilustraciones para una página educativa gratuita.
>
> **Reglas que no puedes romper:**
> 1. Las 10 manos en el mismo orden y en la misma cuadrícula: 2 filas de 5, una mano por casilla, con la letra en mayúscula encima de cada casilla, igual que en la referencia.
> 2. Copia **exactamente** la posición de cada dedo de cada mano: qué dedos están estirados, cuáles doblados y dónde está el pulgar. No inventes la seña: sigue la referencia aunque te parezca rara.
> 3. Cada mano es una mano derecha con **exactamente 5 dedos**, vista desde el mismo ángulo que en la referencia, con un trozo de muñeca y el puño de una manga.
> 4. Las flechas moradas indican movimiento: mantenlas con la misma forma.
> 5. Sin otro texto, sin marcas de agua y sin fondo decorado.
>
> **Estilo:** ilustración vectorial de calidad editorial, no íconos ni dibujos simples. Volumen suave, uñas visibles, pliegues ligeros en los nudillos y sombras suaves que dejen claro qué dedo está delante. Contornos limpios color #1f1a33, piel en un tono cálido medio, manga morada #6c4fd8, flechas #6c4fd8, fondo blanco. Todas las manos del mismo tamaño y con el mismo estilo.
>
> **Así debe quedar cada mano:**
> - **K:** Índice estirado hacia arriba; medio estirado hacia adelante; pulgar entre los dos; anular y meñique cerrados.
> - **L:** Índice estirado hacia arriba; pulgar estirado hacia el costado; los otros 3 cerrados.
> - **M:** Mano hacia abajo; índice, medio y anular doblados sobre el pulgar (que no se ve); meñique cerrado.
> - **N:** Mano hacia abajo; índice y medio doblados sobre el pulgar; anular y meñique cerrados.
> - **Ñ:** Igual que la N, mano hacia abajo; flecha doble de lado a lado.
> - **O:** Los 4 dedos curvos y el pulgar se juntan por las puntas: forman un círculo.
> - **P:** Medio estirado hacia abajo (el palo de la P); índice doblado, con la punta en el medio, forma la curva; pulgar aparte; anular y meñique cerrados.
> - **Q:** Mano hacia abajo; índice curvo y pulgar separados, como una pinza abierta; los otros 3 cerrados.
> - **R:** Índice y medio estirados hacia arriba y cruzados (el medio por encima); anular y meñique cerrados.
> - **S:** Puño cerrado con el pulgar cruzado por delante de los dedos; flecha en forma de S.

### Hoja 3: T a Z

Adjunta `data/dibujos/hojas/hoja3_T-Z.png` y escribe:

> Te adjunto una hoja de referencia con 7 letras del abecedario de la Lengua de Señas Peruana. Cada mano se dibujó con los puntos reales de la mano de una persona sorda. Necesito la misma hoja convertida en ilustraciones para una página educativa gratuita.
>
> **Reglas que no puedes romper:**
> 1. Las 7 manos en el mismo orden y en la misma cuadrícula: 2 filas (5 arriba y 2 abajo), una mano por casilla, con la letra en mayúscula encima de cada casilla, igual que en la referencia.
> 2. Copia **exactamente** la posición de cada dedo de cada mano: qué dedos están estirados, cuáles doblados y dónde está el pulgar. No inventes la seña: sigue la referencia aunque te parezca rara.
> 3. Cada mano es una mano derecha con **exactamente 5 dedos**, vista desde el mismo ángulo que en la referencia, con un trozo de muñeca y el puño de una manga.
> 4. Las flechas moradas indican movimiento: mantenlas con la misma forma.
> 5. Sin otro texto, sin marcas de agua y sin fondo decorado.
>
> **Estilo:** ilustración vectorial de calidad editorial, no íconos ni dibujos simples. Volumen suave, uñas visibles, pliegues ligeros en los nudillos y sombras suaves que dejen claro qué dedo está delante. Contornos limpios color #1f1a33, piel en un tono cálido medio, manga morada #6c4fd8, flechas #6c4fd8, fondo blanco. Todas las manos del mismo tamaño y con el mismo estilo.
>
> **Así debe quedar cada mano:**
> - **T:** Índice doblado en gancho, apoyado en la punta del pulgar; los otros 3 cerrados.
> - **U:** Índice y meñique estirados hacia arriba; medio y anular cerrados, sujetos por el pulgar.
> - **V:** Índice y medio estirados hacia arriba y separados en V; anular y meñique cerrados bajo el pulgar.
> - **W:** Índice, medio y anular estirados y separados; meñique cerrado, sujeto por el pulgar.
> - **X:** Índice hacia arriba con la punta doblada en gancho; los otros 3 cerrados; pulgar encima de ellos.
> - **Y:** Meñique y pulgar estirados hacia los lados; los otros 3 cerrados.
> - **Z:** Índice estirado; los otros 3 cerrados; flecha que dibuja una Z.

## Cómo revisar cada imagen

1. Cuenta los dedos: deben ser 5.
2. Compara cada dedo con la línea «Comprueba» y con la referencia.
3. Guarda la imagen como `ilustraciones/<letra>.png` (la Ñ como `enie.png`) en la carpeta `senas`.
4. Cuando tengas varias, avísame: las paso por la misma detección de la página para comprobar que cada dibujo cumple la regla de su letra, y luego las muestra la página.
5. Al final, la persona sorda revisa las 27.

Las imágenes generadas se marcarán en la página como «Ilustración hecha con IA a partir de los puntos de la mano de una persona sorda».

## Hojas fotorrealistas (estilo elegido, 2026-12-20)

La primera hoja (A–J) salió con otra IA en estilo foto. Se aceptaron B, C, D, E, F, G, I; A, H y J se rehacen en la hoja 2.
La imagen llegó aplastada a 1536×701: se corrige a 1536×1024 antes de recortar. Los prompts de las hojas 2 (A, H, J, K–P) y 3 (Q–Z) están en el chat del 2026-12-20 y copian las descripciones de `web/lecciones/peru_alfabeto.json`.
