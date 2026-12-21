# Seguridad

Buschedule es una web estática sin cuentas, servidor ni datos personales. Lo único del usuario son sus trayectos favoritos y unas preferencias (apariencia, frase oculta, última versión vista), guardados en el propio móvil.

## Política de seguridad de contenido
`docs/index.html` declara (en una etiqueta `meta`, porque GitHub Pages no deja poner cabeceras):

`default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; manifest-src 'self'; worker-src 'self'; connect-src 'self' https://api.open-meteo.com; base-uri 'none'; form-action 'none'`

- **Único origen externo:** `https://api.open-meteo.com` en `connect-src`, para el tiempo. Los horarios (Renfe, Consorcio, operador urbano) los descarga la tarea diaria de GitHub y llegan en `data/schedules.json`, del propio sitio: la app no se conecta a ellos. Si algún día se añade otro servicio externo, hay que ampliar la política a propósito (y actualizar README y AGENTS.md).
- Nada de `<script>` ni `<style>` en `index.html`, ni `style="..."` ni `onclick="..."` en el marcado, ni `eval`. Los estilos dinámicos se aplican con `el.style.setProperty(...)`, que sí está permitido: `h()` convierte `style: 'a:b;c:d'` con `aplicarEstilo()`. No usar `setAttribute('style', ...)` (lo bloquea la política). No aflojar con `unsafe-inline`.
- `<meta name="referrer" content="no-referrer">`.
- No se puede poner `frame-ancestors` (solo funciona como cabecera).
- Comprobado en local: un script en línea, una imagen externa, una petición externa y un atributo `style` quedan bloqueados y registran la violación; el tiempo de Open-Meteo y los estilos de la app funcionan.

## Textos y almacenamiento
- `docs/tema.js` lee la apariencia de `localStorage` antes de que cargue `app.js`, dentro de `try/catch` y validando el valor contra una lista; es la única lectura que no pasa por `leerLocal`.
- Todo texto variable se inserta con `textContent` (helper `h()`); la única excepción es el SVG fijo de `icon()`.
- `leerLocal` / `escribirLocal` nunca lanzan error. Si no se pueden guardar los favoritos sale un aviso en rojo. Los fallos inesperados (`error`, `unhandledrejection`) salen como aviso discreto, como máximo cada 10 s.
- El service worker solo atiende GET del mismo origen y solo guarda respuestas propias y correctas.

## Cómo repetir la revisión
1. `git grep -nE "innerHTML|insertAdjacentHTML|outerHTML|eval\(|new Function|document.write|setAttribute\('style'" docs/*.js`: solo debe salir el `innerHTML` de `icon()`.
2. En el navegador: crear un `<script>` o una imagen externa desde la consola debe quedar bloqueado (evento `securitypolicyviolation`).
3. Sustituir `Storage.prototype.setItem` por una función que lance error y comprobar que sale el aviso rojo.
