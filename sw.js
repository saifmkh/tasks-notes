// Keeps the app itself available offline. Google data is never cached here.
// Other apps on this web address share the cache storage, so only this app's own caches are touched.
const V = 'tasks-notes-v1';
const SHELL = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('tasks-notes-') && k !== V).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const net = fetch(e.request).then(async r => { if (r.ok) (await caches.open(V)).put(key, r.clone()); return r; });
  const saved = () => caches.open(V).then(c => c.match(key));
  // newest version when online; the saved copy after 3 seconds or when offline
  const slow = new Promise(res => setTimeout(res, 3000)).then(saved).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(async () => (await saved()) || Response.error()));
  e.waitUntil(net.catch(() => {}));
});
