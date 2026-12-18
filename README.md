# Buschedule · Horarios de transporte

App web instalable (PWA) para consultar los horarios que usa la familia en la Bahía de Cádiz. Funciona igual en iPhone y Android y sin conexión.

- **Urbano de San Fernando** (líneas 1 y 2): salidas desde las cabeceras.
- **Interurbano San Fernando ↔ Cádiz** (M-010 y M-011): hora en cada parada, eligiendo dónde se sube y dónde se baja.
- **Tren Cercanías C1**: por defecto San Fernando-Bahía Sur ↔ El Puerto de Santa María (no Valdelagrana), con todas las demás estaciones disponibles.

## Cómo se usa

1. Pantalla de inicio: **Mis trayectos** muestra las próximas 3 salidas de cada trayecto guardado.
2. **Buscar un trayecto**: elige transporte, "Salgo de…" y "Voy a…". El botón **Invertir** cambia el sentido.
3. **Otro día u hora** para planificar. **Ver todas las salidas del día** muestra la lista completa.
4. **Guardar este trayecto** lo deja en la pantalla de inicio.

Instalar en el móvil (cuando esté publicada):
- **iPhone (Safari):** Compartir → *Añadir a pantalla de inicio*.
- **Android (Chrome):** menú ⋮ → *Instalar aplicación* / *Añadir a pantalla de inicio*.

## Cómo funciona

```
docs/                  La app (HTML/CSS/JS sin dependencias). Es lo que se publica.
  data/schedules.json  Horarios (generado, no editar a mano)
config/sources.json    Fuentes y líneas/estaciones que se usan
config/holidays.json   Festivos (los autobuses circulan como en domingo)
scripts/build_data.py  Descarga y convierte las fuentes → docs/data/schedules.json
scripts/make_icons.py  Genera los iconos (solo si se cambia el diseño)
.github/workflows/     Tarea diaria que ejecuta el script y guarda los cambios
```

Fuentes oficiales:

| Transporte | Fuente | Formato |
|---|---|---|
| Tren | Renfe, datos abiertos (GTFS) | zip; cubre solo ~30 días, por eso se regenera cada día |
| Interurbano | Portal del Consorcio de Transportes Bahía de Cádiz (siu.cmtbc.es) | tablas HTML |
| Urbano | Web de Tranvía de Cádiz a San Fernando y Carraca | PDF ("Horarios en vigor") |

Si una fuente falla o cambia de formato, el script **conserva los datos anteriores de ese transporte** y la tarea de GitHub termina en rojo (GitHub avisa por correo).

## Ejecutar en local

```powershell
python -m venv .venv
.venv\Scripts\pip install -r scripts\requirements.txt
.venv\Scripts\python scripts\build_data.py      # regenera los horarios
python -m http.server 8765 --directory docs     # ver la app en http://localhost:8765
```

## Publicar (GitHub Pages)

1. Subir el proyecto a un repositorio de GitHub.
2. *Settings → Pages → Deploy from a branch* → rama `main`, carpeta `/docs`.
3. *Settings → Actions → General → Workflow permissions* → **Read and write**.
4. Comprobar tras la primera ejecución diaria que Pages se republica con los datos nuevos (si no, lanzar la tarea a mano desde *Actions*).

## Mantenimiento

- **Festivos:** no se actualizan solos. Al publicarse los festivos locales de San Fernando de cada año (BOJA / Ayuntamiento), añadir fecha y nombre en `config/holidays.json` (`dates` y `names`) y quitar o editar el texto de `pendientes`. La app los muestra en **Festivos** (pantalla de inicio) y, mientras `pendientes` tenga texto, avisa de que faltan. Ahora faltan los 2 locales de 2027.
- **Urbano:** si la web cambia de formato o las cabeceras de los PDF, el script falla con un mensaje claro y la app sigue con los datos anteriores. En el urbano solo constan las salidas desde las cabeceras (así lo usa la familia: la hora de bajada se estima a partir de ahí).
- **Línea 1, sábados:** el PDF mezcla "sábados, domingos y festivos con C. Comercial abierto". La app lo trata como sábado y avisa de que en domingos y festivos con el centro comercial abierto hay que mirar el PDF.
- **Salidas marcadas (Línea 2):** las que llegan hasta/desde Villa Pepi o Factoría se marcan como "recorrido especial".

Los horarios son una ayuda: ante cualquier duda, manda la web oficial del operador.
