// Schermata di avvio: registra il service worker e cerca aggiornamenti.
import { logoSvg } from './logo.js';
import { VERSION } from './version.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const within = (promise, ms) => Promise.race([promise, wait(ms).then(() => { throw new Error('timeout'); })]);
const MIN_VISIBLE = 1000; // il tempo di vedere il logo animato
const TIMEOUT = 4000; // con rete lenta si parte dalla versione salvata

async function checkUpdates(say) {
  if (!('serviceWorker' in navigator)) return 'Pronto';
  const hadController = !!navigator.serviceWorker.controller;
  const changed = new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
  try {
    const reg = await within(navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }), TIMEOUT);
    if (!navigator.onLine) return 'Sei offline: apro la versione salvata';
    await within(reg.update(), TIMEOUT);
    const incoming = reg.installing || reg.waiting;
    if (!hadController) return 'Pronto';
    if (incoming) {
      say('Scarico l’aggiornamento…');
      await within(changed, 20000);
      say('Aggiornato! Riavvio…');
      await wait(600);
      location.reload();
      return new Promise(() => {}); // la pagina si sta ricaricando
    }
    return 'Sei aggiornato';
  } catch {
    return hadController ? 'Aggiornamenti non disponibili: apro la versione salvata' : 'Pronto';
  }
}

export async function runSplash() {
  const el = document.getElementById('splash');
  if (!el) return;
  el.innerHTML = `${logoSvg({ size: 190 })}
    <h1>L5R Character Manager</h1>
    <p class="splash-sub">La Leggenda dei Cinque Anelli</p>
    <p class="splash-status" role="status">Cerco aggiornamenti…</p>
    <p class="splash-version">versione ${VERSION}</p>`;
  el.classList.add('checking');
  const say = (text) => { el.querySelector('.splash-status').textContent = text; };
  const started = performance.now();
  const result = await checkUpdates(say);
  await wait(Math.max(0, MIN_VISIBLE - (performance.now() - started)));
  say(result);
  el.classList.remove('checking');
  await wait(300);
  el.classList.add('out');
  await wait(400); // dissolvenza
  el.remove();
}
