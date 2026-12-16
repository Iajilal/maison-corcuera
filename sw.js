/* Maison Corcuera — caché local.
   Imágenes y sprites: se sirven desde la caché (cache-first); cambia VERSION
   cuando sustituyas un archivo de assets/ para que los visitantes lo renueven.
   HTML: siempre se pide a la red primero (network-first), con la copia
   guardada como respaldo sin conexión. */
const VERSION = 'mc-v1';
const ASSETS = [
  'assets/favicon.svg',
  'assets/monogram.webp',
  'assets/icon-instagram.webp',
  'assets/icon-linkedin.webp',
  'assets/icon-x.webp',
  'assets/icon-youtube.webp',
  'assets/stage-sprite-lo.webp',
  'assets/stage-sprite.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  if (url.pathname.includes('/assets/')) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }))
    );
  }
});
