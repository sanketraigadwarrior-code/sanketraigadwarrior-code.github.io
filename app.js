'use strict';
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
