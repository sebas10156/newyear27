# Nuestra última noche del año

Ritual de fin de año para dos. El anfitrión deja un deseo y una carta; quien entra con el código quema lo que quiere dejar atrás (no se guarda ni se envía), suelta su deseo en un farol, ve el del anfitrión y abre la carta.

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

- Dibujo: el SVG de `index.html`; partículas y sonido en `js/escena.js`
- Textos y flujo: `js/juego.js`. Al publicar cambios, sube el número `?v=` en `index.html`, `js/juego.js` y `js/sala.js`
- Lectura y escritura en Firebase: `js/sala.js`

El deseo y la carta se guardan codificados, no cifrados: quien tenga el código de una sala puede leerlos.
