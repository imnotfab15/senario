# Señas

Página gratuita para practicar el abecedario de la Lengua de Señas Peruana con la cámara. Está en prototipo: revisa 5 letras (L, U, F, M y N) y **todavía no la ha validado ninguna persona sorda**.

## Abrirla

```powershell
python -m http.server 8124 --bind 127.0.0.1 --directory C:\PORTAFOLIO\senas\web
```

Luego entra a http://localhost:8124. La cámara solo funciona en `localhost` o con https.

### Desde el celular

El celular debe estar en el mismo wifi. Ejecuta:

```powershell
cd C:\PORTAFOLIO\senas
.venv\Scripts\python herramientas\servidor_celular.py
```

Abre en el celular la dirección https que aparece. El certificado es propio de esta laptop, así que el navegador avisará que no es privado: es esperado. La clave se guarda en `.cert`, fuera del repositorio. Cierra el servidor con Ctrl+C al terminar.

## Cómo funciona

1. MediaPipe ubica 21 puntos de la mano, dentro del navegador.
2. [mano.js](web/js/mano.js) mide cuánto se dobla cada dedo y dónde está el pulgar.
3. [verificar.js](web/js/verificar.js) compara esas medidas con la letra pedida y elige qué corregir primero.
4. Las letras están en [peru.json](web/lecciones/peru.json), separadas del programa.

La página bloquea toda conexión externa. El video no se guarda ni se envía.

## Otras páginas y programas

- [revision.html](web/revision.html): hoja para que una persona sorda o docente revise letras, dibujos y textos.
- [evaluar.py](analisis/evaluar.py): calcula si la prueba con personas cumple las metas.

## Pruebas

- Reglas: abre http://localhost:8124/pruebas/. Usa manos simuladas: comprueba la lógica, **no** la precisión con personas.
- Cálculo de resultados: `.venv\Scripts\python -X utf8 -m unittest discover -s analisis`.

Más detalle: [diseño](docs/diseno.md), [alfabetos](docs/fase0_alfabetos.md) y [primera prueba](docs/fase1_prueba.md).
