// Descrizioni complete prese dal manuale dell'utente (testi-manuale.json, vedi tools/estrai-testi.py).
// Il testo è protetto: non sta nell'app, si importa e resta solo sul dispositivo.
import { SCHOOLS } from './data.js';
import { TECHNIQUES, TRAITS } from './data-lists.js';

const KEY = 'l5r.testi';
let cache;

const norm = (s) => String(s).normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function all() {
  if (cache === undefined) {
    try { cache = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { cache = {}; }
  }
  return cache;
}

export const count = () => Object.keys(all()).length;

export const isTextFile = (json) => {
  try { return JSON.parse(json)?.type === 'l5r-testi'; } catch { return false; }
};

export function importTexts(json) {
  const { texts } = JSON.parse(json);
  const valid = Object.entries(texts || {}).filter(([, v]) => Array.isArray(v) && v.every((p) => typeof p === 'string'));
  if (!valid.length) throw new Error('Il file non contiene descrizioni.');
  cache = Object.fromEntries(valid);
  full = null;
  globalThis.localStorage?.setItem(KEY, JSON.stringify(cache));
  return valid.length;
}

const KIND = { distinzione: 'Distinzione', passione: 'Passione', avversita: 'Avversità', ansieta: 'Ansietà' };
const PLURAL = { distinzione: 'Distinzioni', passione: 'Passioni', avversita: 'Avversità', ansieta: 'Ansietà' };
const get = (key) => all()[key] || null;
const item = (key, group, name, meta) => ({ key, group, name, meta, paras: get(key) });
const school = (s) => item(`s:${norm(s.ability[0])}`, 'Capacità di scuola', s.ability[0], `Capacità di scuola · ${s.name} · p. ${s.page}`);
const technique = (name, category, rank, page) => item(`k:${norm(name)}`, category, name, [category, rank && `grado ${rank}`, page && `p. ${page}`].filter(Boolean).join(' · '));
const trait = (kind, name, ring, page) => ({ kind, ...item(`t:${norm(name)}:${page}`, PLURAL[kind], name, `${KIND[kind]} · ${ring} · p. ${page}`), ring });

let full = null; // costruito una volta, rifatto quando si importano i testi

/** Tutti i poteri del gioco; paras è null se manca la descrizione. */
export function catalog() {
  full ??= [
    ...SCHOOLS.map(school),
    ...TECHNIQUES.map((t) => technique(t.name, t.category, t.rank, t.page)),
    ...TRAITS.map((t) => trait(t.kind, t.name, t.ring, t.page)),
  ];
  return full;
}

/** Tecnica o tratto per nome (le capacità di scuola hanno già il testo nella scheda). */
export const byName = (name) => catalog().find((p) => p.name === name && !p.key.startsWith('s:'));

/** Poteri di un personaggio. */
export function powers(r, sch) {
  return [
    ...(sch ? [school(sch)] : []),
    ...r.techniques.map((x) => technique(x.name, x.category, x.rank, x.page)),
    ...r.traits.map((x) => ({ ...trait(x.kind, x.name, x.ring, x.page), note: x.note })),
  ];
}
