// Guarda la app para abrirla sin conexión. Los datos los guarda Firestore aparte.
const CACHE = 'our-way-1';
const APP = ['./', 'estilo.css', 'app.js', 'datos.js', 'util.js', 'cielo.js', 'manifest.webmanifest', 'icono-180.png', 'bubu-dudu.webp',
  ...['app', 'auth', 'firestore'].map(m => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${m}.js`)];

self.addEventListener('install', ev => ev.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(() => self.skipWaiting())));
self.addEventListener('activate', ev => ev.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('our-way-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', ev => {
  const u = new URL(ev.request.url), propia = u.origin === location.origin;
  if (ev.request.method !== 'GET' || !(propia || ['www.gstatic.com', 'fonts.gstatic.com', 'fonts.googleapis.com'].includes(u.hostname))) return;
  ev.respondWith((async () => {
    const c = await caches.open(CACHE);
    const red = async () => { const r = await fetch(ev.request); if (r.ok) ev.waitUntil(c.put(ev.request, r.clone())); return r; };
    if (!propia) return await c.match(ev.request) ?? red();
    // Lo propio va primero a la red para que las mejoras lleguen solas.
    try { return await red(); } catch { return await c.match(ev.request, { ignoreSearch: true }) ?? Response.error(); }
  })());
});
