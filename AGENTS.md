# AGENTS.md — Buschedule

App familiar (PWA estática) con horarios de urbano e interurbano de San Fernando (Cádiz) y Cercanías C1. Usuarios: iOS y Android. Lee también `README.md`.

## Reglas del proyecto
- **No hagas commit, push ni publicación sin que el usuario lo pida.**
- Al cambiar algo que afecte al uso o al mantenimiento, actualiza antes `README.md` y este archivo.
- Idioma de la app, comentarios y documentación: **español**. Interfaz pensada para personas mayores: letra grande, botones grandes, pocas pantallas.
- **Sin emojis** en la app, el README, el CHANGELOG ni las notas de release (preferencia del usuario: aspecto profesional). Los iconos son SVG propios definidos en `ICONS` de `docs/app.js` (trazo 1,8 en rejilla de 24, `currentColor`); para uno nuevo, añádelo ahí y úsalo con `icon(nombre, tamaño)`.
- Sin frameworks ni paso de compilación en `docs/`: HTML/CSS/JS plano. Todo texto que venga de fuentes externas se inserta con `textContent` (helper `h()`), nunca con `innerHTML` (la única excepción es el marcado SVG estático de `icon()`).

## Versiones y releases
- Versionado SemVer; cada versión tiene su entrada en `CHANGELOG.md` (formato Keep a Changelog, en español) y una release de GitHub con tag `vX.Y.Z` y las mismas notas.
- Al publicar: actualizar `CHANGELOG.md` → commit → `git tag -a vX.Y.Z` → `git push --follow-tags` → `gh release create vX.Y.Z --notes-file …`.
- Las capturas del README están en `assets/screenshots/` (móvil 375×812); si cambia mucho la interfaz, rehacerlas.

## Estilo visual
Basado en la referencia **Monzo** de `E:\Documentos\013 CLAUDE\DESIGNS MD\refero-styles\monzo-e8a1d114.md` (lienzo menta `#f2f8f3`, tarjetas blancas, botones en píldora, un coral de acento). Adaptaciones por accesibilidad: coral oscurecido (`#d63a2c`) para que el texto blanco tenga contraste, texto secundario más oscuro que el de la referencia, sin el interletrado negativo de Monzo, y colores por transporte (verde/naranja/azul) solo como identificador. Hay tema oscuro automático y selector Auto/Claro/Oscuro (ver «Tema e inicio»). Si se cambia el estilo, mantener contraste ≥ 4,5:1 y objetivos táctiles ≥ 48 px.

## Arquitectura
- `scripts/build_data.py` (Python 3.12, único requisito `pdfplumber`) lee `config/sources.json` + `config/holidays.json` y escribe `docs/data/schedules.json`. Cada red se construye de forma independiente; si falla se conservan los datos antiguos y el proceso devuelve código 1.
- `docs/app.js` es la app. Estado en la URL: tren `#/t/tren/<origen>/<destino>`; urbano e interurbano `#/t/<red>/<línea>/<sentido 0|1>` (p. ej. `#/t/interurbano/M-010/1`). Favoritos en `localStorage` (`buschedule.favs.v1`): tren `{net,from,to}`, bus `{net,line,dir}`; `migrateFavs()` convierte los favoritos antiguos de bus (`from/to`). No hay selector de día/hora: solo Hoy y Mañana.
- **Navegación (v1.4.0):** barra inferior de cuatro pestañas fuera de `#app` (`pintarBarra()`, lista `PESTANAS`; Inicio `#/`, Buscar `#/buscar`, Festivos `#/festivos`, Novedades `#/novedades`; dentro de un horario `#/t/…` sigue marcada Buscar). Inicio solo lleva frase, tiempo y favoritos; `renderFind()` lista los transportes; el pie (`footer()`: actualizar, fuentes, versión) solo está en Novedades. `volver()` usa `history.back()` si ya se navegó dentro de la app (`navInterna`) y si no va a Buscar. **Cabecera fija:** `.top` es `position: sticky` y `revisarCabecera()` pone `body.compacta` al pasar de 56 px de scroll (y la quita por debajo de 8 px, para que no parpadee); no actúa con una hoja abierta (`body.bloqueado`). **Maquetación:** el hueco de la barra va como `padding-bottom` de `#app` (con `min-height: 100dvh`), nunca en `body`: así las pantallas cortas no tienen scroll de sobra. La barra de scroll está oculta y `overscroll-behavior-y: none` evita el rebote. Si se añade una pantalla nueva: ruta en `route()`, vista en `render()` y pestaña en `PESTANAS`.
- **Tema e inicio (v1.5.0):** `docs/tema.js` se carga en `<head>` antes de dibujar: lee `buschedule.tema` (`auto`/`claro`/`oscuro`), pone `data-tema` en `<html>` y ajusta `theme-color`; en `styles.css` las variables oscuras están duplicadas (`@media … :root:not([data-tema="claro"])` y `:root[data-tema="oscuro"]`): si cambias una, cambia las dos. El selector (`selectorApariencia()`) está en `footer()` (Novedades). **Animación de inicio:** `#inicio` está en `index.html` con el icono en SVG (misma geometría que `scripts/make_icons.py`; si cambia el icono, actualizar ambos), una vez por sesión (`sessionStorage` `buschedule.inicio`), se retira en `retirarInicio()` al final de `app.js`. `scripts/generar_inicio.py` (solo biblioteca estándar) genera `docs/inicio/*.png` y los `apple-touch-startup-image` de `index.html`; los colores deben coincidir con `--bg` claro/oscuro; ejecutarlo si salen iPhone nuevos. `tema.js` va en `SHELL` del service worker.
- **Tiempo (cabecera de inicio):** `loadTiempo()` pide el tiempo actual a Open-Meteo (`TIEMPO_URL`, coordenadas fijas de San Fernando, sin clave); es **la única petición a un servicio de terceros** de la app (el resto es del mismo origen), así que si se cambia o se añaden más hay que actualizar README, `documentacion/seguridad.md` y el `connect-src` de la política de `index.html`. Caché en `localStorage` (`buschedule.tiempo.v1`); no repite antes de 15 min y se oculta con más de 3 h sin datos. Si falla, la app funciona igual sin el bloque. Iconos propios en `ICONS` (`sun`, `moon`, `partly`, `cloud`, `rain`, `storm`, `snow`, `fog`, `wind`); mapeo de códigos WMO en `tiempoInfo()`. Levante = viento de 45° a 135°, poniente = 225° a 315°.
- **Frase del día:** `docs/data/frases.json` es un objeto `{fecha ISO: frase}` editado a mano (no lo genera el script), con una frase por día del 2026-12-18 al 2027-12-31. `fraseDeHoy()` usa la de la fecha; fuera de rango repite las existentes en orden. **Pendiente:** antes de que acabe 2027, escribir las frases de 2028 (tono: mezcla de motivación, humor y Cádiz; sin emojis; frases propias o refranes populares, no citas con derechos). Se oculta por día con `localStorage` (`buschedule.frase.oculta`). El texto se inserta con `textContent` como todo lo demás.
- **Aviso de novedades y pantalla Novedades:** objeto `NOVEDADES` en `docs/app.js` (una entrada por versión; **sin entrada no hay aviso**), `mostrarNovedades()` (hoja `abrirHoja()`, última versión vista en `buschedule.version.vista`) y `renderNews()` (ruta `#/novedades`, botón en Inicio). **Arrastrar para actualizar:** `iniciarArrastrarParaActualizar()`. **Recarga aplazada** si hay hoja o desplegable abiertos (`hayFormularioAbierto()`, `recargaPendiente`). **Robustez:** `leerLocal`/`escribirLocal` (nunca lanzan error; usar siempre estas, no `localStorage` directo) y `avisarFallo()`. Detalle en `documentacion/actualizaciones.md`.
- **Seguridad (CSP):** `index.html` lleva una política que solo permite el propio sitio y `https://api.open-meteo.com` (`connect-src`). Por eso: nada de `<script>`/`<style>` en el HTML ni `style=""`/`onclick=""` en el marcado ni `setAttribute('style', ...)` (`h()` aplica `style:` con `aplicarEstilo()`). Si se añade otro servicio externo hay que ampliar la política a propósito. Detalle en `documentacion/seguridad.md`.
- `docs/sw.js` (service worker): **red primero** para todo (con `cache: 'no-cache'` y 4 s de límite) y la copia guardada solo como respaldo sin conexión. `app.js` (`registerWorker`) comprueba si hay versión nueva en cada apertura y se recarga sola al activarse. **En cada versión nueva sube `CACHE` en `sw.js` y `APP_VERSION` en `app.js`** (se muestra en el pie), añade su entrada en `NOVEDADES` (`app.js`) y en el CHANGELOG. Motivo: con la estrategia anterior (caché primero) el iPhone se quedaba con la versión antigua.
- `.github/workflows/update-data.yml`: ejecuta el script cada día y hace commit de `docs/data/schedules.json` si cambia.

## Modelo de datos (`schedules.json`)
`networks[] → lines[] → blocks[] (from = fecha desde la que rige) → dirs[] (stops = ids en orden, trips[])`.
- Hora = **minutos desde medianoche** del día de servicio; pueden superar 1440 (viajes que pasan de medianoche).
- Viaje de autobús: `{w:["wd"|"sat"|"sun"], t:[min|null por parada], n?:nota}`. Festivo = `sun`.
- Viaje de tren: `{s:<service_id>, a:[llegadas], d:[salidas]}`; `services` mapea `service_id → fechas ISO` (el GTFS de Renfe solo cubre ~30 días).
- Urbano: `stops` solo tiene las 2 cabeceras; `t=[salida, null]`, la llegada es desconocida (decisión del usuario: solo salidas desde cabeceras).

## Particularidades de las fuentes (no las redescubras)
- Renfe: el GTFS usa ids `31T…` para Cádiz, línea `C1`. Estaciones: `51406` San Fernando-Bahía Sur, `51400` El Puerto de Santa María (`51417` Valdelagrana, que el usuario NO usa). Algunos nombres vienen con codificación Latin-1.
- Consorcio: `horarios_lineas_tabla.php?from=1&linea=N` (M-010 → 2, M-011 → 3). Frecuencias: `L-V, L-S, L-D, S, D, S-D-F`. Si aparece una frecuencia nueva el script falla a propósito.
- Urbano: la web enlaza los PDF con el texto "HORARIOS EN VIGOR" (orden = línea 1, línea 2). El PDF tiene 6 columnas "SALIDAS DE …" (laborables/sábados/domingos × 2 cabeceras); se asignan por posición con `pdfplumber`. Las salidas con recuadro azul son recorridos especiales (Villa Pepi/Factoría).
- Los festivos están en `config/holidays.json`: `dates` (fechas), `names` (nombre por fecha) y `pendientes` (texto de aviso; vacío = nada pendiente). Se mantienen a mano; la app los lista en la vista `#/festivos` y avisa si `pendientes` no está vacío. **Pendiente:** festivos locales de San Fernando 2027 — el usuario te recordará que los busques (BOJA / web del Ayuntamiento).

## Comandos
```powershell
.venv\Scripts\python scripts\build_data.py
python -m http.server 8765 --directory docs
```
`.claude/launch.json` ya define el servidor de previsualización `buschedule-web` (puerto 8765).
