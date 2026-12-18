# Changelog

Todos los cambios relevantes de este proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).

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

[1.0.1]: https://github.com/Azucarete/buschedule/releases/tag/v1.0.1
[1.0.0]: https://github.com/Azucarete/buschedule/releases/tag/v1.0.0
