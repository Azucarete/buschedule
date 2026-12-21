<div align="center">

<img src="docs/icons/icon-192.png" width="96" alt="Icono de Buschedule">

# Buschedule

**Horarios de autobús urbano, interurbano y Cercanías en la Bahía de Cádiz, en una app sencilla para toda la familia.**

[![Horarios actualizados](https://github.com/Azucarete/buschedule/actions/workflows/update-data.yml/badge.svg)](https://github.com/Azucarete/buschedule/actions/workflows/update-data.yml)
[![Web](https://img.shields.io/badge/web-azucarete.github.io%2Fbuschedule-112231?logo=githubpages&logoColor=white)](https://azucarete.github.io/buschedule/)
[![PWA](https://img.shields.io/badge/PWA-iOS%20%26%20Android-d63a2c)](#instalar-en-el-móvil)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-1f8a4c)](LICENSE)
[![Versión](https://img.shields.io/github/v/release/Azucarete/buschedule?color=2a6fdb)](https://github.com/Azucarete/buschedule/releases)

[**Abrir la app**](https://azucarete.github.io/buschedule/)

</div>

---

## Qué es

Una app web instalable (PWA) que funciona igual en **iPhone y Android**, sin tiendas de aplicaciones, sin cuentas y **sin conexión**. Está pensada para consultar rápido los transportes que se usan a diario en San Fernando (Cádiz): letra grande, botones grandes y pocas pantallas.

| Transporte | Qué muestra |
|---|---|
| **Urbano de San Fernando** (líneas 1 y 2) | Eliges línea y sentido; salidas desde la cabecera |
| **Interurbano San Fernando – Cádiz** (M-010 y M-011) | Eliges línea y sentido; salida de la cabecera y llegada al final |
| **Cercanías C1** (Cádiz – Jerez) | Todas las estaciones; por defecto **San Fernando-Bahía Sur – El Puerto de Santa María** |

## Capturas

<div align="center">
<table>
<tr>
<td align="center" valign="top"><img src="assets/screenshots/01-inicio-v2.jpg" width="170" alt="Pantalla de inicio con trayectos favoritos"><br><sub><b>Inicio</b><br>Solo tus trayectos guardados</sub></td>
<td align="center" valign="top"><img src="assets/screenshots/02-interurbano-v2.jpg" width="170" alt="Búsqueda en el interurbano"><br><sub><b>Interurbano</b><br>Línea y sentido</sub></td>
<td align="center" valign="top"><img src="assets/screenshots/03-urbano-v2.jpg" width="170" alt="Búsqueda en el urbano"><br><sub><b>Urbano</b><br>Línea y sentido</sub></td>
<td align="center" valign="top"><img src="assets/screenshots/04-festivos-v2.jpg" width="170" alt="Sección de festivos"><br><sub><b>Festivos</b><br>Días con horario de domingo</sub></td>
<td align="center" valign="top"><img src="assets/screenshots/05-mas-v2.jpg" width="170" alt="Pantalla Más con novedades y apariencia"><br><sub><b>Más</b><br>Novedades y apariencia</sub></td>
</tr>
</table>
</div>

## Funciones

- **Navegación:** barra de cuatro botones abajo (**Inicio**, **Buscar**, **Festivos**, **Más**) y cabecera fija que se hace más pequeña al bajar, para saber siempre en qué pantalla estás.
- **El tiempo:** icono, temperatura y viento de San Fernando a la derecha de la cabecera (con Levante / Poniente). Datos de Open-Meteo.
- **Frase del día:** una frase breve cada día en la parte superior de **Inicio**, con botón para ocultarla. Van incluidas en la app, sin conexión a servicios externos.
- **Mis trayectos:** guarda tus recorridos habituales y ve las **próximas 3 salidas** nada más abrir la app.
- **Línea y sentido (bus):** elige la línea (L1/L2, M-010/M-011) y el botón **Invertir** da la vuelta al sentido. En el tren eliges estación de origen y de destino.
- **Hoy y Mañana:** las próximas salidas de hoy, o el horario completo de mañana para planificar.
- **Festivos:** autobuses con horario de domingo en los días festivos, con la lista a la vista y aviso de los que faltan por cargar.
- **Sin conexión:** guarda los últimos horarios en el móvil.
- **Se actualiza sola:** al abrirla busca versión nueva, avisa de las novedades (y quedan en **Más**, Novedades) y se puede arrastrar la pantalla hacia abajo para actualizar a mano. Ver [documentacion/actualizaciones.md](documentacion/actualizaciones.md).
- **Siempre al día:** una tarea automática actualiza los horarios cada día.
- **Tema claro y oscuro:** automático por defecto, o fijado a mano (Auto, Claro, Oscuro) desde **Más**. Iconos propios en SVG.
- **Pantalla de inicio animada** con el icono y el nombre al abrir la app.

## Instalar en el móvil

<img src="assets/qr-app.png" width="140" align="right" alt="Código QR de la app">

Abre la app con el enlace o escaneando el QR y añádela a la pantalla de inicio:

- **iPhone (Safari):** botón *Compartir*, después **Añadir a pantalla de inicio**.
- **Android (Chrome):** menú de los tres puntos, después **Instalar aplicación** (o *Añadir a pantalla de inicio*).

Enlace: **https://azucarete.github.io/buschedule/**

<br clear="right">

## Cómo funciona

```mermaid
flowchart LR
    R["Renfe<br/>GTFS abierto"] --> S
    C["Consorcio Bahía de Cádiz<br/>tablas web"] --> S
    U["Tranvía de Cádiz a San Fernando<br/>PDF de horarios"] --> S
    S["scripts/build_data.py"] --> J[("docs/data/schedules.json")]
    G["GitHub Actions<br/>cada día"] -. ejecuta .-> S
    J --> A["docs/ · PWA"]
    A --> M["Móviles de la familia"]
```

- Es una **web estática**: HTML, CSS y JavaScript sin dependencias ni paso de compilación, alojada en GitHub Pages.
- Un script de Python convierte las tres fuentes en un único JSON. Cada transporte se procesa por separado: **si una fuente falla o cambia de formato, se conservan los datos anteriores de ese transporte** y la tarea termina en rojo (GitHub avisa por correo).
- Un *service worker* hace que la app abra al instante y funcione sin cobertura.
- **Seguridad:** política de seguridad de contenido; la app solo se conecta a su propio sitio y a Open-Meteo (el tiempo). Ver [documentacion/seguridad.md](documentacion/seguridad.md).

### Fuentes de datos

| Transporte | Fuente | Formato |
|---|---|---|
| Tren | [Renfe, datos abiertos](https://datos.gob.es/es/catalogo/ea0003337-horarios-cercanias1) | GTFS (zip); cubre ~30 días, por eso se regenera a diario |
| Interurbano | [Portal del Consorcio de Transportes Bahía de Cádiz](https://siu.cmtbc.es/es/lineas.php) | Tablas HTML |
| Urbano | [Tranvía de Cádiz a San Fernando y Carraca](https://tranviadecadizasanfernandoycarraca.es/lineas-urbanas-de-san-fernando) | PDF de "Horarios en vigor" |
| Tiempo | [Open-Meteo](https://open-meteo.com/) | API JSON, consultada desde el móvil (no desde el script); solo coordenadas fijas de San Fernando |

## Desarrollo

```
docs/                  La app (es lo que se publica en GitHub Pages)
  data/schedules.json  Horarios generados (no editar a mano)
  data/frases.json     Frase del día, una por fecha (se edita a mano)
config/sources.json    Fuentes, líneas y estaciones
config/holidays.json   Festivos (fechas, nombres y avisos pendientes)
scripts/build_data.py  Descarga y convierte las fuentes
scripts/make_icons.py  Genera los iconos de la app instalada
.github/workflows/     Actualización diaria de los horarios
documentacion/        Cómo se actualiza la app y notas de seguridad
assets/                Capturas y QR de este README
```

Ejecutar en local (Windows / PowerShell):

```powershell
python -m venv .venv
.venv\Scripts\pip install -r scripts\requirements.txt
.venv\Scripts\python scripts\build_data.py      # regenera los horarios
python -m http.server 8765 --directory docs     # abre http://localhost:8765
```

Más detalle del modelo de datos y las particularidades de cada fuente en [AGENTS.md](AGENTS.md).

## Mantenimiento

- **Festivos:** no se actualizan solos. Cuando se publiquen los festivos locales de San Fernando de cada año (BOJA / Ayuntamiento), añadir fecha y nombre en `config/holidays.json` y quitar el texto de `pendientes`. La app avisa en **Festivos** mientras falten.
- **Urbano:** si cambia el formato de la web o de los PDF, el script falla con un mensaje claro y la app sigue con los últimos datos buenos.
- **Despliegue:** *Settings > Pages*, rama `main`, carpeta `/docs`; y *Settings > Actions > General > Workflow permissions*, **Read and write**.

## Limitaciones conocidas

- Son horarios **teóricos**, sin tiempo real ni incidencias. Ante cualquier duda, manda la web oficial del operador.
- **Urbano e interurbano:** solo se muestran las salidas desde la cabecera (y, en el interurbano, la llegada al final); no hay horas por parada intermedia.
- **Línea 1, domingos y festivos con el Centro Comercial abierto:** hay salidas extra que solo constan en el PDF oficial.
- Aún faltan los **2 festivos locales de San Fernando de 2027**.
- **Frase del día:** hay una por fecha hasta el 31 de diciembre de 2027; a partir de ahí se repiten en orden hasta que se añadan las de 2028 en `docs/data/frases.json`.

## Licencia

Código bajo licencia [MIT](LICENSE). Los datos de horarios pertenecen a sus operadores (Renfe, Consorcio de Transportes Bahía de Cádiz y Tranvía de Cádiz a San Fernando y Carraca) y se rigen por sus propias condiciones. Proyecto personal sin vinculación con ninguno de ellos.
