'use strict';
const VERSION = 'b2be52f7b3';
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
