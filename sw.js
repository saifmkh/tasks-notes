// Keeps the app itself available offline. Google data is never cached here.
// Other apps on this web address share the cache storage, so only this app's own caches are touched.
const N = '4'; // the app version, the same as in index.html and app.js
const V = 'tasks-notes-v' + N;
const SHELL = ['./', 'index.html', 'app.js?v=' + N, 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('tasks-notes-') && k !== V).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// Android's Share menu: keep what was shared, then open the app, which asks which pad to put it in.
function sharedDb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('tn-pads', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('photos'); r.result.createObjectStore('shared', { autoIncrement: true }); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function receive(req) {
  try {
    const f = await req.formData(), g = k => String(f.get(k) || ''), d = await sharedDb();
    const item = { title: g('title'), text: g('text'), url: g('url'), files: f.getAll('photos').filter(x => x && x.size && typeof x !== 'string') };
    await new Promise((res, rej) => { const t = d.transaction('shared', 'readwrite'); t.objectStore('shared').add(item); t.oncomplete = res; t.onerror = () => rej(t.error); });
    d.close();
  } catch (err) { console.error(err); }
  return Response.redirect('./#pad', 303);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/share-target')) { e.respondWith(receive(e.request)); return; }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  // always ask the server whether a file changed, so the page and its code never come from different versions
  const net = fetch(new Request(e.request, { cache: 'no-cache' })).then(async r => { if (r.ok) (await caches.open(V)).put(key, r.clone()); return r; });
  const saved = () => caches.open(V).then(c => c.match(key));
  // newest version when online; the saved copy after 3 seconds or when offline
  const slow = new Promise(res => setTimeout(res, 3000)).then(saved).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(async () => (await saved()) || Response.error()));
  e.waitUntil(net.catch(() => {}));
});
