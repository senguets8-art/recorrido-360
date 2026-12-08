# Navega360 Studio V4.8 — Publicación completamente gratuita

**La edición queda en el navegador**, en el editor actual. Para la publicación al público utiliza **Cloudflare Pages Free y Direct Upload**. No utiliza Vercel Blob y no requiere un plan de pago para servir contenido estático.

## Instrucciones

1. **Antes de actualizar**, respalda tus fotos originales y el proyecto anterior. No borres los datos del navegador ni del dominio donde editaste.
2. Sustituye los archivos del editor en GitHub con el contenido de este paquete. En tu Vercel despliega el editor actualizado. No se necesitan `api/`, `lib/`, `cloud.js` ni credenciales Blob para la publicación estática. Si quedan esos archivos antiguos en el repositorio, ya no los utiliza V4.8.
3. Abre el editor en **el mismo dominio y navegador** donde construiste las escenas. Verifica que aparezcan todas las fotografías y hotspots.
4. Pulsa **Publicar gratis**. Selecciona calidad **Rápida (4096)** y crea el ZIP. Cada foto generará una panorámica WebP, una vista previa y una miniatura.
5. En https://dash.cloudflare.com/ crea una cuenta gratuita. Entra a **Workers & Pages** → crea una aplicación de **Pages** por **Direct Upload / Drag and drop**. Sube el ZIP generado (o carpeta extraída si se solicita). Pulsa **Deploy site**.
6. Comparte el enlace `https://nombre.pages.dev`. En ese sitio solo existe el **visor de visitantes**: no hay editor ni contraseña.
7. Para cambios, edita en Navega360 y prepara otro ZIP; **vuelve a subirlo al MISMO proyecto Cloudflare Pages** para mantener la dirección.

## Límites y precauciones

- Cloudflare Pages Free permite solicitudes de activos estáticos gratuitas sin cargo por ancho de banda; aplica un límite de **25 MiB por archivo** y **1000 archivos por subida mediante panel**. Estas condiciones pueden cambiar. Consulta https://developers.cloudflare.com/pages/platform/limits/ y https://developers.cloudflare.com/pages/get-started/direct-upload/.
- El ZIP incluye versiones WebP optimizadas, **no los originales a máxima resolución**. Guarda tus originales aparte.
- Si el proyecto fue recuperado desde Vercel Blob y en IndexedDB solo quedan URL remotas sin archivo local, vuelve a cargar esas fotografías desde tu equipo. El almacenamiento suspendido puede impedir recuperarlas.
- La música en bucle se intentará iniciar automáticamente, aunque Chrome y Safari pueden exigir un primer toque.
- Publicar en Cloudflare es manual y debes desplegar otra vez cuando realices cambios. No prometemos publicación ilimitada sin ningún tipo de restricción: siempre se aplican las políticas y límites del proveedor.
- Reemplazar imágenes mantiene hotspots; arrastrar reordena las escenas; conservar el ID de la escena preserva los enlaces.
- **No subas las fotos al Vercel Blob suspendido** ni actualices su token. La edición puede seguir funcionando en el editor de Vercel.

## Estructura de los archivos públicos exportados

`index.html`, `viewer.js`, `viewer.css`, `tour.json`, `_headers`, `assets/*.webp` e íconos/audio. El ZIP no contiene claves, `api/` ni interfaz de administración.

Para restaurar localmente una exportación desde el editor: **Importar proyecto** acepta el mismo ZIP.
