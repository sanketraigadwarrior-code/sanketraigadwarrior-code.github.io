'use strict';
const VERSION = 'b502de5e80';
const newest = async () => (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v;
/* A newer version is on the server: the login page marks its Update button, inside the CRM a page asks for it. */
async function checkVersion() {
  try {
    const v = await newest();
    if (v === VERSION || Date.now() - (sessionStorage.updated || 0) < 120000) return;
    document.getElementById('dlg').close();
    document.body.classList.add('newver');
    document.getElementById('upd').hidden = false;
  } catch {}
}
async function update(button) {
  button.disabled = true; button.textContent = 'Updating…';
  sessionStorage.updated = Date.now();
  try {
    for (const k of await caches.keys()) await caches.delete(k);
    await fetch('app.js', { cache: 'reload' }); // a browser without the service worker would keep the old one for ten minutes
    const r = await navigator.serviceWorker.getRegistration();
    if (r) await Promise.race([r.update(), new Promise((ok) => setTimeout(ok, 5000))]);
  } catch {}
  location.reload();
}
document.querySelector('#upd button').onclick = (e) => update(e.target);
document.addEventListener('click', async (e) => {
  if (e.target.id !== 'upnow') return;
  try { if (await newest() === VERSION) toast('You already have the newest version'); else update(e.target); }
  catch { toast('No connection. Check the internet and try again.'); }
});
/* Phone notifications. what: 'on' asks the person, 'look' only looks. Answers { perm, sub }. */
const b64 = (x) => btoa(String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const raw = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
window.phonePush = async (what, key) => {
  if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) return { perm: /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios' : 'none' };
  if (what === 'on' && Notification.permission === 'default') await Notification.requestPermission();
  const r = { perm: Notification.permission };
  if (r.perm !== 'granted') return r;
  const g = await navigator.serviceWorker.ready;
  let s = await g.pushManager.getSubscription();
  if (key && s && s.options.applicationServerKey && b64(s.options.applicationServerKey) !== key) { await s.unsubscribe(); s = null; }
  if (key && !s) s = await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(key) });
  if (s) r.sub = { e: s.endpoint, k: b64(s.getKey('p256dh')), a: b64(s.getKey('auth')) };
  return r;
};
if (S) syncBell();
/* A notification came while the CRM is open: take the new data. Not everybody in the same second. */
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (S && !document.hidden) setTimeout(() => { if (S) renew().catch(() => {}); }, e.data === 'tap' ? 0 : Math.random() * 8000); });
checkVersion();
document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.getElementById('dlg').open) checkVersion(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
(() => {
  const box = document.getElementById('inst'), [text, yes, no] = box.children;
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  let ask = null;
  const show = (t, button) => { text.textContent = t; yes.hidden = !button; box.hidden = false; };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; show('Put the CRM on your phone.', true); });
  addEventListener('appinstalled', () => { box.hidden = true; });
  yes.onclick = () => { box.hidden = true; if (ask) ask.prompt(); ask = null; };
  no.onclick = () => { box.hidden = true; };
  if (!installed && /iPhone|iPad/.test(navigator.userAgent)) show('To install: tap Share, then Add to Home Screen.', false);
})();
