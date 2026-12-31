// Dettaglio di una tecnica, un vantaggio o uno svantaggio, aperto con un tocco.
import { paraHtml } from './print.js';
import { summaryOf } from './summaries.js';
import { esc } from './util.js';

const missing = '<p class="meta">Per il testo completo consulta il manuale alla pagina indicata, oppure carica il file dei testi con «Importa JSON» dall’elenco dei personaggi.</p>';
const brief = (p) => (summaryOf(p) ? `<h5>In breve</h5><p>${esc(summaryOf(p))}</p>${missing}` : missing);

export function showDetail(p) {
  document.getElementById('detail')?.remove();
  const dialog = document.createElement('dialog');
  dialog.id = 'detail';
  dialog.setAttribute('aria-labelledby', 'detail-title');
  dialog.innerHTML = `<form method="dialog">
    <header><h2 id="detail-title">${esc(p.name)}</h2><p class="meta">${esc(p.meta)}${p.note ? ` — ${esc(p.note)}` : ''}</p></header>
    <div class="detail-text">${p.paras ? p.paras.map(paraHtml).join('') : brief(p)}</div>
    <button class="primary">Chiudi</button>
  </form>`;
  // un tocco sullo sfondo chiude
  dialog.addEventListener('click', (ev) => { if (ev.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
