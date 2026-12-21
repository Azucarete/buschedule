// Genera la imagen de vista previa social (docs/social-preview.jpg, 1280x640): la que sale al compartir el enlace
// de la web por WhatsApp, Telegram, etc. (etiquetas og:image de docs/index.html) y la que se sube a mano en GitHub
// (Settings > General > Social preview). Mismo método que hacer_capturas.mjs: Chrome headless por CDP.
// Requisitos: Node 22+, Chrome y el servidor en marcha:  python -m http.server 8765 --directory docs
// Uso:  node scripts/hacer_social.mjs
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:8765/';
const perfil = mkdtempSync(join(tmpdir(), 'soc-'));
const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${perfil}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let lista;
for (let i = 0; i < 50; i++) { try { lista = await (await fetch('http://127.0.0.1:9334/json')).json(); if (lista.find((t) => t.type === 'page')) break; } catch (e) {} await espera(200); }
const ws = new WebSocket(lista.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; pend.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const ev = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await cdp('Page.enable'); await cdp('Runtime.enable');

// dos pantallas de la app (modo claro, sin pantalla de inicio ni aviso de novedades)
await cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
await cdp('Page.navigate', { url: BASE }); await espera(1500);
const version = (await (await fetch(BASE + 'app.js')).text()).match(/APP_VERSION = '([^']+)'/)[1];
await ev(`localStorage.clear(); sessionStorage.setItem('buschedule.inicio','1'); localStorage.setItem('buschedule.version.vista','${version}'); 1`);
const fotos = [];
for (const ruta of ['#/', '#/t/interurbano/M-010/1']) {
  await cdp('Page.navigate', { url: BASE + 'index.html' + ruta }); await espera(2500);
  fotos.push((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).result.data);
}

const icono = `<svg viewBox="0 0 1024 1024" width="108" height="108"><rect width="1024" height="1024" rx="225" fill="#112231"/><rect x="211" y="181" width="602" height="571" rx="70" fill="#fff"/><rect x="261" y="241" width="502" height="230" rx="36" fill="#112231"/><circle cx="316" cy="648" r="45" fill="#112231"/><circle cx="708" cy="648" r="45" fill="#112231"/><rect x="281" y="753" width="100" height="55" fill="#fff"/><rect x="643" y="753" width="100" height="55" fill="#fff"/><circle cx="402" cy="823" r="36" fill="#2a8a4a"/><circle cx="512" cy="823" r="36" fill="#d9730d"/><circle cx="622" cy="823" r="36" fill="#2a6fdb"/></svg>`;
const html = `<!DOCTYPE html><meta charset="utf-8"><style>
 *{box-sizing:border-box}
 body{margin:0;width:1280px;height:640px;overflow:hidden;position:relative;background:#112231;color:#fff;font-family:"Segoe UI",Inter,system-ui,sans-serif}
 .texto{position:absolute;left:80px;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center}
 .marca{display:flex;align-items:center;gap:26px}
 .marca svg{border-radius:25px;box-shadow:0 0 0 2px rgba(255,255,255,.18)}
 h1{margin:0;font-size:84px;font-weight:800;letter-spacing:-1px;line-height:1}
 p{margin:34px 0 0;font-size:35px;line-height:1.3;color:rgba(255,255,255,.88);max-width:600px}
 .chips{display:flex;gap:14px;margin-top:38px}
 .chip{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.1);border-radius:999px;padding:12px 22px;font-size:25px;font-weight:700}
 .chip i{width:15px;height:15px;border-radius:50%;display:block}
 .tel{position:absolute;width:262px;border-radius:30px;box-shadow:0 0 0 2px rgba(255,255,255,.16),0 24px 60px rgba(0,0,0,.5);display:block}
</style>
<div class="texto"><div class="marca">${icono}<h1>Buschedule</h1></div>
<p>Horarios de autobús y Cercanías en San Fernando (Cádiz)</p>
<div class="chips"><span class="chip"><i style="background:#2a9d5c"></i>Urbano</span><span class="chip"><i style="background:#f08a24"></i>Interurbano</span><span class="chip"><i style="background:#4d8ef0"></i>Cercanías</span></div></div>
<img class="tel" style="left:745px;top:64px" src="data:image/jpeg;base64,${fotos[0]}">
<img class="tel" style="left:985px;top:150px" src="data:image/jpeg;base64,${fotos[1]}">`;
await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 640, deviceScaleFactor: 1, mobile: false });
await cdp('Page.navigate', { url: 'about:blank' }); await espera(300);
const frame = (await cdp('Page.getFrameTree')).result.frameTree.frame.id;
await cdp('Page.setDocumentContent', { frameId: frame, html }); await espera(800);
const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1280, height: 640, scale: 1 } });
writeFileSync(join(RAIZ, 'docs', 'social-preview.jpg'), Buffer.from(r.result.data, 'base64'));
console.log('Escrito docs/social-preview.jpg');
ws.close(); proc.kill(); process.exit(0);
