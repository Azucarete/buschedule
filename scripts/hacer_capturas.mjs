// Rehace las capturas del README: abre la app (servidor local en el puerto 8765) en Chrome headless a 375x812, hace una
// captura por pantalla y las junta, alineadas y con su pie, en UNA sola imagen (assets/screenshots/capturas-vN.png).
// Es un PNG con fondo transparente (sin sobresaltar en el modo oscuro de GitHub; los textos son grises medios, legibles en claro y oscuro). Se junta en una imagen porque las tablas de GitHub reparten mal las columnas y las capturas salían desiguales.
// Requisitos: Node 22+, Chrome, y el servidor en marcha:  python -m http.server 8765 --directory docs
// Uso:  node scripts/hacer_capturas.mjs 3      (el número es la versión del nombre: cambiarlo salta la caché de GitHub)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync, readdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = join(RAIZ, 'assets', 'screenshots');
const N = process.argv[2] || '1';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:8765/';
const VERSION_VISTA = (await (await fetch(BASE + 'app.js')).text()).match(/APP_VERSION = '([^']+)'/)[1];
const PANTALLAS = [
  ['#/', 'Inicio', 'Solo tus trayectos guardados'],
  ['#/t/interurbano/M-010/1', 'Interurbano', 'Línea y sentido'],
  ['#/t/urbano/L1/0', 'Urbano', 'Línea y sentido'],
  ['#/festivos', 'Festivos', 'Días con horario de domingo'],
  ['#/mas', 'Más', 'Novedades y apariencia'],
];
const perfil = mkdtempSync(join(tmpdir(), 'cap-'));
const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${perfil}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let lista;
for (let i = 0; i < 50; i++) { try { lista = await (await fetch('http://127.0.0.1:9333/json')).json(); if (lista.find((t) => t.type === 'page')) break; } catch (e) {} await espera(200); }
const ws = new WebSocket(lista.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; pend.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const ev = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await cdp('Page.enable'); await cdp('Runtime.enable');

// 1) una captura por pantalla (modo claro, sin pantalla de inicio ni aviso de novedades)
await cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
await cdp('Page.navigate', { url: BASE }); await espera(1500);
await ev(`localStorage.clear(); sessionStorage.setItem('buschedule.inicio','1'); localStorage.setItem('buschedule.version.vista','${VERSION_VISTA}'); 1`);
const fotos = [];
for (const [ruta, titulo, pie] of PANTALLAS) {
  await cdp('Page.navigate', { url: BASE + 'index.html' + ruta }); await espera(2500);
  await ev('window.scrollTo(0,0); 1');
  const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
  fotos.push({ titulo, pie, datos: r.result.data });
}

// 2) todas juntas en una imagen: mismo tamaño, misma altura y pies en el mismo sitio
const W = 1000, ancho = 176, hueco = 14;
const html = `<!DOCTYPE html><meta charset="utf-8"><style>
 body{margin:0;background:transparent;font:15px/1.3 "Segoe UI",Inter,system-ui,sans-serif;color:#7d8590}
 .fila{display:flex;justify-content:center;gap:${hueco}px;padding:24px 20px 20px}
 .col{width:${ancho}px;text-align:center}
 img{display:block;width:${ancho}px;border-radius:16px;box-shadow:0 0 0 1px rgba(128,128,128,.4)}
 b{display:block;margin-top:12px;font-size:16px}
 span{display:block;font-size:13px;margin-top:2px;min-height:34px}
</style><div class="fila">${fotos.map((f) => `<div class="col"><img src="data:image/jpeg;base64,${f.datos}"><b>${f.titulo}</b><span>${f.pie}</span></div>`).join('')}</div>`;
await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: 700, deviceScaleFactor: 2, mobile: false });
await cdp('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }); // fondo transparente
await cdp('Page.navigate', { url: 'about:blank' }); await espera(300);
const arbol = (await cdp('Page.getFrameTree')).result.frameTree.frame.id;
await cdp('Page.setDocumentContent', { frameId: arbol, html }); await espera(800);
const alto = await ev('Math.ceil(document.querySelector(".fila").getBoundingClientRect().height)');
const r = await cdp('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: alto, scale: 1 } });
for (const f of readdirSync(SALIDA)) if (/\.(jpg|png)$/.test(f)) unlinkSync(join(SALIDA, f)); // fuera las capturas antiguas
const nombre = `capturas-v${N}.png`;
writeFileSync(join(SALIDA, nombre), Buffer.from(r.result.data, 'base64'));
console.log('Escrito assets/screenshots/' + nombre, `(${W}x${alto} puntos)`);
ws.close(); proc.kill(); process.exit(0);
