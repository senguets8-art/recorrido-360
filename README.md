# Navega360 Studio V4.7 — Corrección del guardado del recorrido en Vercel Blob

Esta versión atiende el error **«No se pudieron guardar las escenas del recorrido: Falló Vercel Blob durante guardado del recorrido»** de V4.6. Mantiene optimización WebP, fundido entre escenas, música en bucle, organización por arrastre, reemplazo sin perder hotspots y visor público de solo lectura.

## ¿Qué corrige?

1. Cuando falla el guardado directo del manifiesto JSON mediante `put()`, intenta guardarlo con una **URL de escritura firmada**, de forma similar a las fotografías. Solo genera el enlace de visita si el guardado es confirmado por el servidor.
2. Si fallan ambos métodos, muestra por separado la clase, código o estado HTTP del error de cada intento, ocultando contraseñas y credenciales.
3. El botón **«Comprobar conexión con Blob»** verifica, además de lectura y subida de fotos, el **guardado de un JSON de prueba**. La prueba intenta borrar después su archivo temporal.
4. La publicación continúa utilizando la misma ID y URL de visita; no modifica las fotos originales guardadas en el navegador ni los hotspots.

## Instalación

1. **Conserva el recorrido abierto en el mismo navegador y dominio**; no borres caché/datos del sitio. Conserva las fotos originales y, si puedes, un respaldo del recorrido.
2. Descomprime el ZIP y reemplaza el **código completo** de V4.6 en el mismo repositorio GitHub: incluye `api/`, `lib/manifest-storage.js`, `cloud.js`, `publicador/`, `index.html`, `app.js`, `media-optimizer.js`, `vendor/`, `package.json` y `vercel.json`.
3. En Vercel → **Deployments**, verifica que el nuevo despliegue de producción muestre **Ready**. No es necesario regenerar la contraseña ni crear otro Blob si el que tienes funciona.
4. Abre Navega360 → **Publicar enlace** → introduce la contraseña que ya configuraste → **Comprobar conexión con Blob**. Debe mostrar que el guardado JSON también funciona.
5. Pulsa **Guardar y actualizar recorrido en línea** y comprueba el enlace público en ventana de incógnito. La primera publicación de nuevas fotografías WebP puede consumir varias operaciones de subida.

## Si sigue fallando

- **Copia el mensaje de la nueva versión**: ahora distingue «Guardado directo» y «Guardado alternativo» y puede mostrar códigos como HTTP 403 o HTTP 429; no compartas contraseñas ni tokens.
- En Vercel → **Storage**, comprueba que el almacenamiento Blob sea **Public** y esté **conectado al mismo proyecto Production**. Las conexiones nuevas pueden utilizar **OIDC**, sin `BLOB_READ_WRITE_TOKEN` visible. No inventes ni publiques tokens.
- Consulta **Vercel → tu proyecto → Logs**, filtrando `/api/publish` y `/api/storage-check`, para ver el error del servidor. Si hay límites de cuota, revisa el uso del Blob.
- Si falló en el paso final, **no borres los archivos multimedia de Blob**: probablemente ya se subieron. Reintentar desde el mismo navegador permite reutilizar imágenes ya publicadas.

## Límites de la prueba

La lógica de ambos métodos se probó mediante simulaciones de respuesta de Vercel. También se validaron sintaxis, reemplazo sin perder hotspots y manifiesto de imágenes optimizadas. **No se puede confirmar el resultado en tu cuenta Vercel sin ejecutar allí el despliegue.** Una conexión desautorizada, una cuenta sin cuota o un Blob privado pueden rechazar también el método alternativo.

---

# Navega360 Studio V4.6 — Carga optimizada y desvanecimiento entre escenas

**Esta entrega se instala SOBRE V4.5 y conserva los hotspots, fotografías, orden, enlaces externos, imágenes de hotspots, música en bucle y visor público sin edición.**

## Qué cambió

1. **Publicación optimizada WebP.** Desde «☁ Publicar enlace», selecciona **Rápida (4096 px)**, **Equilibrada (6144 px)** o **Alta calidad (8192 px)**. Para cada fotografía guardada localmente se generan **3 archivos WebP independientes:** panorámica principal, vista previa de hasta 896 px (hasta 720 px en fotografías normales), y miniatura de 300 px. La foto original y los hotspots de esa escena permanecen intactos en el navegador. Para fotos normales se limita el tamaño principal a 2400 px. Los motores de Canvas podrían reducir más en dispositivos con límites de memoria.
2. **Visita mucho más ligera.** Las miniaturas en el menú cargan las imágenes pequeñas, no el panorama completo. En 360°, Pannellum muestra la vista previa mientras se descarga la textura WebP principal. Se precarga discretamente la imagen de la escena siguiente (o anterior) después de cargar la actual. Cuando vuelves a una escena, el navegador puede reutilizar la caché.
3. **Desvanecimiento real.** En el visor público, al navegar, la escena anterior permanece visible mientras se carga la nueva. Una vez lista, se funden ambas imágenes mediante CSS; duración configurable en 0.35, 0.65 o 1.0 segundos. Respeta la preferencia de accesibilidad «reducir movimiento». La música no se reinicia al cambiar.
4. **Vista previa del editor:** al cambiar de escena se usa una breve animación de entrada (sin alterar la estructura del editor).
5. **Publicación incremental.** Si la misma foto y calidad ya estaban publicadas desde el mismo navegador, se reutilizan las tres direcciones y no vuelven a subirse. Cambiar la foto o cambiar la calidad vuelve a generar las variantes. Los íconos y música no cambian si ya estaban publicados.
6. **Compatibilidad con recorridos anteriores.** Los manifiestos antiguos sin miniaturas continúan abriéndose, pero su velocidad no mejorará hasta volver a publicar desde el editor que tenga la foto original guardada localmente. Si recuperas un recorrido de la nube **sin la foto original**, reemplaza esa foto desde «↻ Cambiar foto» para poder generar los WebP.

## IMPORTANTE: alcance de la optimización

Esta versión usa **dos etapas de resolución (vista previa → panorámica principal)**; **NO convierte la foto en los mosaicos cúbicos de multirresolución nativa de Pannellum**. Esa técnica requiere generar y almacenar muchos archivos adicionales mediante una conversión especializada. Esta entrega mejora notablemente los bytes transferidos y la percepción de espera, pero la magnitud real depende de tus fotos, la conexión y el dispositivo. No se ha verificado la velocidad en tu despliegue personal de Vercel.

## Cómo actualizar de V4.5 a V4.6

1. Conserva un respaldo de las imágenes originales y del recorrido. **No borres los datos del navegador** ni el almacenamiento Blob.
2. Descomprime este ZIP y reemplaza **el código** de GitHub, conservando el mismo repositorio y dominio Vercel. Asegúrate de incluir el archivo **nuevo** `media-optimizer.js` y las carpetas `api/`, `lib/`, `publicador/` y `vendor/`. No subas imágenes de tus recorridos a GitHub.
3. En Vercel espera a que termine el despliegue y aparezca **Ready**. Si cambiaste variables de entorno o Blob, vuelve a desplegar. No hace falta crear otra contraseña ni otro Blob solamente por V4.6.
4. Entra a Navega360 **desde el mismo dominio y navegador** para conservar el proyecto local. Haz clic en **☁ Publicar enlace**, elige **Rápida** para comenzar y **Desvanecimiento suave**. Introduce tu contraseña configurada en `NAVEGA_ADMIN_PASSWORD`, y pulsa **Guardar y actualizar recorrido en línea**.
5. Espera hasta «✓ Recorrido publicado», abre el **mismo enlace de visitante** en incógnito y comprueba la velocidad y las transiciones. El visitante no ve el editor.

## Precauciones

- Las nuevas imágenes son WebP con compresión con pérdida. Si necesitas más detalles finos, elige «Equilibrada» o «Alta calidad» y vuelve a publicar.
- Cada foto nueva crea **tres archivos en Vercel Blob**. Esto consume operaciones y almacenamiento. Las variantes antiguas pueden permanecer allí y se deben limpiar de forma planificada; esta versión **no las borra automáticamente**, para no romper enlaces previamente publicados.
- El guardado del editor usa IndexedDB en el navegador. Respáldalo antes de cambiar de equipo o de borrar los datos del sitio.
- Los visitantes pueden ver la página y utilizar los hotspots, pero el visor público no presenta controles de edición. La edición/publicación sigue protegida por contraseña del servidor.
- Música automática: los navegadores pueden exigir un clic o toque para permitir sonido. Una vez iniciada, seguirá en bucle entre escenas.
- En móviles con poca memoria, panorámicas originales excesivamente grandes podrían fallar durante la generación de variantes WebP; intenta publicar desde Chrome en computadora.
- El formato normal y las panorámicas 360° se mantienen, así como el reemplazo sin perder hotspots y la reorganización de fotos arrastrando.
- Vercel Blob debe ser **público y estar conectado al mismo proyecto**. Una conexión sin permisos o sin `BLOB_READ_WRITE_TOKEN` / configuración de autenticación adecuada hará que la publicación falle como antes; las mejoras de carga no arreglan los permisos de Vercel.

## Comprobaciones realizadas

- `npm run check`: validación sintáctica del editor, nube, optimizador y visor.
- `npm run test:replace`: reemplazo con conservación de hotspots y enlaces entrantes.
- Prueba en Chromium simulado: navegación por tres escenas, esperar a que cargue la nueva, animación de 650ms y destrucción de la escena antigua.
- Prueba WebP en Chromium: se generan tres archivos a partir de una fotografía JPEG usando Canvas.
- Prueba de publicación con respuestas de Vercel simuladas: se suben 3 variantes por escena; se conservan hotspots; una segunda publicación sin cambios reutiliza las URLs.
- **Pendiente:** comprobación contra Vercel Blob real y fotografías reales en el sitio del usuario.

## Fuentes técnicas

- Pannellum, vista previa y formatos panorámicos: https://pannellum.org/documentation/reference/
- Pannellum, multirresolución de mosaicos: https://pannellum.org/documentation/examples/multiresolution/
- MDN, Canvas toBlob: https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob

---

# Navega360 Studio V4.4 — Gestión de fotografías

**Novedades:** las escenas pueden reorganizarse arrastrando sus miniaturas; en teléfonos, arrastra desde el asa ⠿. Se conserva también el control alternativo de flechas para ordenar. En el panel derecho, **Reemplazar fotografía** cambia el archivo de la escena actual conservando su identificador, nombre, tipo, orientación, hotspots (incluidos sus iconos y vínculos), y posición dentro del recorrido. **Eliminar esta escena** solicita confirmación y advierte si existen hotspots de otras fotografías que apuntan a ella; esos enlaces se eliminan para que no queden rotos.

**Importante:** los cambios quedan guardados en el navegador local; para actualizar un enlace que ya compartiste, abre **Publicar enlace** y vuelve a pulsar **Guardar y actualizar recorrido en línea**. Las fotos anteriores publicadas en Vercel Blob pueden continuar almacenadas allí; sustituir una foto en el editor no las elimina del servicio. No cambies ni borres las variables de entorno ya configuradas. Realiza un respaldo ZIP antes de borrar escenas importantes.

---

# Navega360 Studio V4.2 · Diagnóstico de Vercel Blob

Esta actualización **no cambia la forma de almacenar el proyecto local ni los hotspots**. Corrige mensajes de error genéricos, agrega una prueba de conexión para saber si Vercel Blob admite lectura, escritura y generación de enlaces temporales, y actualiza las instrucciones de ayuda.

## Primeros pasos ante "No se pudo completar la operación en Vercel Blob"

1. En el **mismo proyecto** de Vercel que aloja Navega360, abre **Storage** y comprueba que exista un almacenamiento **Blob con acceso Public**, conectado al proyecto.
2. Para conexiones tradicionales comprueba que Vercel haya creado `BLOB_READ_WRITE_TOKEN` en **Settings → Environment Variables** para **Production**. Las conexiones recientes pueden usar autenticación **OIDC** sin mostrar ese token; no intentes inventar uno ni mostrarlo públicamente.
3. Comprueba que exista la variable `NAVEGA_ADMIN_PASSWORD` para Production con al menos 16 caracteres. Nunca compartas su valor ni lo escribas en GitHub.
4. Tras conectar almacenamiento o modificar variables, usa **Deployments → Redeploy** del proyecto en producción.
5. Vuelve a Navega360 y abre **☁ Publicar enlace**. Introduce tu contraseña y pulsa **🔎 Comprobar conexión con Blob**. El diagnóstico verificará: lectura, escritura de un pequeño archivo temporal, generación de URL para subir fotos y limpieza. Cada prueba puede consumir pequeñas operaciones de Blob.
6. Si la prueba sale bien, pulsa **Guardar y actualizar recorrido en línea**. Si falla, copia **solo el mensaje de error** (sin credenciales) o consulta **Project → Logs** en Vercel filtrando `api/storage-check`, `api/media-token`, `api/media-url` o `api/publish`.

**La comprobación NO asegura que todos los archivos grandes puedan subirse**: el navegador o Blob pueden rechazar una foto específica por tamaño, formato, conexión o CORS. En ese caso Navega360 señalará qué foto y paso fallaron.

## Actualización

Descomprime el ZIP y sustituye el código anterior en GitHub manteniendo `index.html`, `vercel.json`, `package.json`, `api/`, `lib/`, `publicador/`, `vendor/`, `app.js`, `cloud.js`, `style.css` en la raíz del proyecto. Asegúrate de subir también el archivo **nuevo** `api/storage-check.js`. No subas tus fotos a GitHub. Espera el despliegue **Ready** antes de probar.

Conserva tu **mismo dominio y navegador** si quieres recuperar el proyecto local; los datos IndexedDB no se borran al reemplazar el código. No limpies los datos del sitio y conserva las fotos originales como respaldo. Usa un dominio con HTTPS. Vercel Blob público permite a cualquiera con el enlace directo descargar los archivos; para materiales confidenciales utiliza otra arquitectura.

## Visor público de solo lectura

`https://TU-SITIO.vercel.app/publicador/index.html?tour=TU-ID`

Solo muestra el recorrido publicado. No muestra herramientas de edición. Los enlaces a redes sociales, Maps y los iconos personalizados se conservan.

## Referencias oficiales

- https://vercel.com/docs/vercel-blob/public-storage
- https://vercel.com/docs/logs/runtime
- https://vercel.com/changelog/vercel-blob-now-supports-oidc-authentication

---

## ¿Qué cambia respecto a V3?

**Ya NO necesitas exportar un ZIP ni subir fotografías a GitHub.** Se publica directamente desde el editor en Vercel y el enlace de visita abre un **visor sin herramientas de edición**.

- Editor: `https://TU-PROYECTO.vercel.app/`.
- Enlace para visitantes (ahora **sin depender de redirecciones**): `https://TU-PROYECTO.vercel.app/publicador/index.html?tour=identificador-de-tu-recorrido`.
- Los enlaces anteriores `/ver/identificador` siguen siendo compatibles gracias a una regla corregida de Vercel.
- Cambias hotspots o escenas → pulsa **☁ Publicar enlace → Guardar y actualizar recorrido en línea**. El enlace no cambia.
- El editor tiene contraseña **para publicar y sobrescribir** recorridos. El código del editor es público, pero la nube **no acepta escrituras sin la contraseña**.
- Los visitantes pueden recorrer las escenas, activar música, pulsar los hotspots con iconos personalizados y abrir Facebook/Google Maps, pero **no pueden modificar el recorrido desde el visor**.

## Solución al error `404 NOT_FOUND` de V4

La versión anterior usaba `cleanUrls: true` **junto con** un rewrite cuyo destino terminaba en `/publicador/index.html`. Vercel requiere que, cuando `cleanUrls` es `true`, el destino de un rewrite no lleve `.html`. Además, V4 mostraba el enlace incluso antes de verificar que la publicación había concluido.

**Cambios en V4.1:**

1. `vercel.json` configura explícitamente `cleanUrls: false` y conserva `/ver/:tour` como enlace retrocompatible.
2. El editor genera **directamente** `/publicador/index.html?tour=...`, que apunta a un archivo real del proyecto, sin necesitar el rewrite para verlo.
3. El editor **no muestra ni deja copiar** el enlace de visita hasta que el servidor termina de guardar el recorrido.

**Para actualizar si ya usabas V4:** Descomprime el ZIP V4.1. Sustituye en GitHub los archivos del proyecto (es suficiente modificar `vercel.json`, `cloud.js`, `index.html`, `api/publish.js` y `README.md`), asegurándote de que `vercel.json` y `index.html` están en la raíz del repositorio usada por Vercel. Después espera un despliegue correcto (estado **Ready**). No modifiques ni borres las fotos de Vercel Blob.

**Comprobaciones rápidas:**

- `https://TU-PROYECTO.vercel.app/`: debe abrir el editor.
- `https://TU-PROYECTO.vercel.app/publicador/index.html?tour=TU-ID`: debe abrir la interfaz del visor, aunque puede indicar "no se encontró" si todavía no se publicó el recorrido.
- `https://TU-PROYECTO.vercel.app/api/tour?id=TU-ID`: debe devolver JSON con escenas si se publicó; JSON con error si no existe. Si devuelve un 404 propio de Vercel, revisa la carpeta `api/` en GitHub y la configuración de **Root Directory** en Vercel.

Si **también la raíz del editor** devuelve la pantalla blanca 404, el problema es el despliegue o la carpeta raíz del proyecto; la corrección de la ruta por sí sola no lo arregla. Confirma que Vercel tenga como **Framework Preset: Other** y **Root Directory: `./`** si el código está en la raíz del repositorio, sin una carpeta `dist` obligatoria.

## Configurar GitHub y Vercel (solo una vez)

1. Conserva tu proyecto V3 y su URL para evitar perder datos. **Haz un respaldo** antes de actualizar; en V3 selecciona *Exportar sitio web* si funciona o conserva las fotografías originales y sus hotspots en el mismo navegador. Al actualizar el proyecto bajo el **mismo dominio** Vercel, V4 lee automáticamente su guardado local V3 (IndexedDB).
2. Abre el ZIP de V4 y **descomprímelo**. Sube **solo el código** al repositorio de GitHub vinculado a Vercel. Usa estos archivos del proyecto: `index.html`, `app.js`, `cloud.js`, `style.css`, `publicador/`, `api/`, `lib/`, `vendor/`, `package.json`, `vercel.json` y `README.md`. No subas fotografías ni la música.
3. En Vercel selecciona ese repositorio (o actualiza la implementación existente), **Framework Preset: Other**. Este proyecto ya no es meramente estático: utiliza funciones de Vercel y el paquete de Node `@vercel/blob`. Vercel debe instalar automáticamente la dependencia de `package.json`.
4. En el panel de Vercel, abre **Storage** → crea y conecta un almacenamiento **Blob público (Public)** al proyecto. El visor necesita imágenes accesibles por su URL. En configuraciones modernas Vercel puede habilitar autenticación OIDC automáticamente; V4 utiliza URLs firmadas y admite esta opción. No publiques secretos en GitHub.
5. En **Settings → Environment Variables**, agrega `NAVEGA_ADMIN_PASSWORD` con una contraseña fuerte de **mínimo 16 caracteres**. Selecciona **Production** y también Preview si vas a probar en entornos de prueba. **Nunca escribas esta contraseña en ningún archivo del repositorio.**
6. Después de crear Blob y la variable de entorno, **redeploy/redeploy** del proyecto para que las funciones obtengan la configuración.
7. Abre la dirección de Vercel del **editor**, desde el mismo navegador y dominio de V3. Verifica que tu recorrido siga cargado. Si usas otro navegador o dominio, la copia local no estará allí: carga tu respaldo ZIP (si lo tienes) o **Cargar publicado** si ya lo subiste en V4.
8. Pulsa **☁ Publicar enlace**, introduce la contraseña que configuraste, pulsa **Guardar y actualizar recorrido en línea** y espera el mensaje **«✓ Recorrido publicado»**. Copia el enlace del cuadro, envíalo a tus visitantes.

## Editar después de publicar

Conserva el mismo navegador y los datos del sitio para mantener el proyecto editable. Si editas desde otro equipo, usa el botón **«Cargar publicado»** con el enlace público, acepta reemplazar el proyecto local e introduce la contraseña solo al volver a publicar. Los archivos ya almacenados en la nube se reutilizan si no los cambias.

## Cuestiones importantes

- El guardado de escenas y hotspots mientras editas **sigue siendo local** y automático. Solo se sincroniza al pulsar «Guardar y actualizar recorrido en línea». Un editor colaborativo, ediciones simultáneas, versionado y cuentas individuales **aún no están implementados**.
- Los archivos multimedia se transfieren **directamente del navegador a Vercel Blob** con URL firmada por el servidor. La contraseña no se envía a Blob y **no** se introduce en un enlace compartido. El tamaño máximo de cada archivo en esta versión es de **250 MiB**, sujeto a límites de almacenamiento/cuenta/navegador. Para archivos muy grandes, es recomendable comprimir las fotos 360° antes de subirlas.
- **Vercel Blob tiene cuotas de uso y puede generar cargos** por almacenamiento, operaciones y descargas. Consulta la información de precios de tu cuenta en Vercel.
- **Blob público significa que las fotografías, música e iconos pueden ser descargados por cualquier persona que tenga su dirección pública**. El visor es de solo lectura; eso no impide guardar/copiar archivos vistos. No uses este modo para información confidencial.
- Los recorridos se guardan como manifiestos JSON con nombre de archivo nuevo cada publicación para evitar servir una versión anterior por caché. En cada visita se consulta el manifiesto más reciente del recorrido, lo que implica una operación de listado de Blob; es adecuado para proyectos pequeños, pero para tráfico alto convendría una base de datos o un índice de publicaciones.
- Si publicas con el mismo identificador desde otro navegador se reemplaza la **versión más reciente** visible, no las fotos originales. Los medios anteriores no se borran automáticamente; revisa Storage periódicamente.
- Los enlaces externos de hotspots admiten HTTP y HTTPS; el visor no ejecuta código de los enlaces.
- La música intenta reproducirse al abrir el visor (volumen 55%) y se repite **en bucle continuo**, incluso al cambiar de escena. Algunos navegadores bloquean sonido automático: en ese caso, aparece el botón «Activar música» y también se vuelve a intentar en la primera interacción del visitante. No existe una forma legítima de forzar audio con sonido sin interacción en todos los navegadores.
- Pannellum 2.5.7 se carga desde el CDN de jsDelivr, requiere Internet.
- Usa música propia o con licencia apropiada para publicación.

## Estructura

`app.js`, `index.html`, `style.css`: editor original V3 compatible.

`cloud.js`: botones, subida directa a Blob, publicación e importación de recorridos de la nube.

`api/media-token.js`: autoriza cada subida y crea una URL temporal firmada. `api/media-url.js`: confirma el archivo y obtiene su URL. `api/publish.js`: escribe el manifiesto público tras verificar contraseña. `api/tour.js`: obtiene el recorrido público más reciente.

`lib/shared.js`: autenticación y validaciones comunes del servidor.

`publicador/`: visor público sin controles de edición.

`package.json`: dependencia de Vercel Blob.

## Referencias oficiales

- [Vercel Blob · documentación](https://vercel.com/docs/vercel-blob)
- [Firmar direcciones Blob](https://vercel.com/changelog/signed-urls-are-now-available-for-vercel-blob)
- [Seguridad de Blob](https://vercel.com/docs/vercel-blob/security)
- [Consumo y costos](https://vercel.com/docs/vercel-blob/usage-and-pricing)

## Navega360 V4.3 — Música ambiental automática y en bucle

- Al entrar al **visor público**, se intenta iniciar inmediatamente la música de fondo, con `loop` activado.
- El audio **no se reinicia al cambiar de escena** y vuelve a comenzar al terminar la pista.
- Si el navegador impide la reproducción automática con sonido, el visitante verá un aviso discreto para **activar música** y también se intentará al primer toque/clic sobre el recorrido.
- El visitante conserva el control para **pausar o reanudar** la música. Pausarla voluntariamente impide el reinicio automático en otros clics.
- En **Vista previa** del editor la música también se inicia al abrir la vista y sigue en bucle hasta cerrarla o pausarla.
- No se modificaron la conexión con Vercel Blob, la contraseña de publicación ni las fotografías/hotspots. Si Blob continúa fallando, esta mejora musical no corregirá ese error por sí sola.
- Vuelve a publicar el recorrido cuando el almacenamiento esté funcionando para que los visitantes escuchen la música con esta funcionalidad.


## Novedad V4.5 — Reemplazar fotografía sin perder hotspots

- Cada escena muestra un botón **↻ Cambiar foto** directamente bajo su nombre en el panel izquierdo. Alternativamente, selecciona una escena y pulsa **↻ Reemplazar foto** sobre el visor central o en el panel derecho.
- Esta acción **no elimina ni crea una escena**. Conserva el mismo `scene.id`, su lugar en el recorrido, el título, el tipo de imagen, las coordenadas y contenido de **todos** los hotspots (`yaw`, `pitch` o `x`, `y`), sus íconos personalizados y los enlaces de otras escenas que apuntan a ella.
- Solo se cambia el archivo de la imagen (`assetId`) y su nombre original. La selección de archivo queda asociada a la escena que pulsaste, aunque cambies de escena antes de terminar la selección.
- Se valida y guarda el archivo nuevo antes de borrar la referencia al anterior del almacenamiento local. Si falla la lectura o el guardado, se mantiene la fotografía anterior.
- Para escenas 360° conviene reemplazar por otra panorámica equirectangular 2:1 tomada desde un lugar y orientación equivalentes; de lo contrario se conservan las coordenadas, pero quizá debas recolocar algún hotspot visualmente.
- Después de reemplazar una fotografía, pulsa **☁ Publicar enlace → Guardar y actualizar recorrido en línea** para subir el archivo a Vercel Blob y actualizar el enlace de los visitantes. Esto no elimina automáticamente de Blob la imagen antigua.
- **Nunca uses «Eliminar» para sustituir una foto**, pues eso borra también los puntos de esa escena.
