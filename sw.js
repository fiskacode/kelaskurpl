const C = 'kelasku-v1';
const SHELL = ['./', './index.html', './style.css', './app.js', './config.js', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kelasku-') && x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const boleh = u.origin === location.origin || /(jsdelivr|cdnjs|fonts\.googleapis|fonts\.gstatic)/.test(u.hostname);
  if (e.request.method !== 'GET' || !boleh) return; // data GAS tidak pernah di-cache
  e.respondWith(caches.open(C).then(async c => {
    const lama = await c.match(e.request);
    const baru = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; });
    if (lama) { e.waitUntil(baru.catch(() => {})); return lama; }
    return baru;
  }));
});
