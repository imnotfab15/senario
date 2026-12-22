# Señario 🖐️

**¿Sabes decir tu nombre con las manos?** Con Señario puedes practicar el abecedario de la Lengua de Señas Peruana (LSP) frente a tu cámara. Haces la letra y te dice qué dedo corregir.

Es gratis, no pide registro y tu video nunca sale de tu equipo.

### 👉 [Pruébalo aquí](https://imnotfab15.github.io/senario/)

> **Es un prototipo.** Las reglas salieron de los ejemplos de **una** persona sorda, que todavía debe revisar las 27 fotos. Aún no se ha medido cuánto acierta con otras personas.

## 👀 Qué vas a encontrar

### Practicar: haz la letra y corrígela al momento

Marca en rojo el dedo que falla y te dice qué hacer con él. También sugiere qué letras repasar según tus errores.

![Practicar: la cámara marca en rojo el dedo medio y el aviso dice «Cierra más el medio»](docs/capturas/practicar.webp)

### Abecedario: las 27 letras en grande

Para mirar con calma antes de encender la cámara. Sí, la Ñ está incluida.

![Abecedario: tarjetas con la foto de cada letra y la A ampliada al costado](docs/capturas/abecedario.webp)

### Deletrear: empieza por tu nombre

Escríbelo y hazlo letra por letra. Aquí voy por la B de Fabiana. Lo que escribes no se guarda.

![Deletrear: el nombre Fabiana, con la F y la A completadas y la B en curso](docs/capturas/deletrear.webp)

### Adivinar: ahora te toca leer

Mira la seña y elige la letra. No necesitas cámara.

![Adivinar: una seña y cuatro letras para elegir](docs/capturas/adivinar.webp)

### Reto: 10 letras de memoria ⏱️

Sin fotos de ayuda y con 20 segundos para cada una. Si te quedas en blanco, hay un botón de «No me acuerdo».

![Reto: la letra C por hacer, con 8 segundos restantes](docs/capturas/reto.webp)

### También en el celular 📱

<img src="docs/capturas/celular.webp" alt="Practicar y Abecedario vistos en un celular" width="520">

*En las capturas usé fotos de prueba en lugar de una persona frente a la cámara.*

## ⚙️ Cómo funciona

1. [MediaPipe](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) ubica 21 puntos de la mano, dentro del navegador.
2. [mano.js](web/js/mano.js) mide cuánto se dobla cada dedo y dónde está el pulgar.
3. [verificar.js](web/js/verificar.js) compara esas medidas con las reglas de la letra y elige qué corregir primero. J, Ñ, S y Z también revisan el movimiento.

Está hecho con HTML, CSS y JavaScript, sin frameworks ni servidor propio. Si quieres el detalle: [diseño](docs/diseno.md), [reglas y límites](docs/reglas_27.md) y [comparación de alfabetos](docs/fase0_alfabetos.md).

## 💻 Ejecutarlo en tu equipo

Necesitas Python. Desde la carpeta del proyecto:

```
python -m http.server 8124 --bind 127.0.0.1 --directory web
```

Luego abre http://localhost:8124. La cámara solo funciona en `localhost` o con https. Para probarlo en un celular del mismo wifi, usa `python herramientas/servidor_celular.py`, que crea un certificado propio (necesita OpenSSL).

**Pruebas:** abre http://localhost:8124/pruebas/ para las reglas. Usan manos simuladas: comprueban la lógica, no la precisión con personas. El cálculo de resultados se prueba con `python -m unittest discover -s analisis`.

**Herramientas internas**, que no se publican en el sitio: [ejemplos.html](web/ejemplos.html) guarda puntos de la mano (nunca video) y [revision.html](web/revision.html) es la hoja de revisión.

## 💛 Créditos y uso de IA

Me encargué de las decisiones de producto y de diseño, de coordinar la revisión con la persona sorda y de probarlo en laptop e iPhone.

- El código y la documentación los hice con ayuda de Claude Code.
- Las fotos de las manos se generaron con IA y se corrigieron comparándolas con las señas de la persona sorda.
- Quien colaboró aparece de forma anónima y dio su permiso. Sus ejemplos no están en este repositorio. **Gracias por enseñarme.**

Terceros: MediaPipe (Apache-2.0) y Familjen Grotesk y Poppins (SIL OFL 1.1). Sus licencias están en `web/vendor/`.

**Fabiana Pineda** · [@imnotfab15](https://github.com/imnotfab15)
