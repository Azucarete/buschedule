# Changelog

Todos los cambios relevantes de este proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).

## [1.6.1] - 2026-12-21

### Corregido
- **Frase del día:** se pide a la vez que los horarios y la primera pantalla la espera hasta 1,2 s, así que sale en su sitio y no aparece de golpe empujando el resto. Con red muy lenta sale sin ella y la tarjeta entra después con un fundido.
- **Cabecera:** al hacerse pequeña o grande con el scroll ya no cambia de golpe: padding, letra, iconos, subtítulo y viento se animan juntos (0,4 s, curva `--suave`).

## [1.6.0] - 2026-12-21

### Cambiado
- El cuarto botón de la barra pasa de **Novedades** a **Más**. Dentro hay una fila para ver las Novedades, el selector de apariencia (Auto, Claro, Oscuro) y el pie (buscar actualización, fuentes y versión), con sitio para futuros botones.
- Novedades se abre desde Más, lleva botón de volver a Más y ya no lleva pie; la pestaña Más queda marcada también dentro de Novedades.

## [1.5.0] - 2026-12-21

### Añadido
- **Animación de inicio:** al abrir la app de cero sale el icono y el nombre y se desvanece para mostrar el inicio (una vez por sesión; no sale con «reducir movimiento»). El icono va dibujado en el propio HTML. En iPhone, pantalla de arranque del color de la app para todos los modelos (`scripts/generar_inicio.py`, carpeta `docs/inicio/`).
- **Selector de apariencia** (Auto, Claro, Oscuro) en Novedades; se recuerda la elección (`buschedule.tema`). `docs/tema.js` aplica el tema antes de dibujar, sin parpadeo, y ajusta el color de la barra del navegador.

## [1.4.1] - 2026-12-20

### Corregido
- Las pantallas cortas ya no se desplazan de más: el hueco de la barra inferior (80 px) se sumaba a la altura de la pantalla y siempre había algo de scroll. Ahora ese hueco va dentro de `#app`, que mide justo la pantalla.
- Se oculta la **barra de desplazamiento** y se evita el rebote al llegar al final.

## [1.4.0] - 2026-12-20

### Añadido
- **Barra de botones abajo** con cuatro secciones: **Inicio**, **Buscar**, **Festivos** y **Novedades**. La sección activa queda marcada (dentro de un horario sigue marcado Buscar) y Festivos muestra un punto de aviso mientras falten festivos por cargar.
- **Pantalla Buscar** con los tres transportes (antes estaban en Inicio).
- **Cabecera fija:** se queda arriba al hacer scroll y se hace más pequeña (solo título, y el tiempo reducido a icono y temperatura). El título dice en qué pantalla estás.

### Cambiado
- **Inicio** queda solo con la frase del día, el tiempo y los trayectos guardados; si no hay ninguno, un botón grande "Buscar un trayecto".
- El pie (Buscar actualización, fuentes y versión) pasa a **Novedades**; Festivos y los horarios ya no llevan pie.
- "Volver" en un horario regresa a la pantalla de la que se venía (Inicio o Buscar).

## [1.3.0] - 2026-12-20

### Añadido
- **Aviso de novedades:** la primera vez que se abre una versión nueva sale una hoja "Buschedule se ha actualizado" con los cambios (todos, si se saltaron varias versiones) y un botón "Entendido".
- **Pantalla Novedades** (en Inicio, bajo "La aplicación") con el historial completo de cambios.
- **Arrastrar hacia abajo para actualizar:** con la pantalla arriba del todo, busca una versión nueva, vuelve a leer los horarios y el tiempo y avisa ("Todo al día", "Horarios actualizados", "Instalando la versión nueva" o "Sin conexión").
- Aviso en rojo si el móvil no deja guardar los trayectos favoritos, y aviso discreto (como mucho cada 10 s) si algo falla de forma inesperada.
- **Política de seguridad de contenido** y `referrer` sin envío: la app solo carga lo suyo y se conecta únicamente a `api.open-meteo.com` (el tiempo). Documentación en `documentacion/`.

### Cambiado
- Si llega una versión nueva con un desplegable o la hoja abiertos, la recarga automática espera a que se cierren (para no perder lo que se estaba haciendo).
- El service worker solo guarda en la caché respuestas propias y correctas.
- El pie dice "Versión X.Y.Z"; los botones Hoy / Mañana miden 48 px.
- Los estilos dinámicos se aplican por código (`style.setProperty`) en lugar de atributos `style`, necesario para la nueva política.

## [1.2.0] - 2026-12-18

### Añadido
- **Frase del día** en la parte superior de la pantalla de inicio: una frase distinta cada día (mezcla de motivación, humor y guiños a Cádiz), con la misma para todos. Hay frases para cada día hasta el 31 de diciembre de 2027; después se repiten en orden.
- Botón para **ocultar la frase** el resto del día (vuelve a aparecer al día siguiente).
- **El tiempo en San Fernando** a la derecha de la cabecera: icono según el cielo (despejado, nublado, lluvia, tormenta, niebla...), temperatura y viento en km/h, con "Levante" o "Poniente" cuando sopla de esas direcciones. Datos de [Open-Meteo](https://open-meteo.com/) (sin cuenta ni clave); solo se envían unas coordenadas fijas de San Fernando, nada del usuario. Se renueva como mucho cada 15 minutos y, sin conexión, se oculta si tiene más de 3 horas.
- Las frases van dentro de la propia app (`docs/data/frases.json`): funcionan sin conexión y no se consulta ningún servicio externo.

## [1.1.0] - 2026-12-18

### Cambiado
- **Urbano e interurbano:** ahora se elige la **línea** (Línea 1 / Línea 2, M-010 / M-011) y el sentido se muestra de cabecera a cabecera; **Invertir** da la vuelta al sentido. Se ven solo las próximas salidas de la cabecera (y, en el interurbano, la hora de llegada al final).
- "Otro día u hora" se sustituye por **Hoy / Mañana**: hoy, las próximas salidas; mañana, el horario completo del día siguiente, para planificar.
- Los favoritos de bus guardan línea y sentido. Los guardados con el sistema anterior se convierten solos al abrir la app.
- El tren mantiene la elección de estación de origen y destino.

### Añadido
- Aviso de festivo (horario de domingo) en el día que se está viendo, en urbano e interurbano.

## [1.0.3] - 2026-12-18

### Corregido
- En "Otro día u hora", la fecha y la hora quedan **centradas en horizontal y en vertical** dentro de sus cajas.

## [1.0.2] - 2026-12-18

### Corregido
- La app instalada en el móvil podía seguir mostrando una versión anterior aunque ya hubiera una nueva. Ahora **comprueba si hay versión nueva cada vez que se abre**, descarga siempre la más reciente cuando hay conexión (y usa la última guardada si no la hay) y **se recarga sola** al terminar de actualizarse.

### Añadido
- El pie de página muestra el **número de versión** de la app.

### Cambiado
- Al volver a la app desde segundo plano, los horarios se comprueban en silencio: solo se avisa si han cambiado.

## [1.0.1] - 2026-12-18

### Corregido
- Las cajas de **Día** y **Hora** de "Otro día u hora" ya no se salen ni se pisan en iPhone (y en móviles estrechos se apilan una sobre otra).

### Cambiado
- Aspecto más profesional: los emojis se sustituyen por un **juego de iconos SVG propio** (autobús urbano, autobús interurbano, tren, calendario, flechas, estrella, aviso), con el mismo trazo y el color de cada transporte.
- El pie de página (fechas de actualización, fuentes y botón **Buscar actualización**) aparece centrado.
- README y notas de la release sin emojis.

## [1.0.0] - 2026-12-18

Primera versión publicada.

### Añadido
- **App web instalable (PWA)** para iPhone y Android, con funcionamiento sin conexión.
- **Tren:** Cercanías C1 con todas las estaciones; San Fernando-Bahía Sur ↔ El Puerto de Santa María como trayecto favorito por defecto.
- **Interurbano San Fernando – Cádiz** (M-010 y M-011) con hora en cada parada y elección de parada de salida y de llegada.
- **Urbano de San Fernando** (líneas 1 y 2) con las salidas desde las cabeceras; marca las salidas con recorrido especial.
- Trayectos favoritos con las próximas 3 salidas en la pantalla de inicio, botón para invertir el sentido y consulta para otro día u hora.
- Sección **Festivos** con los días cargados y aviso de los pendientes (festivos locales de San Fernando 2027).
- Tema claro y oscuro automático, con estilo de letra y botones grandes.
- Script `scripts/build_data.py` que descarga y convierte los horarios oficiales (GTFS de Renfe, tablas del Consorcio y PDFs del operador urbano).
- Tarea diaria de GitHub Actions que actualiza los horarios, conserva los datos anteriores si una fuente falla y avisa por correo.

### Conocido
- El GTFS de Renfe cubre unas 4 semanas; se renueva cada día con la tarea automática.
- Línea 1 del urbano: en domingos y festivos con el Centro Comercial abierto hay salidas extra que solo constan en el PDF oficial.
- Faltan los 2 festivos locales de San Fernando de 2027 (aún no publicados).

[1.6.1]: https://github.com/Azucarete/buschedule/releases/tag/v1.6.1
[1.6.0]: https://github.com/Azucarete/buschedule/releases/tag/v1.6.0
[1.5.0]: https://github.com/Azucarete/buschedule/releases/tag/v1.5.0
[1.4.1]: https://github.com/Azucarete/buschedule/releases/tag/v1.4.1
[1.4.0]: https://github.com/Azucarete/buschedule/releases/tag/v1.4.0
[1.3.0]: https://github.com/Azucarete/buschedule/releases/tag/v1.3.0
[1.2.0]: https://github.com/Azucarete/buschedule/releases/tag/v1.2.0
[1.1.0]: https://github.com/Azucarete/buschedule/releases/tag/v1.1.0
[1.0.3]: https://github.com/Azucarete/buschedule/releases/tag/v1.0.3
[1.0.2]: https://github.com/Azucarete/buschedule/releases/tag/v1.0.2
[1.0.1]: https://github.com/Azucarete/buschedule/releases/tag/v1.0.1
[1.0.0]: https://github.com/Azucarete/buschedule/releases/tag/v1.0.0
