// Dopo un aggiornamento mostra cosa è cambiato; dal menu si può rivedere quando si vuole.
import { CHANGES } from './changes.js';
import { esc } from './util.js';

const KEY = 'l5r.seen-version';
const SHOWN = 5; // al massimo queste versioni per volta

const compare = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

/**
 * Versioni da raccontare: quelle successive all'ultima vista.
 * Chi usava già l'app prima di questa funzione vede l'ultima; chi la apre per la prima volta nulla.
 */
export function unseen(seen, returning, changes = CHANGES) {
  if (seen) return changes.filter((c) => compare(c.version, seen) > 0).slice(0, SHOWN);
  return returning ? changes.slice(0, 1) : [];
}

export function showChanges(list = CHANGES.slice(0, SHOWN), title = 'Novità') {
  document.getElementById('whats-new')?.remove();
  const dialog = document.createElement('dialog');
  dialog.id = 'whats-new';
  dialog.setAttribute('aria-labelledby', 'whats-new-title');
  dialog.innerHTML = `<form method="dialog">
    <h2 id="whats-new-title">${esc(title)}</h2>
    <div class="changes">${list.map((c) => `<h3>${esc(c.version)} <small>${esc(c.date)}</small></h3><ul>${c.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}</div>
    <button class="primary" autofocus>Ho capito</button>
  </form>`;
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector('.changes').scrollTop = 0;
}

/** Da chiamare all'avvio, dopo la schermata iniziale. */
export function announceUpdate() {
  try {
    const seen = localStorage.getItem(KEY);
    const returning = Object.keys(localStorage).some((k) => k.startsWith('l5r.'));
    const list = unseen(seen, returning);
    localStorage.setItem(KEY, CHANGES[0].version);
    if (list.length) showChanges(list, 'L’app è stata aggiornata');
  } catch { /* senza memoria locale non si può sapere cosa è già stato visto */ }
}
