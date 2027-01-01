# Nuestra última noche del año

Juego de fin de año para dos, por turnos. Uno prepara sus respuestas y una carta; el otro entra con el código de la sala, juega lo mismo y va descubriendo todo.

HTML, CSS y módulos de JavaScript, sin framework ni compilación.

## Conectar Firebase

1. En la consola de Firebase crea una **Realtime Database** (no Firestore) en modo bloqueado.
2. En **Reglas**, pega `database.rules.json` y publica.
3. En **Datos**, copia la URL y ponla en `js/config.js`.

## Publicar en GitHub Pages

Sube los archivos a `main` y, en **Settings → Pages**, elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`.

## Probar en tu equipo

Los módulos no abren con doble clic; usa un servidor, por ejemplo `python -m http.server`.

## Dónde cambiar cosas

- Preguntas, ideas y destinos: `js/rondas.js`
- Dibujo: el SVG de `index.html`; partículas y sonido en `js/escena.js`
- Flujo del juego: `js/juego.js`
- Lectura y escritura en Firebase: `js/sala.js`

Las respuestas se guardan codificadas, no cifradas: quien tenga el código de una sala puede leerla.
