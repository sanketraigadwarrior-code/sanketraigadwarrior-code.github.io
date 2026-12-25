'use strict';
const VERSION = 'a9442854a6';
/* A newer version is on the server: ask for it before anything else. */
async function checkVersion() {
  try {
    const v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v;
    if (v === VERSION || Date.now() - (sessionStorage.updated || 0) < 120000) return;
    document.getElementById('dlg').close();
    document.getElementById('upd').hidden = false;
  } catch {}
}
document.querySelector('#upd button').onclick = async (e) => {
  e.target.disabled = true; e.target.textContent = 'Updating…';
  sessionStorage.updated = Date.now();
  try {
    for (const k of await caches.keys()) await caches.delete(k);
    const r = await navigator.serviceWorker.getRegistration();
    if (r) await Promise.race([r.update(), new Promise((ok) => setTimeout(ok, 5000))]);
  } catch {}
  location.reload();
};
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
