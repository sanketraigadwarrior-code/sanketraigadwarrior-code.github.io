// Opens the saved copy at once. app.js asks the server for the version and shows the Update button when there is a newer one.
const CACHE = 'srw-b2be52f7b3', FILES = ['./', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
addEventListener('install', (e) => { skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))); });
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('srw-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request, { cache: 'no-cache' })));
});
