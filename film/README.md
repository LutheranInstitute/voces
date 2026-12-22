# main:latam · receta de voz para films

Probá las dos tomas de [demo.json](demo.json) o escribí las tuyas. Cada toma tiene un identificador único, un papel (`narrador` o `relevo`), el texto y su ventana en segundos. Las ventanas no se solapan. Si una voz no cabe, ajustá el guion o la ventana: el render no corta ni sustituye una voz.

## Preparar una vez / One-time setup

Con Node.js 24 y Git, prepará un checkout de confianza de [Tiny Voca LATAM](https://github.com/LutheranInstitute/tiny-voca-latam), en la revisión indicada en [main-latam.json](main-latam.json). Ejecutá `npm install` en su carpeta `tools/` y, desde la raíz de ese checkout, `node tools/render.mjs --samples <carpeta-temporal>` para preparar la caché de modelos. Ese paso inicial sí requiere red si falta alguna dependencia o modelo. Podés usar `TINY_VOCA_CACHE` para apuntar a otra caché local. El render de film no descarga archivos.

Desde la raíz de `voces`:

```sh
node --test film/test.mjs
node film/render.mjs /ruta/al/checkout film/demo.json tomas-demo
```

La carpeta de salida tiene que ser nueva; si ya existe, no se toca. El recibo registra voz, revisión del motor, huellas de modelo, receta, texto y WAV; no contiene el texto de las tomas. Las huellas del texto no son un mecanismo de privacidad para frases predecibles. Escuchá la primera toma en la mezcla final antes de aprobar el corte. Este paso produce stems, no un MP4, y no publica nada. No subas guiones ni recibos privados al catálogo público.

**English:** Prepare the trusted, pinned Tiny Voca LATAM checkout and its local model cache first. Run the command above with your cue sheet and a new output directory. The receipt records what was rendered; it does not approve the mix or publication. No model weights or recordings are stored here.
