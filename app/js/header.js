// Barra in alto: indietro, avanti, titolo, comandi rapidi e menu della schermata.
import { esc } from './util.js';

const REPO = 'https://github.com/giovannidad/L5r-character-manager';
const SITE = 'https://www.giovannidaddabbo.com';

const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  forward: '<path d="M9 5l7 7-7 7"/>',
  home: '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  sheet: '<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>',
  menu: '<path d="M12 5h.01M12 12h.01M12 19h.01"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

const button = (act, name, label, attrs = '') => `<button type="button" data-act="${act}" aria-label="${label}" title="${label}" ${attrs}>${icon(name)}</button>`;
const item = (act, label, val = '', cls = '') => `<button type="button" data-act="${act}" data-val="${esc(val)}" class="${cls}">${label}</button>`;
const link = (href, label) => `<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${label}</a>`;

/** Comandi del menu che dipendono dalla schermata. */
function contextual({ view, id, hasCharacters }) {
  if (view === 'sheet') {
    return [item('edit', 'Modifica'), item('pdf', 'Salva PDF'), item('print', 'Stampa'),
      item('export', 'Esporta JSON'), item('duplicate', 'Duplica'), item('delete', 'Elimina', id, 'danger')].join('');
  }
  if (view === 'wizard') return item('sheet', 'Vai alla scheda');
  if (view === 'home' && hasCharacters) return item('export-all', 'Esporta tutti i personaggi');
  return '';
}

export function headerHtml({ view, title, id, canBack, canForward, hasCharacters }) {
  const owner = view === 'sheet' || view === 'wizard' ? id : '';
  const quick = { sheet: () => button('edit', 'edit', 'Modifica'), wizard: () => button('sheet', 'sheet', 'Vai alla scheda') }[view]?.() || '';
  const own = contextual({ view, id, hasCharacters });
  return `
  <div class="bar-in">
    ${button('back', 'back', 'Indietro', canBack ? '' : 'disabled')}
    ${button('forward', 'forward', 'Avanti', canForward ? '' : 'disabled')}
    <strong class="bar-title">${esc(title)}</strong>
    ${view === 'home' ? '' : button('home', 'home', 'Elenco')}
    ${view === 'dice' ? '' : `<button type="button" data-act="dice-open" data-val="${esc(owner)}" aria-label="Tira i dadi" title="Tira i dadi">${icon('dice')}</button>`}
    ${quick}
    <details class="menu"><summary aria-label="Altri comandi" title="Altri comandi">${icon('menu')}</summary>
      <nav class="menu-list">
        ${own ? `${own}<hr>` : ''}
        ${view === 'home' ? '' : item('home', 'Elenco personaggi')}
        ${item('new-guided', 'Nuovo personaggio')}
        ${item('powers-open', 'Schede dei poteri', owner)}
        <hr>
        ${item('news', 'Novità')}
        ${link('guida.html', 'Guida')}
        ${link(REPO, 'Codice su GitHub')}
        ${link(SITE, 'giovannidaddabbo.com')}
      </nav>
    </details>
  </div>`;
}
