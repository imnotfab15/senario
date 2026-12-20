# Señas

Página gratuita para practicar el abecedario de la Lengua de Señas Peruana con la cámara. Está en prototipo: revisa 5 letras (L, U, F, M y N) y **todavía no la ha validado ninguna persona sorda**.

## Abrirla

```powershell
python -m http.server 8124 --bind 127.0.0.1 --directory C:\PORTAFOLIO\senas\web
```

Luego entra a http://localhost:8124. La cámara solo funciona en `localhost` o con https.

## Cómo funciona

1. MediaPipe ubica 21 puntos de la mano, dentro del navegador.
2. [mano.js](web/js/mano.js) mide cuánto se dobla cada dedo y dónde está el pulgar.
3. [verificar.js](web/js/verificar.js) compara esas medidas con la letra pedida y elige qué corregir primero.
4. Las letras están en [peru.json](web/lecciones/peru.json), separadas del programa.

La página bloquea toda conexión externa. El video no se guarda ni se envía.

## Pruebas

Abre http://localhost:8124/pruebas/. Usa manos simuladas: comprueba la lógica, **no** la precisión con personas.

Más detalle: [diseño](docs/diseno.md), [alfabetos](docs/fase0_alfabetos.md) y [primera prueba](docs/fase1_prueba.md).
