// Simboli personali di clan e anelli (file l5r-simboli): sono dell'utente, non stanno nell'app,
// si importano e restano solo sul dispositivo.
const KEY = 'l5r.simboli';
const NAME = /^(clan|ring|icon|banner|ribbon|band|bandr):\p{L}+$/u;
const IMAGE = /^data:image\/(png|webp);base64,[A-Za-z0-9+/]+=*$/;
let cache;

function all() {
  if (cache === undefined) {
    try { cache = JSON.parse(globalThis.localStorage?.getItem(KEY)) || {}; } catch { cache = {}; }
  }
  return cache;
}

export const symbol = (kind, name) => all()[`${kind}:${name}`] || '';

export const isSymbolFile = (json) => {
  try { return JSON.parse(json)?.type === 'l5r-simboli'; } catch { return false; }
};

export function importSymbols(json) {
  const valid = Object.entries(JSON.parse(json).symbols || {}).filter(([k, v]) => NAME.test(k) && IMAGE.test(v));
  if (!valid.length) throw new Error('Il file non contiene simboli.');
  const next = Object.fromEntries(valid);
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify(next)); } catch { throw new Error('Memoria del dispositivo piena.'); }
  cache = next;
  return valid.length;
}
