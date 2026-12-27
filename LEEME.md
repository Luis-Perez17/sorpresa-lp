# Página sorpresa para parejas

## Estructura
    index.html   estructura (no hace falta tocarla)
    style.css    diseño
    script.js    funcionamiento
    config.js    textos, fotos y música
    fotos/       1.jpg, 2.jpg, 3.jpg, 4.jpg
    audio/       cancion.mp3

## 1. Personalizar
- **Texto:** abra `config.js` con el Bloc de notas u otro editor de texto. Cambie solo lo que está entre comillas. Cada párrafo va entre comillas y separado por coma.
- **Fotos:** copie de 4 a 6 en `fotos/` con los nombres indicados en `config.js`. Use JPG (no HEIC de iPhone), de unos 1200 px y menos de 200 KB cada una (por ejemplo, con squoosh.app). Se recortan para llenar el marco.
- **Audio:** guarde un MP3 como `audio/cancion.mp3`, idealmente de menos de 3 MB. Para quitar la música, escriba `audio: ""`.

## 2. Probar
Haga doble clic en `index.html`, pulse "Abrir sorpresa" y revise fotos, carta y música.

## 3. Publicar (elija una opción)
**Netlify (la más sencilla)**
1. Cree una cuenta gratuita en netlify.com.
2. Entre en app.netlify.com/drop y arrastre la carpeta `sorpresa`.
3. Copie el enlace `https://....netlify.app`.
4. Para actualizar: en su sitio, abra "Deploys" y arrastre de nuevo la carpeta completa. El enlace no cambia.

**GitHub Pages**
1. Cree una cuenta en github.com y un repositorio público.
2. "Add file" > "Upload files": suba el contenido de la carpeta (con `index.html` en la raíz).
3. "Settings" > "Pages" > "Deploy from a branch" > `main` y `/ (root)` > "Save".
4. Espere unos minutos y copie el enlace.
5. Para actualizar: suba los archivos con el mismo nombre y confirme con "Commit changes".

## 4. Crear el código QR
1. Abra un generador de QR **estático** (en Chrome: Compartir > Crear código QR; en computadora, también sirve goqr.me).
2. Pegue el enlace publicado y descargue la imagen.
3. Imprímala de al menos 3 x 3 cm, con margen blanco, y pruébela con otro teléfono.

Evite los QR "dinámicos" de pago o con prueba gratuita: pueden dejar de funcionar.

## Privacidad
Cualquier persona con el enlace puede ver la página, y en GitHub los archivos del repositorio público son visibles. No incluya direcciones, documentos ni fotos íntimas. `noindex` solo pide a los buscadores que no la muestren.

## Si algo falla
- **Un recuadro rosa con el nombre del archivo:** falta esa foto o el nombre no coincide (`1.JPG` no es `1.jpg`).
- **Página en blanco o sin texto:** revise comillas y comas en `config.js`.
- **No se ven los cambios:** espere un minuto y recargue la página.
- **La música no empieza sola:** es intencional; los teléfonos requieren que la persona pulse el botón.
