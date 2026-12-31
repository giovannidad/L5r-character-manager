// Persistenza locale dei personaggi (localStorage).
import { newCharacter } from './engine.js';
import { DEFAULTS } from './defaults.js';
import { isPortrait } from './portrait.js';

const KEY = 'l5r.characters';
const SEEDED = 'l5r.predefiniti';
let memory = []; // ripiego se lo storage non è disponibile

export function all() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return memory;
  }
}

function write(list) {
  memory = list;
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; /* modalità privata o quota piena */ }
}

/** Alla prima occasione aggiunge i personaggi d'esempio, dopo quelli già presenti. */
export function seedDefaults() {
  try {
    if (localStorage.getItem(SEEDED)) return;
    const list = all();
    const have = new Set(list.map((c) => c.id));
    if (write([...list, ...structuredClone(DEFAULTS.filter((c) => !have.has(c.id)))])) localStorage.setItem(SEEDED, '1');
  } catch { /* storage non disponibile */ }
}

export const get = (id) => all().find((c) => c.id === id) || null;

export function put(ch) {
  const list = all();
  const i = list.findIndex((c) => c.id === ch.id);
  if (i < 0) list.unshift(ch); else list[i] = ch;
  return write(list);
}

export const remove = (id) => write(all().filter((c) => c.id !== id));

/** Importa solo i campi noti, con il tipo giusto. Restituisce quanti personaggi ha aggiunto. */
export function importJson(text) {
  const data = JSON.parse(text);
  const items = (Array.isArray(data) ? data : [data]).filter((c) => c && typeof c === 'object' && c.v === 1);
  if (!items.length) throw new Error('il file non contiene personaggi di questa app');
  const merge = (base, src) => {
    for (const k of Object.keys(base)) {
      const b = base[k];
      const s = src?.[k];
      if (s === undefined || s === null) continue;
      if (Array.isArray(b)) { if (Array.isArray(s)) base[k] = s; }
      else if (b && typeof b === 'object') {
        if (typeof s !== 'object') continue;
        if (Object.keys(b).length) merge(b, s); else base[k] = s;
      } else if (b === null || typeof s === typeof b) base[k] = s;
    }
    return base;
  };
  const existing = new Set(all().map((c) => c.id));
  items.forEach((c, i) => {
    const ch = merge(newCharacter(), c);
    if (!isPortrait(ch.portrait)) ch.portrait = '';
    ch.id = /^\w+$/.test(ch.id) && !existing.has(ch.id) ? ch.id : `${Date.now()}${i}`;
    existing.add(ch.id);
    put(ch);
  });
  return items.length;
}
