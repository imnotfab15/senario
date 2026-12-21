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

> Letra J de la Lengua de Señas Peruana. Meñique arriba, que dibuja una J en el aire: baja y se curva hacia un lado. Copia exactamente la posición de los dedos de la imagen de referencia.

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

> Letra P de la Lengua de Señas Peruana. La mano forma una P hacia abajo: el medio estirado hacia abajo es el palo, y el índice doblado con el pulgar forma la curva. Copia exactamente la posición de los dedos de la imagen de referencia.

- **Comprueba:** Medio estirado hacia abajo (el palo de la P); índice doblado y pulgar juntos forman la curva; anular y meñique cerrados.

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

## Cómo revisar cada imagen

1. Cuenta los dedos: deben ser 5.
2. Compara cada dedo con la línea «Comprueba» y con la referencia.
3. Guarda la imagen como `ilustraciones/<letra>.png` (la Ñ como `enie.png`) en la carpeta `senas`.
4. Cuando tengas varias, avísame: las paso por la misma detección de la página para comprobar que cada dibujo cumple la regla de su letra, y luego las muestra la página.
5. Al final, la persona sorda revisa las 27.

Las imágenes generadas se marcarán en la página como «Ilustración hecha con IA a partir de los puntos de la mano de una persona sorda».
