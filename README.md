# Monarca · La gran travesía

Proyecto escolar STEAM de **Alan, Erick, Diego, Sofía y Aime** sobre la mariposa monarca
(*Danaus plexippus*): su viaje de 4,000 a 4,800 km de Canadá a México, contado parada por parada.
En español y en inglés (botón **ES / EN** arriba, o `?lang=en` en la dirección).

## Cómo está hecha

- `index.html`, `estilo.css`, `viaje.js`: la página. Sin librerías: HTML, CSS y JavaScript.
- `fuente/armar.mjs`: **todo el texto vive aquí**, el español junto al inglés. Para cambiar un texto,
  se cambia ahí y se vuelve a armar:

  ```bash
  cd fuente && npm install && npm run armar
  ```

- `fuente/ala.mjs`: la geometría del ala (la usan el diagrama, la mariposa de la ruta y las animaciones).
- `qr-monarca.png` / `.svg`: el código QR de esta página, listo para el cartel.

Fotos: Unsplash y Pexels (créditos completos en la sección «Fuentes y créditos» de la página).
Proyecto educativo sin fines de lucro.
