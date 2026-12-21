# Cómo se actualiza la app en el móvil

(Está en `documentacion/` y no en `docs/` porque `docs/` es la carpeta que se publica en la web.)
Se comparte el sistema con DailySil (`D:\Proyectos CLAUDE\DailySil`): las dos apps se copian las mejoras.

## Cómo funciona
1. El **service worker** (`docs/sw.js`) guarda una copia de la app para que abra sin conexión.
2. Para cada archivo pide **primero a internet** (saltándose la caché del navegador) y espera 4 s como máximo. Si no responde, usa la copia guardada. Solo guarda en la caché respuestas propias y correctas (`res.ok` y `res.type === 'basic'`).
3. Se registra con `updateViaCache: 'none'` (el propio `sw.js` nunca se queda viejo), con `skipWaiting` y `clients.claim`.
4. Al abrir la app y cada vez que vuelve a primer plano se llama a `reg.update()`.
5. Cuando se activa una versión nueva (`controllerchange`) la app se **recarga sola**, salvo en la primera instalación.
6. **Recarga aplazada:** si en ese momento hay una hoja abierta o un desplegable/campo en uso (`hayFormularioAbierto()`), no se recarga; queda `recargaPendiente` y se recarga al salir de ahí (`focusout`, `change`, cambio de pantalla o de app) o al cerrar la hoja.

## Aviso de novedades
- `NOVEDADES` (en `docs/app.js`) tiene una entrada por versión, en frases sencillas. **Cada versión debe añadir la suya**, aunque sea un arreglo pequeño: sin entrada no hay aviso.
- La primera vez que se abre una versión nueva, `mostrarNovedades()` enseña una hoja «Buschedule se ha actualizado» con los cambios y el botón «Entendido». La última versión vista se guarda en `localStorage` (`buschedule.version.vista`). Si se saltaron varias versiones, se muestran todas.
- En una instalación nueva (sin versión vista) solo sale la entrada de la versión actual.
- La pantalla **Novedades** (`#/novedades`, se abre desde la pestaña **Más**; el pie con «Buscar actualización», las fuentes y la versión está en Más) muestra todo el historial. No cambia la versión «vista».

## Arrastrar hacia abajo para actualizar
Con la pantalla arriba del todo, arrastrar hacia abajo (umbral: unos 96 px de dedo, el movimiento visible es la mitad) busca versión nueva (`registro.update()`), vuelve a leer los horarios y el tiempo y avisa: «Todo al día», «Horarios actualizados», «Instalando la versión nueva» o «Sin conexión». El arrastre se mide desde que el dedo está sobre la pantalla ya arriba (vale tras un deslizamiento largo). No actúa con una hoja o un desplegable abiertos. Código: `iniciarArrastrarParaActualizar()`. Se mueve todo `#app` (cabecera incluida) con `transform`; por eso la barra inferior está **fuera** de `#app` (si no, un `position: fixed` dentro de un elemento con `transform` se movería con él).

## En cada versión nueva
1. Subir `APP_VERSION` en `docs/app.js` **y** `CACHE` en `docs/sw.js` (si `CACHE` no cambia, el iPhone no recoge la versión nueva).
2. Añadir su entrada en `NOVEDADES` (`docs/app.js`).
3. Añadir su entrada en `CHANGELOG.md`.
4. Si cambia la lista `SHELL` del service worker, ajustarla.

## Datos del usuario
Los trayectos favoritos están en `localStorage` (`buschedule.favs.v1`), junto con la apariencia, la frase oculta y la versión vista (lista completa de claves en AGENTS.md). Una actualización reemplaza el código, no los datos. Si una versión cambia su forma, escribir una migración (como `migrateFavs()`).

## Si la publicación en GitHub Pages falla
Con «No artifacts named github-pages» o «Multiple artifacts»: **no** usar `gh run rerun --failed`. Esperar unos segundos y lanzar una ejecución nueva (`gh workflow run <workflow> --ref main`), y comprobar después que la web sirve la versión nueva (`APP_VERSION` en `app.js` y `CACHE` en `sw.js`). (Buschedule publica `docs/` desde la rama `main` con el Pages integrado de GitHub; si ahí falla, revisar la pestaña Actions.)

## Pruebas
El navegador integrado de Claude no registra service workers en webs externas: probar en local (`python -m http.server 8765 --directory docs`, en `localhost` sí funciona) y confirmar en el iPhone que la actualización llega sola.
