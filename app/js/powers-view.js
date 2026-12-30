// Scelta dei poteri da stampare come schede.
import { catalog, powers, count } from './texts.js';
import { compute, getSchool } from './engine.js';
import { printPowers } from './print.js';
import * as store from './store.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nameOf = (c) => [c.familyName, c.name].filter(Boolean).join(' ') || 'Samurai senza nome';
const GROUPS = ['Capacità di scuola', 'Kata', 'Shūji', 'Rituali', 'Kihō', 'Invocazioni', 'Ninjutsu', 'Mahō', 'Distinzioni', 'Passioni', 'Avversità', 'Ansietà'];

const state = { who: '', group: '', search: '', selected: new Set() };

function ofCharacter(id) {
  const ch = store.get(id);
  return ch ? powers(compute(ch), getSchool(ch)) : [];
}

/** Apre la selezione; con un personaggio parte dai suoi poteri. */
export function openFor(id) {
  Object.assign(state, { who: id || '', group: '', search: '', selected: new Set(ofCharacter(id).map((p) => p.key)) });
}

export const back = () => state.who;

function visible() {
  const q = state.search.trim().toLowerCase();
  const own = state.who && new Set(ofCharacter(state.who).map((p) => p.key));
  return catalog().filter((p) => (state.group ? p.group === state.group : !own || own.has(p.key) || state.selected.has(p.key) || q)
    && (!q || p.name.toLowerCase().includes(q)));
}

const chosen = () => catalog().filter((p) => state.selected.has(p.key));

const item = (p) => `<label class="power"><input type="checkbox" data-bind="powers.toggle" value="${esc(p.key)}" ${state.selected.has(p.key) ? 'checked' : ''}>
  <span><b>${esc(p.name)}</b><small>${esc(p.meta)}</small></span></label>`;

export function view() {
  const list = store.all();
  const shown = visible();
  const n = state.selected.size;
  const opt = (value, text, current) => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(text)}</option>`;
  return `
  <header class="top"><button type="button" class="link" data-act="powers-close">‹ Indietro</button><strong>Schede dei poteri</strong><span></span></header>
  <section class="panel">
    <label class="field">Personaggio
      <select data-bind="powers.who">${opt('', 'Nessuno: tutto il catalogo', state.who)}${list.map((c) => opt(c.id, nameOf(c), state.who)).join('')}</select></label>
    <label class="field">Categoria
      <select data-bind="powers.group">${opt('', state.who ? 'I poteri del personaggio' : 'Tutte', state.group)}${GROUPS.map((g) => opt(g, g, state.group)).join('')}</select></label>
    <input type="search" data-powers-search placeholder="Cerca per nome" value="${esc(state.search)}" aria-label="Cerca un potere">
    <p class="meta">${count() ? 'Descrizioni complete caricate su questo dispositivo.' : 'Senza descrizioni caricate le schede riportano nome, categoria e pagina del manuale.'}
      <label class="link">${count() ? 'Ricarica i testi' : 'Importa testi'}<input type="file" accept="application/json,.json" data-import hidden></label></p>
    <div class="actions">
      <button type="button" data-act="powers:all">Seleziona visibili</button>
      <button type="button" data-act="powers:none" ${n ? '' : 'disabled'}>Azzera</button>
    </div>
  </section>
  <section class="panel power-list">${shown.length ? shown.map(item).join('') : '<p class="muted">Nessun potere trovato.</p>'}</section>
  <div class="actions powers-bar">
    <button type="button" class="primary" data-act="powers:illustrata" ${n ? '' : 'disabled'}>PDF illustrato (${n})</button>
    <button type="button" data-act="powers:stampa" ${n ? '' : 'disabled'}>PDF da stampa (${n})</button>
  </div>`;
}

export function act(name) {
  if (name === 'all') for (const p of visible()) state.selected.add(p.key);
  else if (name === 'none') state.selected.clear();
  else {
    const ch = state.who && store.get(state.who);
    printPowers(chosen(), name, ch ? nameOf(ch) : 'Poteri scelti');
  }
}

export function set(key, value) {
  if (key === 'toggle') {
    if (state.selected.has(value)) state.selected.delete(value);
    else state.selected.add(value);
  } else if (key === 'who') openFor(value);
  else state[key] = value;
}
