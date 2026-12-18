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
const APP_VERSION = '1.2.0'; // súbelo junto con CACHE en sw.js y el CHANGELOG
const FAVS_KEY = 'buschedule.favs.v1';
const DATA_URL = 'data/schedules.json';
const FRASES_URL = 'data/frases.json';
const FRASE_KEY = 'buschedule.frase.oculta'; // fecha (ISO) del día en que se ocultó la frase
// Tiempo actual en San Fernando (Open-Meteo, sin clave ni cuenta). Solo se envían unas coordenadas fijas, nada del usuario.
const TIEMPO_URL = 'https://api.open-meteo.com/v1/forecast?latitude=36.46&longitude=-6.2&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day&wind_speed_unit=kmh&timezone=auto';
const TIEMPO_KEY = 'buschedule.tiempo.v1';
const TIEMPO_FRESCO = 15 * 60000;  // no se vuelve a pedir antes de 15 min
const TIEMPO_MAX = 3 * 3600000;    // con más de 3 h de antigüedad se oculta (sin conexión)

let DATA = null;
let holidays = new Set();
let holidayNames = {};
let holidaysPending = '';
let tomorrow = false; // false = hoy · true = ver el día siguiente
let showAll = false;
let FRASES = null; // {fecha ISO: frase}; si no carga, la tarjeta simplemente no se muestra
let TIEMPO = null; // {t, temp, code, wind, dir, day}; si no hay datos recientes, no se muestra

/* ---------------------------------------------------------------- utilidades */
const $app = document.getElementById('app');

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.setAttribute('style', v);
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

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------------------------------------------------------------- favoritos */
function loadFavs() {
  try {
    const raw = localStorage.getItem(FAVS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* sin almacenamiento */ }
  // Primera vez: los dos sentidos del trayecto de tren habitual.
  return [
    { net: 'tren', from: '51406', to: '51400' },
    { net: 'tren', from: '51400', to: '51406' },
  ];
}
let favs = loadFavs();
function saveFavs() { try { localStorage.setItem(FAVS_KEY, JSON.stringify(favs)); } catch (e) { /* ignorar */ } }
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
  if (m) return { view: 'search', net: m[1], from: m[2] || '', to: m[3] || '' };
  return { view: 'home' };
}
const hashFor = (net, from, to) => `#/t/${net}/${from || ''}/${to || ''}`;
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
function replaceHash(hash) { history.replaceState(null, '', hash); render(); }
window.addEventListener('hashchange', () => { tomorrow = false; showAll = false; window.scrollTo(0, 0); render(); });

/* ---------------------------------------------------------------- vistas */
function header(title, sub, back, ico, extra) {
  return h('header', { class: 'top' },
    back ? h('button', { class: 'back', 'aria-label': 'Volver', onclick: () => go('#/') }, icon('chevron', 26)) : null,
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

function footer() {
  const upd = DATA && DATA.updated ? new Date(DATA.updated) : null;
  const tren = DATA && DATA.networks.find((n) => n.id === 'tren');
  return h('footer', null,
    upd ? h('div', null, `Horarios actualizados el ${upd.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}.`) : null,
    tren && tren.validTo ? h('div', null, `Tren: datos de Renfe hasta el ${dayLong(fromIso(tren.validTo))}.`) : null,
    h('div', null, 'Se actualizan solos cada día. Fuentes: Renfe, Consorcio de Transportes Bahía de Cádiz y Tranvía de Cádiz a San Fernando y Carraca; el tiempo, de Open-Meteo. Es una ayuda: ante dudas, consulta la web oficial.'),
    h('button', { class: 'btn', onclick: () => refreshData() }, 'Buscar actualización'),
    h('div', { class: 'version' }, `Buschedule v${APP_VERSION}`));
}

/* Frase del día: una por fecha en data/frases.json. Pasada la última fecha, se repiten en orden. */
function fraseDeHoy(now) {
  if (!FRASES) return null;
  const lista = Object.values(FRASES);
  if (!lista.length) return null;
  const dia = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 864e5);
  return FRASES[isoOf(now)] || lista[dia % lista.length];
}
function fraseOculta(iso) { try { return localStorage.getItem(FRASE_KEY) === iso; } catch (e) { return false; } }
function ocultarFrase(iso) { try { localStorage.setItem(FRASE_KEY, iso); } catch (e) { /* ignorar */ } render(); }

function fraseCard(now) {
  const texto = fraseDeHoy(now);
  const iso = isoOf(now);
  if (!texto || fraseOculta(iso)) return null;
  return h('section', { class: 'frase', 'aria-label': 'Frase del día' },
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
    header('Horarios', cap(dayLong(now)), false, null, tiempoBox()),
    h('main', null,
      fraseCard(now),
      h('h2', null, 'Mis trayectos'),
      favCards.length ? favCards : h('p', { class: 'empty' }, 'Aún no tienes trayectos guardados. Elige un transporte y pulsa “Guardar este trayecto”.'),
      h('h2', null, 'Buscar un trayecto'),
      h('div', { class: 'nets' }, DATA.networks.map((n) => {
        const st = NET_STYLE[n.id];
        return h('button', { class: 'net-btn', style: `--accent:${st.accent}`, onclick: () => go(hashFor(n.id, '', '')) },
          h('span', { class: 'ico' }, icon(st.icon, 30)), h('div', null, h('b', null, n.name), h('span', null, n.subtitle)));
      })),
      h('h2', null, 'Festivos'),
      h('button', { class: 'net-btn', style: '--accent:var(--cta)', onclick: () => go('#/festivos') },
        h('span', { class: 'ico' }, icon('calendar', 30)),
        h('div', null, h('b', null, 'Días festivos'),
          h('span', null, holidaysPending ? [icon('alert', 15), ' Faltan festivos por añadir'] : 'Los autobuses van con horario de domingo')))),
    footer());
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
      tomorrow ? null : h('button', { class: 'btn block', onclick: () => { showAll = !showAll; render(); } }, showAll ? 'Ver solo las próximas' : 'Ver todas las salidas de hoy')),
    footer());
}

function renderHolidays() {
  const today = isoOf(new Date());
  const list = [...holidays].filter((d) => d >= today).sort();
  return h('div', null,
    header('Festivos', 'Días con horario de domingo en autobús', true, 'calendar'),
    h('main', null,
      holidaysPending ? h('div', { class: 'notice' }, icon('alert', 16), h('b', null, 'Pendiente: '), holidaysPending) : null,
      h('div', { class: 'notice small' }, 'En estos días el urbano y el interurbano circulan con el horario de domingos y festivos. El tren no depende de esta lista: Renfe indica sus fechas exactas.'),
      h('h2', null, 'Próximos festivos cargados'),
      list.length ? list.map((d) => h('div', { class: 'dep', style: '--accent:var(--cta)' },
        h('div', { class: 'time', style: 'font-size:1.5rem' }, fromIso(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })),
        h('div', { class: 'meta' }, h('b', null, cap(fromIso(d).toLocaleDateString('es-ES', { weekday: 'long' }))), h('div', null, holidayNames[d] || 'Festivo')),
        h('div'))) : h('p', { class: 'empty' }, 'No hay festivos cargados a partir de hoy.')),
    footer());
}

function render() {
  if (!DATA) return;
  const r = route();
  const y = window.scrollY;
  const view = r.view === 'search' ? renderSearch(r) : r.view === 'holidays' ? renderHolidays() : renderHome();
  $app.replaceChildren(view);
  window.scrollTo(0, y);
}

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
/* Las frases se piden aparte y sin bloquear: si falla, la app funciona igual sin la tarjeta. */
async function loadFrases() {
  try {
    const res = await fetch(FRASES_URL);
    if (!res.ok) return;
    FRASES = await res.json();
    render();
  } catch (e) { /* sin frases */ }
}
/* El tiempo se guarda en el móvil para mostrarlo al instante y se renueva cada 15 min como mucho. */
function readTiempoCache() {
  try {
    const c = JSON.parse(localStorage.getItem(TIEMPO_KEY));
    if (c && typeof c.t === 'number' && typeof c.temp === 'number') TIEMPO = c;
  } catch (e) { /* sin copia */ }
}
async function loadTiempo() {
  if (TIEMPO && Date.now() - TIEMPO.t < TIEMPO_FRESCO) return;
  try {
    const res = await fetch(TIEMPO_URL, { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
    if (!res.ok) return;
    const c = (await res.json()).current;
    if (!c || typeof c.temperature_2m !== 'number' || typeof c.wind_speed_10m !== 'number') return;
    TIEMPO = { t: Date.now(), temp: Math.round(c.temperature_2m), code: Number(c.weather_code), wind: Math.round(c.wind_speed_10m), dir: Number(c.wind_direction_10m), day: c.is_day === 1 };
    try { localStorage.setItem(TIEMPO_KEY, JSON.stringify(TIEMPO)); } catch (e) { /* ignorar */ }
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

/* Actualización de la propia app: se comprueba si hay versión nueva en cada apertura y, cuando
   termina de instalarse, la página se recarga sola (una vez) para mostrarla. */
function registerWorker() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller; // en la primera instalación no se recarga
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloading) { reloading = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
}

(async function init() {
  $app.append(h('main', null, h('p', { class: 'empty' }, 'Cargando horarios…')));
  try {
    applyData(await loadData(false));
    readTiempoCache();
    render();
    loadFrases();
    loadTiempo();
  } catch (e) {
    $app.replaceChildren(h('main', null, h('div', { class: 'notice' }, 'No se pudieron cargar los horarios. Comprueba la conexión y vuelve a abrir la app.')));
  }
  // Refresca la cuenta atrás cada 30 s si se está viendo "ahora".
  setInterval(() => { if (!tomorrow && document.visibilityState === 'visible' && !document.activeElement.matches('select,input')) render(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { refreshData(true); loadTiempo(); } });
  registerWorker();
})();
