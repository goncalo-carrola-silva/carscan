// Guarda a app no telemóvel para abrir sem internet. Muda VERSION a cada publicação.
const VERSION = 'v17', SHELL = 'carscan-' + VERSION, HEAVY = 'carscan-heavy-1';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'js/app.js', 'js/catalog.js', 'js/match.js', 'js/game.js', 'js/db.js', 'js/profile.js', 'js/ai.js', 'js/blur.js', 'js/detect.worker.js',
  'fonts/archivo.woff2', 'icons/sunset-192.png'];
addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('carscan-') && k !== SHELL && k !== HEAVY).map((k) => caches.delete(k)))).then(() => caches.open(HEAVY)).then((c) => c.keys().then((ks) => Promise.all(ks.filter((k) => /plates|cutout/.test(k.url)).map((k) => c.delete(k))))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return;
  const heavy = /\/(vendor|models)\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(heavy ? HEAVY : SHELL), hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(e.request); if (r.ok && heavy) await c.put(e.request, r.clone()); return r; }
    catch (x) { if (e.request.mode === 'navigate') return c.match('index.html'); throw x; }
  })());
});
