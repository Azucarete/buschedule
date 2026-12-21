/* Service worker: la app funciona sin conexión y se actualiza sola.
   Estrategia para TODO (app y datos): primero la red (saltándose la caché del navegador) y,
   si no responde en unos segundos o no hay conexión, la última copia guardada.
   Así, con conexión, siempre se abre la versión más reciente; sin ella, la última descargada. */
const CACHE = 'buschedule-v17'; // súbelo con cada versión nueva (junto con APP_VERSION en app.js)
const SHELL = ['./', 'index.html', 'styles.css', 'tema.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(req) {
  const fresh = new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' });
  const network = fetch(fresh).then((res) => {
    if (res && res.ok && res.type === 'basic') { // solo respuestas propias y correctas
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req.url, copy));
    }
    return res;
  });
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), NETWORK_TIMEOUT_MS));
  return Promise.race([network, timeout]).catch(async () => {
    const cached = await caches.match(req.url, { ignoreSearch: true });
    // Si hay copia guardada se usa; si no, se espera a la red (sin límite de tiempo).
    return cached || network;
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(networkFirst(req));
});
