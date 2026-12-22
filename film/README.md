# main:latam · receta de voz para films

Un motor. æ-M1 narra y æ-F1 hace el relevo, en `es-419`. Usá [demo.json](demo.json) o escribí una copia: cada toma tiene un identificador, un papel, texto y una ventana en segundos. Si no cabe o no existe la voz, el render se detiene; no recorta ni sustituye.

## Taller desde la raíz de voces (Git y Node.js 24)

```sh
node film/prepare.mjs engine-local
node film/render.mjs engine-local film/demo.json tomas-demo
node film/verify.mjs tomas-demo
```

1. **Preparar** (con red, una vez): en una carpeta nueva, obtiene el motor fijado en [main-latam.json](main-latam.json), instala sus dependencias con un lockfile y prepara la caché de modelos con verificación de huellas. No instala paquetes globales.
2. **Renderizar** (sin red): usa esa carpeta y una salida nueva. Genera WAV y `receipt.json`. Para hacer otra versión, cambiá una frase en tu copia del JSON y elegí otra carpeta.
3. **Verificar** (sin red, solo lectura): compara los WAV con las huellas y la duración del recibo. Si recibiste por separado su huella de una fuente de confianza, pasala como segundo argumento, por ejemplo `node film/verify.mjs tomas-demo <sha256>`. Sin esa huella independiente, el comando verifica consistencia, no procedencia: alguien que cambie juntos el WAV y el recibo podría mantenerlos consistentes.

El recibo es de **render**, no de escucha, mezcla ni publicación. El archivo de aprobación separado debe identificar los archivos del corte exacto por hash; no hace falta ponerlo en este repo. No subas guiones ni recibos privados. Una huella del texto tampoco oculta frases que se puedan adivinar.

`node --test film/test.mjs film/verify.test.mjs` prueba errores y validación. El workflow **Render y recibo main:latam** ejecuta el taller sintético en Linux y Windows, sin usar films privados.

**English:** Prepare the pinned engine once online, then render and verify offline. Pass a separately trusted receipt SHA-256 for an independent consistency anchor. Rendering and human approval are separate; neither publishes a cut.
