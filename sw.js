// Cogumelo Games SW — network-first (site remoto é a fonte da verdade = OTA automático)
const CACHE = 'cogumelo-v498';   // mude a cada deploy: o activate apaga os caches antigos
const FALLBACK = ['/', '/icons/icon-192.png', '/icons/icon-512.png', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FALLBACK)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  if (/\.mp4(\?|$)/.test(e.request.url) || e.request.headers.has('range')) return;   // vídeo é grande e vem em pedaços: não guarda
  e.respondWith(
    fetch(e.request, {cache: 'no-store'}).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/')))
  );
});
