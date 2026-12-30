// Descrizioni complete prese dal manuale dell'utente (testi-manuale.json, vedi tools/estrai-testi.py).
// Il testo è protetto: non sta nell'app, si importa e resta solo sul dispositivo.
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
  globalThis.localStorage?.setItem(KEY, JSON.stringify(cache));
  return valid.length;
}

/** Elenco dei poteri di un personaggio; paras è null se manca la descrizione. */
export function powers(r, school) {
  const t = all();
  const get = (key) => t[key] || null;
  const KIND = { distinzione: 'Distinzione', passione: 'Passione', avversita: 'Avversità', ansieta: 'Ansietà' };
  return [
    ...(school ? [{ name: school.ability[0], meta: `Capacità di scuola · p. ${school.page}`, paras: get(`s:${norm(school.ability[0])}`) }] : []),
    ...r.techniques.map((x) => ({ name: x.name, meta: [x.category, x.rank && `grado ${x.rank}`, x.page && `p. ${x.page}`].filter(Boolean).join(' · '), paras: get(`k:${norm(x.name)}`) })),
    ...r.traits.map((x) => ({ name: x.name, meta: `${KIND[x.kind]} · ${x.ring} · p. ${x.page}`, ring: x.ring, note: x.note, paras: get(`t:${norm(x.name)}:${x.page}`) })),
  ];
}
