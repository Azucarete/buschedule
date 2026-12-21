/* Buschedule — horarios de transporte (urbano, interurbano y tren).
   Sin dependencias. Los datos vienen de data/schedules.json (generado por scripts/build_data.py). */
'use strict';

const NET_STYLE = {
  urbano: { icon: 'bus', accent: 'var(--urbano)' },
  interurbano: { icon: 'coach', accent: 'var(--interurbano)' },
  tren: { icon: 'train', accent: 'var(--tren)' },
};

/* Iconos propios: trazo uniforme de 1.8 en una rejilla de 24, color = el del texto (currentColor). */
const ICONS = {
  bus: '<rect x="4.5" y="3.5" width="15" height="14" rx="3"/><path d="M4.5 11.5h15M9 6.5h6M7.5 17.5V20M16.5 17.5V20"/><circle cx="8.3" cy="14.5" r=".9" fill="currentColor" stroke="none"/><circle cx="15.7" cy="14.5" r=".9" fill="currentColor" stroke="none"/>',
  coach: '<rect x="2.5" y="5" width="19" height="11.5" rx="2.5"/><path d="M2.5 11h19M8.8 5v6M15.2 5v6"/><circle cx="7.5" cy="17.5" r="1.9" fill="currentColor" stroke="none"/><circle cx="16.5" cy="17.5" r="1.9" fill="currentColor" stroke="none"/>',
  train: '<rect x="5.5" y="3" width="13" height="14.5" rx="4"/><path d="M5.5 10.5h13M12 3v7.5M8.5 17.5L6.5 21M15.5 17.5l2 3.5"/><circle cx="9" cy="14.2" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="14.2" r=".9" fill="currentColor" stroke="none"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  arrow: '<path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5"/>',
  swap: '<path d="M7.5 20V4M4 7.5L7.5 4 11 7.5M16.5 4v16M13 16.5l3.5 3.5 3.5-3.5"/>',
  star: '<path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 17l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  chevron: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  alert: '<path d="M12 4L2.9 19.8h18.2z"/><path d="M12 10v4.3"/><circle cx="12" cy="16.9" r=".9" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  moon: '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z"/>',
  cloud: '<path d="M7.2 18.5h9.6a3.9 3.9 0 0 0 .7-7.7 5.6 5.6 0 0 0-10.7-1A4.5 4.5 0 0 0 7.2 18.5z"/>',
  partly: '<circle cx="8" cy="8" r="2.7"/><path d="M8 2.6v1M2.6 8h1M4.2 4.2l.7.7M11.8 4.2l-.7.7"/><path d="M9.5 19.5h7.7a3.4 3.4 0 0 0 .5-6.8 4.8 4.8 0 0 0-9.2-.4 3.6 3.6 0 0 0 1 7.2z"/>',
  rain: '<path d="M7.2 14.5h9.6a3.9 3.9 0 0 0 .7-7.7 5.6 5.6 0 0 0-10.7-1 4.5 4.5 0 0 0 .4 8.7z"/><path d="M8.5 17.5l-1 2.6M12.5 17.5l-1 2.6M16.5 17.5l-1 2.6"/>',
  storm: '<path d="M7.2 14.5h9.6a3.9 3.9 0 0 0 .7-7.7 5.6 5.6 0 0 0-10.7-1 4.5 4.5 0 0 0 .4 8.7z"/><path d="M12.8 14.8l-2.6 3.8h3.2l-1.6 3.2"/>',
  snow: '<path d="M7.2 14.5h9.6a3.9 3.9 0 0 0 .7-7.7 5.6 5.6 0 0 0-10.7-1 4.5 4.5 0 0 0 .4 8.7z"/><path d="M8.5 18.5v.01M12 20.3v.01M15.5 18.5v.01"/>',
  fog: '<path d="M4 8h16M6.5 12h13M4 16h16M8 20h9"/>',
  wind: '<path d="M3 9h10.2a2.6 2.6 0 1 0-2.6-2.6M3 13h14.2a2.6 2.6 0 1 1-2.6 2.6M3 17h6"/>',
  mas: '<circle cx="5.5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17 2 2 0 0 0 1.4-3.4 2 2 0 0 1 1.4-3.4H17a3.5 3.5 0 0 0 3.5-3.5A8.5 8.5 0 0 0 12 3.5z"/><circle cx="7.8" cy="11" r=".9" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.4" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="7.6" r=".9" fill="currentColor" stroke="none"/>',
  novedades: '<path d="M12 3l2.2 5.6 5.8 2.2-5.8 2.2L12 18.6 9.8 13 4 10.8l5.8-2.2z"/><path d="M19 3.5v3M17.5 5h3M5 17.5v3M3.5 19h3"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v5h-5"/>',
  home: '<path d="M4 11.2L12 4l8 7.2V19a1.5 1.5 0 0 1-1.5 1.5h-3.8V15h-5.4v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  quote: '<path d="M10 7.5H6.2A1.7 1.7 0 0 0 4.5 9.2v3.6a1.7 1.7 0 0 0 1.7 1.7H9v.8a2.6 2.6 0 0 1-2.6 2.6M19.5 7.5h-3.8a1.7 1.7 0 0 0-1.7 1.7v3.6a1.7 1.7 0 0 0 1.7 1.7H18.5v.8a2.6 2.6 0 0 1-2.6 2.6"/>',
};
function icon(name, size = 22, filled = false) {
  const span = document.createElement('span');
  span.className = 'icon';
  span.setAttribute('aria-hidden', 'true');
  // Marcado estático y propio (nunca datos externos), por eso innerHTML es seguro aquí.
  span.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">${ICONS[name]}</svg>`;
  return span;
}
const APP_VERSION = '1.6.1'; // súbelo junto con CACHE en sw.js, NOVEDADES y el CHANGELOG
/* Qué ha cambiado en cada versión, en frases sencillas. Cada versión nueva DEBE añadir su entrada:
   sin entrada no hay aviso al actualizarse (ver docs/actualizaciones.md). */
const NOVEDADES = {
  '1.6.1': [
    'La cabecera se hace pequeña y grande con suavidad al bajar y subir la pantalla, en vez de dar un salto.',
    'La frase del día sale ya con la primera pantalla, sin aparecer de golpe un instante después.',
  ],
  '1.6.0': [
    'El botón Novedades de abajo pasa a llamarse Más. Dentro están las Novedades, la apariencia (Auto, Claro u Oscuro) y buscar actualización.',
  ],
  '1.5.0': [
    'Al abrir la app sale un momento el icono y el nombre, y luego se desvanece para mostrar el inicio.',
    'Nuevo selector de apariencia en Novedades: Auto (sigue al móvil), Claro u Oscuro. Se recuerda la elección.',
  ],
  '1.4.1': [
    'La pantalla ya no se desplaza de más cuando no hay nada debajo.',
    'Se ha quitado la barra de desplazamiento y el rebote al llegar al final.',
  ],
  '1.4.0': [
    'Nueva barra de botones abajo: Inicio, Buscar, Festivos y Novedades.',
    'Inicio queda solo con la frase del día, el tiempo y tus trayectos guardados. Para buscar uno nuevo, el botón Buscar.',
    'La cabecera se queda fija arriba y se hace más pequeña al bajar, para que sepas siempre en qué pantalla estás.',
    'Buscar actualización, las fuentes y la versión están ahora en Novedades.',
  ],
  '1.3.0': [
    'La app se actualiza con más cuidado: avisa de lo nuevo (como aquí) y puedes arrastrar la pantalla hacia abajo para buscar una versión nueva y recargar los horarios.',
    'Nueva pantalla Novedades, en Inicio, para volver a ver estos cambios cuando quieras.',
    'Si el móvil no deja guardar tus trayectos favoritos, o algo falla, ahora te lo dice en vez de quedarse parada.',
    'Más seguridad: la app solo carga lo suyo y el tiempo de Open-Meteo.',
  ],
  '1.2.0': [
    'Frase del día en Inicio, con un botón para ocultarla hasta mañana.',
    'El tiempo en San Fernando en la cabecera: temperatura, cielo y viento (levante o poniente).',
  ],
  '1.1.0': [
    'En urbano e interurbano se elige la línea y el sentido, y Invertir da la vuelta al trayecto.',
    'Hoy y Mañana sustituyen a Otro día u hora. Mañana enseña el horario completo.',
    'Aviso de festivo en el día que estás viendo.',
  ],
  '1.0.3': ['La fecha y la hora quedan bien centradas en sus cajas.'],
  '1.0.2': [
    'La app instalada se actualiza sola al abrirla y muestra su versión al final de la pantalla.',
  ],
  '1.0.1': [
    'Iconos propios en lugar de emojis y pie de página centrado.',
    'Las cajas de día y hora ya no se salen de la pantalla en móviles estrechos.',
  ],
  '1.0.0': ['Primera versión: tren, interurbano y urbano de San Fernando, con favoritos y festivos.'],
};
const VERSION_VISTA_KEY = 'buschedule.version.vista'; // última versión cuyas novedades ya se vieron
const FAVS_KEY = 'buschedule.favs.v1';
const DATA_URL = 'data/schedules.json';
const FRASES_URL = 'data/frases.json';
const FRASE_KEY = 'buschedule.frase.oculta'; // fecha (ISO) del día en que se ocultó la frase
// Tiempo actual en San Fernando (Open-Meteo, sin clave ni cuenta). Solo se envían unas coordenadas fijas, nada del usuario.
const TIEMPO_URL = 'https://api.open-meteo.com/v1/forecast?latitude=36.46&longitude=-6.2&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day&wind_speed_unit=kmh&timezone=auto';
const TIEMPO_KEY = 'buschedule.tiempo.v1';
const TIEMPO_FRESCO = 15 * 60000;  // no se vuelve a pedir antes de 15 min
const TIEMPO_MAX = 3 * 3600000;    // con más de 3 h de antigüedad se oculta (sin conexión)

/* localStorage puede fallar (bloqueado o lleno): estas dos nunca lanzan error. */
function leerLocal(clave) {
  try { return localStorage.getItem(clave); } catch (e) { return null; }
}
function escribirLocal(clave, valor) {
  try { localStorage.setItem(clave, valor); return true; } catch (e) { return false; }
}

let DATA = null;
let holidays = new Set();
let holidayNames = {};
let holidaysPending = '';
let tomorrow = false; // false = hoy · true = ver el día siguiente
let showAll = false;
let fraseTardia = false; // true solo al pintar la frase cuando llegó después de la primera pantalla (entra con fundido)
let FRASES = null; // {fecha ISO: frase}; si no carga, la tarjeta simplemente no se muestra
let TIEMPO = null; // {t, temp, code, wind, dir, day}; si no hay datos recientes, no se muestra

/* ---------------------------------------------------------------- utilidades */
const $app = document.getElementById('app');

/* Con la política de seguridad no se admiten atributos style="..."; los estilos se ponen uno a uno por código. */
function aplicarEstilo(el, texto) {
  for (const decl of String(texto).split(';')) {
    const i = decl.indexOf(':');
    if (i > 0) el.style.setProperty(decl.slice(0, i).trim(), decl.slice(i + 1).trim());
  }
}

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') aplicarEstilo(el, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'selected' || k === 'disabled') el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

const pad = (n) => String(n).padStart(2, '0');
const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12, 0, 0); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmt = (min) => { const m = ((min % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
const dayLong = (d) => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const dayShort = (d) => d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* Aviso breve. Con esError sale en rojo y dura más (para fallos). */
function toast(msg, esError) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.toggle('error', !!esError);
  t.setAttribute('role', esError ? 'alert' : 'status');
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), esError ? 5500 : 3200);
}

/* ---------------------------------------------------------------- favoritos */
function loadFavs() {
  try {
    const raw = leerLocal(FAVS_KEY);
    if (raw) { const v = JSON.parse(raw); if (Array.isArray(v)) return v; }
  } catch (e) { /* dato dañado: se empieza con los de serie */ }
  // Primera vez: los dos sentidos del trayecto de tren habitual.
  return [
    { net: 'tren', from: '51406', to: '51400' },
    { net: 'tren', from: '51400', to: '51406' },
  ];
}
let favs = loadFavs();
function saveFavs() {
  if (!escribirLocal(FAVS_KEY, JSON.stringify(favs))) toast('No se pudo guardar en el móvil: tus trayectos favoritos no se conservarán al cerrar la app.', true);
}
const sameFav = (a, b) => a.net === b.net && a.line === b.line && a.dir === b.dir && a.from === b.from && a.to === b.to;
const isBus = (net) => net.id !== 'tren';

/* Favoritos de bus: {net, line, dir} (línea y sentido). Los antiguos {net, from, to} se convierten. */
function migrateFavs() {
  const out = [];
  for (const f of favs) {
    let g = f;
    if (f.net !== 'tren' && f.line == null) {
      const net = DATA.networks.find((n) => n.id === f.net);
      g = null;
      if (net) {
        for (const line of net.lines) {
          const block = line.blocks[line.blocks.length - 1];
          block.dirs.forEach((d, i) => {
            const a = d.stops.indexOf(f.from), b = d.stops.indexOf(f.to);
            if (!g && a >= 0 && b > a) g = { net: net.id, line: line.id, dir: i };
          });
        }
      }
    }
    if (g && !out.some((x) => sameFav(x, g))) out.push(g);
  }
  if (JSON.stringify(out) !== JSON.stringify(favs)) { favs = out; saveFavs(); }
}

/* ---------------------------------------------------------------- lógica de horarios */
function dayType(iso) {
  if (holidays.has(iso)) return 'sun';
  const w = fromIso(iso).getDay();
  return w === 0 ? 'sun' : w === 6 ? 'sat' : 'wd';
}
function activeBlock(line, iso) {
  let best = null;
  for (const b of line.blocks) if (b.from <= iso && (!best || b.from > best.from)) best = b;
  return best;
}
function runs(net, trip, iso) {
  if (trip.s) return (net.services[trip.s] || []).includes(iso);
  return trip.w.includes(dayType(iso));
}
const stopName = (net, id) => (net.stops.find((s) => s.id === id) || {}).name || id;

/** Viajes de una fecha de servicio entre dos paradas (ordenados por salida). */
function tripsFor(net, from, to, iso) {
  const out = [];
  for (const line of net.lines) {
    const block = activeBlock(line, iso);
    if (!block) continue;
    for (const dir of block.dirs) {
      const i = dir.stops.indexOf(from);
      const j = dir.stops.indexOf(to);
      if (i < 0 || j <= i) continue;
      for (const t of dir.trips) {
        if (!runs(net, t, iso)) continue;
        const dep = (t.d || t.t)[i];
        if (dep == null) continue;
        const arr = (t.a || t.t)[j];
        if (arr == null && net.id !== 'urbano') continue;
        out.push({ line, dir, trip: t, dep, arr });
      }
    }
  }
  return out.sort((a, b) => a.dep - b.dep);
}

/** Salidas de una línea de bus en un sentido (solo cabeceras): {net, line, dir}. */
function busTrips(net, f, iso) {
  const line = net.lines.find((l) => l.id === f.line);
  const block = line && activeBlock(line, iso);
  const dir = block && block.dirs[f.dir];
  if (!dir) return [];
  const last = dir.stops.length - 1;
  const out = [];
  for (const t of dir.trips) {
    if (!runs(net, t, iso) || t.t[0] == null) continue;
    out.push({ line, dir, trip: t, dep: t.t[0], arr: net.id === 'urbano' ? null : t.t[last] });
  }
  return out.sort((a, b) => a.dep - b.dep);
}
const tripsOf = (net, f, iso) => (isBus(net) ? busTrips(net, f, iso) : tripsFor(net, f.from, f.to, iso));

/** Cabeceras (nombres) de una línea de bus en un sentido. */
function busEnds(net, f, iso) {
  const line = net.lines.find((l) => l.id === f.line);
  if (!line) return null;
  const block = activeBlock(line, iso) || line.blocks[line.blocks.length - 1];
  const dir = block.dirs[f.dir];
  if (!dir) return null;
  return { from: stopName(net, dir.stops[0]), to: stopName(net, dir.stops[dir.stops.length - 1]), dirs: block.dirs.length };
}
const lineLabel = (net, line) => (net.id === 'urbano' ? line.name : line.id);

/** Paradas a las que se puede llegar desde `from` ese día. */
function reachable(net, from, iso) {
  const set = new Set();
  for (const line of net.lines) {
    const block = activeBlock(line, iso) || line.blocks[line.blocks.length - 1];
    for (const dir of block.dirs) {
      const i = dir.stops.indexOf(from);
      if (i >= 0) dir.stops.slice(i + 1).forEach((s) => set.add(s));
    }
  }
  return set;
}

/** Próximas salidas a partir de `now` (puede pasar a mañana). */
function upcoming(net, f, now, limit) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const res = [];
  for (let off = -1; off <= 3; off++) {
    const iso = isoOf(addDays(now, off));
    for (const r of tripsOf(net, f, iso)) {
      const abs = off * 1440 + r.dep;
      if (abs >= nowMin) res.push({ ...r, abs, absArr: r.arr == null ? null : off * 1440 + r.arr });
    }
  }
  res.sort((a, b) => a.abs - b.abs);
  return res.slice(0, limit);
}

function relative(abs, nowMin) {
  const d = abs - nowMin;
  if (d <= 0) return 'ahora';
  if (d < 60) return `en ${d} min`;
  const hh = Math.floor(d / 60), mm = d % 60;
  return mm ? `en ${hh} h ${mm} min` : `en ${hh} h`;
}
function dayWord(abs, now) {
  if (abs < 1440) return '';
  if (abs < 2880) return 'mañana';
  return cap(dayShort(addDays(now, Math.floor(abs / 1440))));
}

/* ---------------------------------------------------------------- navegación */
function route() {
  const m = location.hash.match(/^#\/t\/([a-z]+)(?:\/([^/]*))?(?:\/([^/]*))?$/);
  if (location.hash === '#/festivos') return { view: 'holidays' };
  if (location.hash === '#/novedades') return { view: 'news' };
  if (location.hash === '#/mas') return { view: 'more' };
  if (location.hash === '#/buscar') return { view: 'find' };
  if (m) return { view: 'search', net: m[1], from: m[2] || '', to: m[3] || '' };
  return { view: 'home' };
}
const hashFor = (net, from, to) => `#/t/${net}/${from || ''}/${to || ''}`;
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
function replaceHash(hash) { history.replaceState(null, '', hash); render(); }
let navInterna = false; // pasa a true en cuanto se navega dentro de la app (entonces "Volver" puede retroceder en el historial)
window.addEventListener('hashchange', () => { navInterna = true; tomorrow = false; showAll = false; window.scrollTo(0, 0); render(); });
// Volver desde un horario: a la pantalla de la que se venía (Inicio o Buscar); si se entró por un enlace directo, a Buscar.
function volver(destino) { if (navInterna && history.length > 1) history.back(); else go(typeof destino === 'string' ? destino : '#/buscar'); }

/* ---------------------------------------------------------------- vistas */
function header(title, sub, back, ico, extra) {
  return h('header', { class: 'top' },
    back ? h('button', { class: 'back', 'aria-label': 'Volver', onclick: () => volver(back) }, icon('chevron', 26)) : null,
    ico ? h('span', { class: 'top-ico' }, icon(ico, 28)) : null,
    h('h1', null, title, sub ? h('span', { class: 'sub' }, sub) : null),
    extra);
}

/* Tiempo: código WMO de Open-Meteo -> icono y descripción. */
function tiempoInfo(code, day) {
  if (code === 0 || code === 1) return { ico: day ? 'sun' : 'moon', txt: code === 0 ? 'despejado' : 'casi despejado' };
  if (code === 2) return { ico: 'partly', txt: 'parcialmente nublado' };
  if (code === 3) return { ico: 'cloud', txt: 'nublado' };
  if (code === 45 || code === 48) return { ico: 'fog', txt: 'niebla' };
  if (code >= 51 && code <= 57) return { ico: 'rain', txt: 'llovizna' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { ico: 'rain', txt: 'lluvia' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { ico: 'snow', txt: 'nieve' };
  if (code >= 95) return { ico: 'storm', txt: 'tormenta' };
  return { ico: 'cloud', txt: 'variable' };
}
function tiempoBox() {
  if (!TIEMPO || Date.now() - TIEMPO.t > TIEMPO_MAX) return null;
  const { ico, txt } = tiempoInfo(TIEMPO.code, TIEMPO.day);
  // En la Bahía el viento que importa: levante (del este) y poniente (del oeste).
  const viento = TIEMPO.dir >= 45 && TIEMPO.dir < 135 ? 'Levante' : TIEMPO.dir >= 225 && TIEMPO.dir < 315 ? 'Poniente' : '';
  return h('div', {
    class: 'tiempo', role: 'img',
    'aria-label': `Tiempo ahora: ${txt}, ${TIEMPO.temp} grados, ${viento ? viento.toLowerCase() + ' ' : 'viento '}${TIEMPO.wind} kilómetros por hora`,
  },
    h('div', { class: 'tiempo-main' }, icon(ico, 30), h('span', { class: 'tiempo-t' }, `${TIEMPO.temp}°`)),
    h('div', { class: 'tiempo-v' }, icon('wind', 14), `${viento ? viento + ' ' : ''}${TIEMPO.wind} km/h`));
}

/* Selector de apariencia. «Auto» sigue al móvil. tema.js la aplica; aquí solo se guarda la elección. */
function selectorApariencia() {
  const opciones = [['auto', 'Auto'], ['claro', 'Claro'], ['oscuro', 'Oscuro']];
  const actual = temaGuardado();
  const botones = opciones.map(([valor, texto]) => h('button', {
    class: valor === actual ? 'on' : '', 'aria-pressed': valor === actual ? 'true' : 'false',
    onclick: () => {
      aplicarTema(valor);
      if (escribirLocal(CLAVE_TEMA, valor)) toast('Apariencia: ' + texto.toLowerCase());
      else toast('No se pudo guardar la apariencia', true);
      opciones.forEach(([v], i) => { botones[i].classList.toggle('on', v === valor); botones[i].setAttribute('aria-pressed', v === valor ? 'true' : 'false'); });
    },
  }, texto));
  return h('section', { class: 'apariencia' }, h('strong', null, 'Apariencia'), h('p', { class: 'ayuda' }, 'Auto sigue al móvil.'), h('div', { class: 'seg', role: 'group', 'aria-label': 'Apariencia' }, botones));
}

function footer() {
  const upd = DATA && DATA.updated ? new Date(DATA.updated) : null;
  const tren = DATA && DATA.networks.find((n) => n.id === 'tren');
  return h('footer', null,
    upd ? h('div', null, `Horarios actualizados el ${upd.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}.`) : null,
    tren && tren.validTo ? h('div', null, `Tren: datos de Renfe hasta el ${dayLong(fromIso(tren.validTo))}.`) : null,
    h('div', null, 'Se actualizan solos cada día. Fuentes: Renfe, Consorcio de Transportes Bahía de Cádiz y Tranvía de Cádiz a San Fernando y Carraca; el tiempo, de Open-Meteo. Es una ayuda: ante dudas, consulta la web oficial.'),
    h('button', { class: 'btn', onclick: () => refreshData() }, 'Buscar actualización'),
    h('div', { class: 'version' }, `Versión ${APP_VERSION}`));
}

/* Frase del día: una por fecha en data/frases.json. Pasada la última fecha, se repiten en orden. */
function fraseDeHoy(now) {
  if (!FRASES) return null;
  const lista = Object.values(FRASES);
  if (!lista.length) return null;
  const dia = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 864e5);
  return FRASES[isoOf(now)] || lista[dia % lista.length];
}
function fraseOculta(iso) { return leerLocal(FRASE_KEY) === iso; }
function ocultarFrase(iso) { escribirLocal(FRASE_KEY, iso); render(); }

function fraseCard(now) {
  const texto = fraseDeHoy(now);
  const iso = isoOf(now);
  if (!texto || fraseOculta(iso)) return null;
  return h('section', { class: 'frase' + (fraseTardia ? ' tardia' : ''), 'aria-label': 'Frase del día' },
    h('div', { class: 'frase-head' },
      icon('quote', 22),
      h('span', null, 'Frase del día'),
      h('button', { class: 'frase-x', 'aria-label': 'Ocultar la frase de hoy', onclick: () => ocultarFrase(iso) }, icon('close', 20))),
    h('p', null, texto));
}

function renderHome() {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const favCards = favs.map((f) => {
    const net = DATA.networks.find((n) => n.id === f.net);
    if (!net) return null;
    const next = upcoming(net, f, now, 3);
    const st = NET_STYLE[net.id];
    const ends = isBus(net) ? busEnds(net, f, isoOf(now)) : { from: stopName(net, f.from), to: stopName(net, f.to) };
    if (!ends) return null;
    const fline = isBus(net) ? net.lines.find((l) => l.id === f.line) : null;
    return h('div', { class: 'card fav-card', style: `--accent:${st.accent}` },
      h('button', {
        class: 'fav-remove', 'aria-label': 'Quitar trayecto',
        onclick: (e) => { e.stopPropagation(); if (confirm('¿Quitar este trayecto de tus favoritos?')) { favs = favs.filter((x) => !sameFav(x, f)); saveFavs(); render(); } },
      }, icon('close', 20)),
      h('div', { class: 'net' }, icon(st.icon, 18), fline ? `${net.name} · ${lineLabel(net, fline)}` : net.name),
      h('div', { class: 'route' }, ends.from, h('span', { class: 'arrow' }, icon('arrow', 18)), ends.to),
      next.length
        ? h('div', { class: 'chips' }, next.map((r, i) => h('div', { class: 'chip' + (i === 0 ? ' first' : '') },
          fmt(r.abs), h('small', null, i === 0 ? relative(r.abs, nowMin) : (dayWord(r.abs, now) || r.line.id)))))
        : h('div', { class: 'empty' }, 'Sin salidas próximas'),
      h('button', { class: 'btn block', style: 'margin-top:12px', onclick: () => go(hashFor(f.net, f.line != null ? f.line : f.from, f.line != null ? f.dir : f.to)) }, 'Ver todas las salidas'));
  }).filter(Boolean);

  return h('div', null,
    header('Inicio', cap(dayLong(now)), false, null, tiempoBox()),
    h('main', null,
      fraseCard(now),
      h('h2', null, 'Mis trayectos'),
      favCards.length ? favCards : [
        h('p', { class: 'empty' }, 'Aún no tienes trayectos guardados. Busca uno y pulsa “Guardar este trayecto”.'),
        h('button', { class: 'btn primary block', onclick: () => go('#/buscar') }, icon('search', 20), 'Buscar un trayecto'),
      ]));
}

/* Pestaña Buscar: elegir el transporte. */
function renderFind() {
  return h('div', null,
    header('Buscar', 'Elige un transporte', false, 'search'),
    h('main', null,
      h('div', { class: 'nets' }, DATA.networks.map((n) => {
        const st = NET_STYLE[n.id];
        return h('button', { class: 'net-btn', style: `--accent:${st.accent}`, onclick: () => go(hashFor(n.id, '', '')) },
          h('span', { class: 'ico' }, icon(st.icon, 30)), h('div', null, h('b', null, n.name), h('span', null, n.subtitle)));
      }))));
}

function renderSearch(r) {
  const net = DATA.networks.find((n) => n.id === r.net);
  if (!net) { go('#/'); return h('div'); }
  const st = NET_STYLE[net.id];
  const nowReal = new Date();
  const base = tomorrow ? addDays(nowReal, 1) : nowReal;
  const nowMin = nowReal.getHours() * 60 + nowReal.getMinutes();
  const iso = isoOf(base);
  const bus = isBus(net);

  let f, panelTop, ends = null;
  if (bus) {
    // Línea y sentido (0 o 1); si el enlace no los trae, se toma la primera línea.
    const line = net.lines.find((l) => l.id === r.from) || net.lines[0];
    const dirs = (activeBlock(line, iso) || line.blocks[line.blocks.length - 1]).dirs;
    const dir = Number(r.to) >= 0 && Number(r.to) < dirs.length && r.to !== '' ? Number(r.to) : 0;
    if (line.id !== r.from || String(dir) !== r.to) history.replaceState(null, '', hashFor(net.id, line.id, dir));
    f = { net: net.id, line: line.id, dir };
    ends = busEnds(net, f, iso);
    const change = (l, d) => replaceHash(hashFor(net.id, l, d));
    panelTop = [
      h('label', null, 'Línea'),
      h('div', { class: 'seg lines' }, net.lines.map((l) => h('button', { class: l.id === line.id ? 'on' : '', onclick: () => change(l.id, 0) }, lineLabel(net, l)))),
      net.id === 'interurbano' && line.name.includes(' · ') ? h('p', { class: 'line-sub' }, line.name.split(' · ').slice(1).join(' · ')) : null,
      h('label', null, 'Sentido'),
      h('div', { class: 'dirbox' }, h('span', null, ends.from), h('span', { class: 'arrow' }, icon('arrow', 18)), h('span', null, ends.to)),
      ends.dirs > 1 ? h('div', { class: 'swap-row' },
        h('button', { class: 'btn', 'aria-label': 'Invertir el sentido', onclick: () => change(line.id, 1 - dir) }, icon('swap', 20), 'Invertir')) : null,
    ];
  } else {
    // Tren: origen y destino a elegir
    let from = net.stops.some((s) => s.id === r.from) ? r.from : '';
    const origins = net.stops.filter((s) => net.lines.some((l) => {
      const b = activeBlock(l, iso) || l.blocks[l.blocks.length - 1];
      return b.dirs.some((d) => d.stops.indexOf(s.id) >= 0 && d.stops.indexOf(s.id) < d.stops.length - 1);
    }));
    if (!from) from = origins[0].id;
    const reach = reachable(net, from, iso);
    const dests = net.stops.filter((s) => reach.has(s.id));
    const fromGroup = (net.stops.find((s) => s.id === from) || {}).group || '';
    const preferred = dests.find((s) => (s.group || '') !== fromGroup) || dests[0] || {};
    const to = dests.some((s) => s.id === r.to) ? r.to : preferred.id || '';
    if (from !== r.from || to !== r.to) history.replaceState(null, '', hashFor(net.id, from, to));
    f = { net: net.id, from, to };
    const optionsFor = (list, current) => {
      const groups = [...new Set(list.map((s) => s.group || ''))];
      const mk = (s) => h('option', { value: s.id, selected: s.id === current }, s.name);
      if (groups.length === 1 && groups[0] === '') return list.map(mk);
      return groups.map((g) => h('optgroup', { label: g || 'Otras' }, list.filter((s) => (s.group || '') === g).map(mk)));
    };
    const change = (a, b) => replaceHash(hashFor(net.id, a, b));
    panelTop = [
      h('label', { for: 'from' }, 'Salgo de'),
      h('select', { id: 'from', onchange: (e) => change(e.target.value, to) }, optionsFor(origins, from)),
      h('div', { class: 'swap-row' },
        h('button', { class: 'btn', 'aria-label': 'Invertir origen y destino',
          onclick: () => { const rr = reachable(net, to, iso); if (rr.has(from)) change(to, from); else toast('Ese trayecto no tiene sentido inverso en esta línea.'); } }, icon('swap', 20), 'Invertir')),
      h('label', { for: 'to' }, 'Voy a'),
      h('select', { id: 'to', onchange: (e) => change(from, e.target.value) }, optionsFor(dests, to)),
    ];
  }

  const list = tripsOf(net, f, iso);
  const next = tomorrow ? [] : upcoming(net, f, nowReal, 5);
  const isFav = favs.some((x) => sameFav(x, f));

  const warnings = [];
  const notices = [];
  if (net.note) notices.push(net.note);
  const linesShown = new Set((tomorrow || showAll ? list : next).map((x) => x.line.id));
  net.lines.forEach((l) => { if (l.notice && linesShown.has(l.id)) notices.push(`${l.name}: ${l.notice}`); });
  if (bus && holidays.has(iso)) notices.push(`${tomorrow ? 'Mañana' : 'Hoy'} es festivo (${holidayNames[iso] || 'festivo'}): rige el horario de domingos y festivos.`);
  if (net.validTo && iso > net.validTo) warnings.push(`Los horarios de tren publicados llegan hasta el ${dayLong(fromIso(net.validTo))}. Se actualizarán cuando Renfe publique los siguientes.`);

  const depRow = (x, abs, isNext, past) => h('div', { class: 'dep' + (isNext ? ' next' : '') + (past ? ' past' : ''), style: `--accent:${st.accent}` },
    h('div', { class: 'time' }, fmt(x.dep)),
    h('div', { class: 'meta' },
      bus ? null : h('span', { class: 'badge' }, x.line.id),
      x.arr != null ? ['llega ', h('b', null, fmt(x.arr))] : null,
      x.trip.n ? h('div', { class: 'warn' }, icon('alert', 15), x.trip.n) : null),
    h('div', { class: 'when' }, abs != null ? [relative(abs, nowMin), dayWord(abs, nowReal) ? h('small', null, dayWord(abs, nowReal)) : null] : null));

  let results;
  if (tomorrow || showAll) {
    results = [h('div', { class: 'day-title' }, `${tomorrow ? 'Mañana' : 'Todas las salidas de hoy'} · ${cap(dayLong(base))}`),
      list.length ? list.map((x) => depRow(x, null, false, !tomorrow && x.dep < nowMin)) : h('p', { class: 'empty' }, 'No hay salidas ese día.')];
  } else {
    results = [h('div', { class: 'day-title' }, 'Próximas salidas'),
      next.length ? next.map((x, i) => depRow(x, x.abs, i === 0, false)) : h('p', { class: 'empty' }, 'No hay más salidas hoy. Pulsa Mañana para ver las de mañana.')];
  }

  return h('div', { style: `--accent:${st.accent}` },
    header(net.name, net.subtitle, true, st.icon),
    h('main', null,
      h('div', { class: 'panel' },
        panelTop,
        h('div', { class: 'seg' },
          h('button', { class: tomorrow ? '' : 'on', onclick: () => { tomorrow = false; showAll = false; render(); } }, 'Hoy'),
          h('button', { class: tomorrow ? 'on' : '', onclick: () => { tomorrow = true; render(); } }, 'Mañana')),
        h('div', { class: 'actions' },
          h('button', { class: 'btn' + (isFav ? '' : ' primary'),
            onclick: () => {
              if (isFav) favs = favs.filter((x) => !sameFav(x, f)); else favs.push(f);
              saveFavs(); toast(isFav ? 'Trayecto quitado de favoritos' : 'Trayecto guardado en la pantalla de inicio'); render();
            } }, icon('star', 20, isFav), isFav ? 'Guardado' : 'Guardar este trayecto'))),
      h('div', { style: 'height:14px' }),
      warnings.map((n) => h('div', { class: 'notice' }, n)),
      results,
      notices.length ? h('div', { class: 'notice small' }, notices.map((n) => h('p', null, n))) : null,
      tomorrow ? null : h('button', { class: 'btn block', onclick: () => { showAll = !showAll; render(); } }, showAll ? 'Ver solo las próximas' : 'Ver todas las salidas de hoy')));
}

function renderHolidays() {
  const today = isoOf(new Date());
  const list = [...holidays].filter((d) => d >= today).sort();
  return h('div', null,
    header('Festivos', 'Días con horario de domingo en autobús', false, 'calendar'),
    h('main', null,
      holidaysPending ? h('div', { class: 'notice' }, icon('alert', 16), h('b', null, 'Pendiente: '), holidaysPending) : null,
      h('div', { class: 'notice small' }, 'En estos días el urbano y el interurbano circulan con el horario de domingos y festivos. El tren no depende de esta lista: Renfe indica sus fechas exactas.'),
      h('h2', null, 'Próximos festivos cargados'),
      list.length ? list.map((d) => h('div', { class: 'dep', style: '--accent:var(--cta)' },
        h('div', { class: 'time', style: 'font-size:1.5rem' }, fromIso(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })),
        h('div', { class: 'meta' }, h('b', null, cap(fromIso(d).toLocaleDateString('es-ES', { weekday: 'long' }))), h('div', null, holidayNames[d] || 'Festivo')),
        h('div'))) : h('p', { class: 'empty' }, 'No hay festivos cargados a partir de hoy.')));
}

/* Pantalla Novedades: todo el historial de cambios, de la versión más nueva a la más antigua. */
const cmpVersion = (a, b) => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
};
/* Pantalla Más: lo que no se usa cada día. Para un botón nuevo, añade aquí una fila (y su ruta si lleva a otra pantalla). */
function renderMore() {
  return h('div', null,
    header('Más', 'Novedades y apariencia', false, 'mas'),
    h('main', null,
      h('button', { class: 'net-btn fila-mas', style: '--accent:var(--ink)', onclick: () => go('#/novedades') },
        h('span', { class: 'ico' }, icon('novedades', 30)),
        h('div', null, h('b', null, 'Novedades'), h('span', null, `Cambios de cada versión · ${APP_VERSION}`)),
        icon('arrow', 22)),
      selectorApariencia()),
    footer());
}

function renderNews() {
  const versiones = Object.keys(NOVEDADES).sort((a, b) => cmpVersion(b, a));
  return h('div', null,
    header('Novedades', `Versión ${APP_VERSION}`, '#/mas', 'novedades'),
    h('main', null,
      versiones.map((v) => h('section', { class: 'card novedad', style: '--accent:var(--brand)' },
        h('h3', null, `Versión ${v}`),
        h('ul', null, NOVEDADES[v].map((t) => h('li', null, t)))))));
}

function render() {
  if (!DATA) return;
  const r = route();
  const y = window.scrollY;
  const view = r.view === 'search' ? renderSearch(r)
    : r.view === 'find' ? renderFind()
    : r.view === 'holidays' ? renderHolidays()
    : r.view === 'more' ? renderMore()
    : r.view === 'news' ? renderNews()
    : renderHome();
  $app.replaceChildren(view);
  window.scrollTo(0, y);
  pintarBarra(r.view);
  revisarCabecera();
}

/* ---------------------------------------------------------------- barra inferior y cabecera fija */
/* Barra de cuatro botones, fuera de #app (así el gesto de arrastrar para actualizar no la mueve). Se crea una vez. */
const PESTANAS = [
  { id: 'home', hash: '#/', texto: 'Inicio', ico: 'home' },
  { id: 'find', hash: '#/buscar', texto: 'Buscar', ico: 'search' },
  { id: 'holidays', hash: '#/festivos', texto: 'Festivos', ico: 'calendar' },
  { id: 'more', hash: '#/mas', texto: 'Más', ico: 'mas' },
];
let barraBotones = null;
function pintarBarra(vista) {
  if (!barraBotones) {
    barraBotones = PESTANAS.map((p) => h('button', { type: 'button', onclick: () => go(p.hash) },
      h('span', { class: 'pill' }, icon(p.ico, 26)), p.texto));
    document.body.append(h('nav', { class: 'barra', 'aria-label': 'Secciones' }, h('div', { class: 'barra-int' }, barraBotones)));
  }
  const activa = vista === 'search' ? 'find' : vista === 'news' ? 'more' : vista; // dentro de un horario sigue marcado Buscar, y dentro de Novedades, Más
  PESTANAS.forEach((p, i) => {
    const b = barraBotones[i];
    if (p.id === activa) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    // Punto de aviso en Festivos mientras falten festivos por cargar.
    const aviso = p.id === 'holidays' && !!holidaysPending;
    b.classList.toggle('aviso', aviso);
    if (aviso) b.setAttribute('aria-label', 'Festivos: faltan festivos por añadir'); else b.removeAttribute('aria-label');
  });
}

/* Cabecera fija que se encoge al bajar. Dos umbrales distintos (56 y 8 px) para que no parpadee en el límite. */
let cabeceraCompacta = false;
function revisarCabecera() {
  if (document.body.classList.contains('bloqueado')) return; // con una hoja abierta el scroll del fondo vale 0
  const y = window.scrollY;
  const compacta = cabeceraCompacta ? y > 8 : y > 56;
  if (compacta !== cabeceraCompacta) { cabeceraCompacta = compacta; document.body.classList.toggle('compacta', compacta); }
}
window.addEventListener('scroll', revisarCabecera, { passive: true });

/* ---------------------------------------------------------------- datos */
function applyData(d) {
  DATA = d;
  holidays = new Set(d.holidays || []);
  holidayNames = d.holidayNames || {};
  holidaysPending = d.holidaysPending || '';
  migrateFavs();
}
async function loadData(fresh) {
  const res = await fetch(DATA_URL, fresh ? { cache: 'reload' } : undefined);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
/* Las frases se piden a la vez que los horarios y la primera pantalla las espera un instante (ver init), para que la tarjeta
   salga ya en su sitio y no empuje el resto al aparecer. Si falla, la app funciona igual sin la tarjeta. */
async function loadFrases() {
  try {
    const res = await fetch(FRASES_URL);
    if (!res.ok) return;
    FRASES = await res.json();
  } catch (e) { /* sin frases */ }
}
/* El tiempo se guarda en el móvil para mostrarlo al instante y se renueva cada 15 min como mucho. */
function readTiempoCache() {
  try {
    const c = JSON.parse(leerLocal(TIEMPO_KEY));
    if (c && typeof c.t === 'number' && typeof c.temp === 'number') TIEMPO = c;
  } catch (e) { /* sin copia */ }
}
async function loadTiempo(forzar) {
  if (!forzar && TIEMPO && Date.now() - TIEMPO.t < TIEMPO_FRESCO) return;
  try {
    const res = await fetch(TIEMPO_URL, { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
    if (!res.ok) return;
    const c = (await res.json()).current;
    if (!c || typeof c.temperature_2m !== 'number' || typeof c.wind_speed_10m !== 'number') return;
    TIEMPO = { t: Date.now(), temp: Math.round(c.temperature_2m), code: Number(c.weather_code), wind: Math.round(c.wind_speed_10m), dir: Number(c.wind_direction_10m), day: c.is_day === 1 };
    escribirLocal(TIEMPO_KEY, JSON.stringify(TIEMPO));
    render();
  } catch (e) { /* sin conexión: se queda el último valor reciente, si lo hay */ }
}
async function refreshData(silent) {
  try {
    const d = await loadData(true);
    const changed = !DATA || d.digest !== DATA.digest;
    applyData(d); render();
    if (!silent || changed) toast(changed ? 'Horarios actualizados' : 'Ya tienes los horarios más recientes');
  } catch (e) {
    if (!silent) toast('No se pudo comprobar (¿sin conexión?)');
  }
}

/* ---------------------------------------------------------------- hoja de novedades */
/* Hoja que sube desde abajo. Se cierra con el botón, tocando fuera o con Escape. Mientras está abierta, el fondo no se mueve. */
let hojaAbierta = null;
function abrirHoja({ titulo, subtitulo, contenido, textoBoton, alCerrar }) {
  if (hojaAbierta) return;
  const anterior = document.activeElement;
  const posicion = window.scrollY;
  const alTeclear = (e) => { if (e.key === 'Escape') cerrar(); };
  const cerrar = () => {
    if (hojaAbierta !== velo) return;
    hojaAbierta = null;
    document.removeEventListener('keydown', alTeclear);
    velo.classList.add('saliendo');
    setTimeout(() => {
      velo.remove();
      document.body.classList.remove('bloqueado');
      document.body.style.top = '';
      window.scrollTo(0, posicion);
      if (anterior && anterior.focus) anterior.focus();
      if (alCerrar) alCerrar();
      recargarSiPendiente();
    }, 220);
  };
  const boton = h('button', { type: 'button', class: 'btn primary block', onclick: cerrar }, textoBoton || 'Cerrar');
  const velo = h('div', { class: 'velo', onclick: (e) => { if (e.target === velo) cerrar(); } },
    h('div', { class: 'dialogo', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'titulo-hoja' },
      h('h2', { id: 'titulo-hoja' }, titulo),
      subtitulo ? h('p', { class: 'dialogo-sub' }, subtitulo) : null,
      h('div', { class: 'dialogo-cuerpo' }, contenido),
      boton));
  velo.addEventListener('touchmove', (e) => { if (!e.target.closest('.dialogo')) e.preventDefault(); }, { passive: false });
  document.body.style.top = -posicion + 'px';
  document.body.classList.add('bloqueado');
  hojaAbierta = velo;
  document.body.append(velo);
  document.addEventListener('keydown', alTeclear);
  boton.focus({ preventScroll: true });
}

/* La primera vez que se abre una versión nueva: sus cambios (o los de todas las que se hayan saltado). */
function mostrarNovedades() {
  const vista = leerLocal(VERSION_VISTA_KEY);
  if (vista === APP_VERSION) return;
  const versiones = Object.keys(NOVEDADES)
    .filter((v) => cmpVersion(v, APP_VERSION) <= 0 && (vista ? cmpVersion(v, vista) > 0 : v === APP_VERSION))
    .sort((a, b) => cmpVersion(b, a));
  if (!versiones.length) { escribirLocal(VERSION_VISTA_KEY, APP_VERSION); return; }
  abrirHoja({
    titulo: 'Buschedule se ha actualizado',
    subtitulo: versiones.length > 1 ? null : `Versión ${APP_VERSION}`,
    contenido: versiones.map((v) => h('div', { class: 'novedad-bloque' },
      versiones.length > 1 ? h('p', { class: 'novedad-version' }, `Versión ${v}`) : null,
      h('ul', null, NOVEDADES[v].map((t) => h('li', null, t))))),
    textoBoton: 'Entendido',
    alCerrar: () => escribirLocal(VERSION_VISTA_KEY, APP_VERSION),
  });
}

/* ---------------------------------------------------------------- actualización de la propia app (docs/actualizaciones.md) */
/* Se comprueba si hay versión nueva en cada apertura y al volver a la app; cuando termina de instalarse,
   la página se recarga sola (una vez). Si hay algo a medias (hoja abierta o un desplegable en uso), la recarga espera. */
let registro = null;       // registro del service worker, para buscar versión nueva a mano
let recargaPendiente = false;
const hayFormularioAbierto = () => !!hojaAbierta || !!(document.activeElement && document.activeElement.matches('select,input,textarea'));
function recargarSiPendiente() {
  if (recargaPendiente && !hayFormularioAbierto()) location.reload();
}
function registerWorker() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller; // en la primera instalación no se recarga
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    if (hayFormularioAbierto()) { recargaPendiente = true; return; }
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    registro = reg;
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  // Cuando ya no hay nada a medias (se sale del desplegable, se elige algo, se cambia de pantalla o de app), se recarga.
  for (const ev of ['focusout', 'change', 'visibilitychange']) document.addEventListener(ev, () => setTimeout(recargarSiPendiente, 300));
  window.addEventListener('hashchange', recargarSiPendiente);
}

/* ---------------------------------------------------------------- arrastrar hacia abajo para actualizar */
/* Con la pantalla arriba del todo, arrastrar hacia abajo busca una versión nueva y vuelve a leer horarios y tiempo.
   El arrastre se mide desde que el dedo está sobre la pantalla ya arriba (vale también tras un deslizamiento largo).
   No actúa con una hoja o un desplegable abiertos. */
function iniciarArrastrarParaActualizar() {
  const UMBRAL = 48; // distancia ya amortiguada (la mitad de lo que se mueve el dedo)
  const rueda = icon('refresh', 22);
  const indicador = h('div', { class: 'ptr', 'aria-hidden': 'true' }, rueda);
  document.body.append(indicador);
  let inicioY = null, distancia = 0, ocupado = false, tocando = false;

  const colocar = (d, suave) => {
    indicador.classList.toggle('suave', !!suave);
    $app.classList.toggle('suave', !!suave);
    $app.style.transform = d ? `translateY(${d}px)` : '';
    indicador.style.opacity = String(Math.min(1, d / UMBRAL));
    indicador.style.transform = `translateY(${d * 0.5}px)`;
    if (!ocupado) rueda.style.transform = `rotate(${d * 4}deg)`;
  };

  async function actualizar() {
    ocupado = true;
    rueda.style.transform = '';
    indicador.classList.add('girando');
    colocar(UMBRAL, true);
    const minimo = new Promise((r) => setTimeout(r, 700));
    let nueva = false, fallo = false, cambio = false;
    try { if (registro) { await registro.update(); nueva = !!(registro.installing || registro.waiting); } } catch (e) { fallo = true; }
    if (!nueva) {
      try { const d = await loadData(true); cambio = !DATA || d.digest !== DATA.digest; applyData(d); render(); fallo = false; } catch (e) { fallo = true; }
      loadTiempo(true);
    }
    await minimo;
    indicador.classList.remove('girando');
    ocupado = false;
    colocar(0, true);
    toast(nueva ? 'Instalando la versión nueva' : fallo ? 'Sin conexión: se usan los datos guardados' : cambio ? 'Horarios actualizados' : 'Todo al día');
  }

  const soltar = () => {
    if (!tocando) return;
    tocando = false; inicioY = null;
    if (distancia >= UMBRAL) actualizar(); else if (distancia > 0) colocar(0, true);
    distancia = 0;
  };
  document.addEventListener('touchstart', (e) => {
    tocando = !ocupado && !hayFormularioAbierto() && e.touches.length === 1;
    inicioY = null; distancia = 0;
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!tocando) return;
    const y = e.touches[0].clientY;
    if (window.scrollY > 0) { // todavía se está bajando por la pantalla: no es un arrastre
      inicioY = null;
      if (distancia > 0) { distancia = 0; colocar(0, true); }
      return;
    }
    if (inicioY === null) inicioY = y;
    const dy = y - inicioY;
    if (dy <= 0) { // el dedo sube: se vuelve a medir desde aquí
      inicioY = y;
      if (distancia > 0) { distancia = 0; colocar(0, true); }
      return;
    }
    e.preventDefault(); // evita el rebote propio del navegador
    distancia = Math.min(dy * 0.5, 100);
    colocar(distancia, false);
  }, { passive: false });
  document.addEventListener('touchend', soltar);
  document.addEventListener('touchcancel', () => { tocando = false; inicioY = null; distancia = 0; colocar(0, true); });
}

/* Si algo falla sin que nadie lo espere, se avisa (como mucho cada 10 s) en vez de dejar la pantalla sin responder. */
let ultimoAvisoFallo = 0;
function avisarFallo() {
  const ahora = Date.now();
  if (ahora - ultimoAvisoFallo < 10000) return;
  ultimoAvisoFallo = ahora;
  toast('Algo ha fallado. Tus trayectos están guardados; si se repite, cierra y abre la app.', true);
}
window.addEventListener('error', avisarFallo);
window.addEventListener('unhandledrejection', avisarFallo);

(async function init() {
  $app.append(h('main', null, h('p', { class: 'empty' }, 'Cargando horarios…')));
  try {
    const frases = loadFrases(); // arranca ya, en paralelo con los horarios
    applyData(await loadData(false));
    readTiempoCache();
    // Se espera a las frases como mucho 1,2 s: con red lenta la pantalla sale sin ellas y la tarjeta entra después con un fundido.
    await Promise.race([frases, new Promise((r) => setTimeout(r, 1200))]);
    render();
    frases.then(() => { if (FRASES && !document.querySelector('.frase') && route().view === 'home') { fraseTardia = true; render(); fraseTardia = false; } });
    loadTiempo();
  } catch (e) {
    $app.replaceChildren(h('main', null, h('div', { class: 'notice' }, 'No se pudieron cargar los horarios. Comprueba la conexión y vuelve a abrir la app.')));
  }
  if (DATA) mostrarNovedades();
  // Refresca la cuenta atrás cada 30 s si se está viendo "ahora".
  setInterval(() => { if (!tomorrow && document.visibilityState === 'visible' && !document.activeElement.matches('select,input') && !hojaAbierta) render(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { refreshData(true); loadTiempo(); } });
  registerWorker();
  iniciarArrastrarParaActualizar();
})();

/* Animación de inicio: vive en index.html y se retira al terminar su fundido. Si no se ve (ya salió en esta sesión o hay «reducir movimiento»), se quita ya. */
(function retirarInicio() {
  const inicio = document.getElementById('inicio');
  if (!inicio) return;
  if (getComputedStyle(inicio).display === 'none') { inicio.remove(); return; }
  inicio.addEventListener('animationend', (ev) => { if (ev.target === inicio) inicio.remove(); });
  setTimeout(() => inicio.remove(), 4500); // por si el navegador no avisa del final de la animación
})();
