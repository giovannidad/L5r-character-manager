// Invito a installare la PWA. Il browser apre la sua finestra solo dopo un tocco,
// quindi mostriamo un riquadro con il pulsante; su iPhone e iPad le istruzioni.
const KEY = 'l5r.install-dismissed';
const SNOOZE = 14 * 24 * 3600 * 1000;

const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const dismissed = () => Date.now() - Number(localStorage.getItem(KEY) || 0) < SNOOZE;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

let deferred = null;
let banner = null;

function close(remember) {
  banner?.remove();
  banner = null;
  if (remember) localStorage.setItem(KEY, String(Date.now()));
}

function show() {
  if (banner || installed() || dismissed()) return;
  banner = document.createElement('aside');
  banner.id = 'install';
  banner.setAttribute('aria-label', 'Installa l’app');
  banner.innerHTML = `<img src="icons/icon-192.png" alt="" width="44" height="44">
    <div><strong>Installare L5R Character Manager?</strong>
    <p>${deferred ? 'Si apre come un’app e funziona anche senza rete.' : 'Tocca <b>Condividi</b> e poi <b>Aggiungi alla schermata Home</b>.'}</p></div>
    <div class="install-actions">${deferred ? '<button type="button" class="primary" data-install="yes">Installa</button>' : ''}
    <button type="button" data-install="no">${deferred ? 'Non ora' : 'Ho capito'}</button></div>`;
  banner.addEventListener('click', async (ev) => {
    const choice = ev.target.closest('[data-install]')?.dataset.install;
    if (!choice) return;
    if (choice === 'no') { close(true); return; }
    const prompt = deferred;
    deferred = null;
    close(false);
    prompt.prompt();
    if ((await prompt.userChoice).outcome !== 'accepted') localStorage.setItem(KEY, String(Date.now()));
  });
  document.body.append(banner);
}

window.addEventListener('beforeinstallprompt', (ev) => {
  ev.preventDefault();
  deferred = ev;
  close(false);
  show();
});
window.addEventListener('appinstalled', () => close(false));
if (isIos()) show();
