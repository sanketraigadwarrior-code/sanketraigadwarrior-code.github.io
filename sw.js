// Opens the saved copy at once. app.js asks the server for the version and shows the Update button when there is a newer one.
const CACHE = 'srw-b502de5e80', FILES = ['./', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
addEventListener('install', (e) => { skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))); });
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('srw-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request, { cache: 'no-cache' })));
});
const pages = () => clients.matchAll({ type: 'window', includeUncontrolled: true });
addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch {}
  e.waitUntil(Promise.all([
    registration.showNotification(d.title || 'Raigad Warriors', { body: d.body || '', icon: 'icon-192.png', badge: 'badge.png', vibrate: [200, 100, 200] }),
    pages().then((ps) => ps.forEach((p) => p.postMessage('new'))),
  ]));
});
addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(pages().then((ps) => ps[0] ? ps[0].focus().then((p) => p.postMessage('tap')) : clients.openWindow('./')));
});
