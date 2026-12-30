// Motore delle regole: funzioni pure, senza DOM.
import { RINGS, SKILLS, CLANS, FAMILIES, SCHOOLS, Q8_SKILLS, HERITAGE, tableLookup } from './data.js';
import { TRAITS, TECHNIQUES } from './data-lists.js';
import { ALL_ITEMS, WEAPONS } from './gear.js';

export const CAP = 3;

export function newCharacter(id = String(Date.now())) {
  return {
    v: 1, id, gender: '',
    clan: '', family: '', familyRing: '', school: '', schoolRings: [], schoolSkills: [], tech: {}, out: {},
    tattooKiho: '', tattooDesign: '', bonusSkill: '',
    q4: '', q7: { mode: '', skill: '' }, q8: { mode: '', skill: '' },
    distinction: '', passion: '', adversity: '', anxiety: '',
    q13: { mode: '', trait: '', skill: '' }, notes: {},
    q16Item: '', q17Skill: '',
    heritage: { rolls: [], pick: null, sub: null, item: '', qualities: [], technique: '', mode10: '', down: '', up: '' },
    familyName: '', name: '', portrait: '', kanji: '', redirect: {}, texts: {},
  };
}

export const getFamily = (ch) => (FAMILIES[ch.clan] || []).find((f) => f.name === ch.family);
export const getSchool = (ch) => SCHOOLS.find((s) => s.name === ch.school);
export const getTrait = (name) => TRAITS.find((t) => t.name === name);
export const getHeritage = (ch) => {
  const h = ch.heritage;
  return h.pick === null || h.rolls[h.pick] === undefined ? null : HERITAGE[h.rolls[h.pick] - 1];
};

/** Tecniche di grado 1 per la categoria indicata dal risultato "Conoscenze Rubate". */
export function stolenTechniques(category) {
  const cats = category === 'Mahō/Ninjutsu' ? ['Mahō', 'Ninjutsu'] : [category];
  return TECHNIQUES.filter((t) => t.rank === 1 && cats.includes(t.category));
}

export const tattooOptions = () => TECHNIQUES.filter((t) => t.rank === 1 && t.category === 'Kihō').map((t) => t.name);

/** Elenco degli oggetti selezionabili entro una rarità massima. */
export const itemsUpTo = (max) => ALL_ITEMS.filter((i) => i.rarity <= max).map((i) => i.name);
export const weaponsUpTo = (max) => WEAPONS.filter((i) => i.rarity <= max).map((i) => i.name);

export function compute(ch) {
  const rings = Object.fromEntries(RINGS.map((r) => [r, 1]));
  const skills = Object.fromEntries(SKILLS.map((s) => [s, 0]));
  const pending = []; // scelte che sforerebbero il limite di 3
  const issues = [];
  const issue = (step, msg) => issues.push({ step, msg });

  const bump = (bag, kind, step, key, id) => {
    if (!id) return;
    if (bag[id] < CAP) { bag[id] += 1; return; }
    const alt = ch.redirect[key];
    if (alt && alt !== id && bag[alt] !== undefined && bag[alt] < CAP) { bag[alt] += 1; }
    pending.push({ key, kind, step, blocked: id, chosen: alt && alt !== id ? alt : '' });
    if (!alt || alt === id) issue(step, `${id} è già a ${CAP}: scegli ${kind === 'ring' ? 'un altro anello' : 'un’altra abilità'}.`);
  };
  const ring = (step, key, id) => bump(rings, 'ring', step, key, id);
  const skill = (step, key, id) => bump(skills, 'skill', step, key, id);

  const clan = CLANS[ch.clan];
  const family = getFamily(ch);
  const school = getSchool(ch);
  const heritage = getHeritage(ch);

  if (!clan) issue('clan', 'Scegli il clan.');
  else { ring('clan', 'clan.ring', clan.ring); skill('clan', 'clan.skill', clan.skill); }

  if (!family) issue('family', 'Scegli la famiglia.');
  else {
    if (!family.rings.includes(ch.familyRing)) issue('family', 'Scegli l’anello di famiglia.');
    else ring('family', 'family.ring', ch.familyRing);
    family.skills.forEach((s, i) => skill('family', `family.skill${i}`, s));
  }

  if (!school) issue('school', 'Scegli la scuola.');
  else {
    if (school.rings === 'any2') {
      const [a, b] = ch.schoolRings;
      if (!a || !b || a === b) issue('school', 'Scegli due anelli diversi per la scuola.');
      if (a) ring('school', 'school.ring0', a);
      if (b && b !== a) ring('school', 'school.ring1', b);
    } else school.rings.forEach((r, i) => ring('school', `school.ring${i}`, r));
    const chosen = ch.schoolSkills.filter((s) => school.skills.includes(s));
    if (chosen.length !== school.n) issue('school', `Scegli ${school.n} abilità di scuola (${chosen.length}/${school.n}).`);
    chosen.slice(0, school.n).forEach((s) => skill('school', `school.${s}`, s));
    school.tech.forEach((g, gi) => {
      if (g.pick < g.from.length && (ch.tech[gi] || []).length !== g.pick) issue('school', `Scegli ${g.pick} tra le tecniche ${g.category}.`);
    });
    school.outfit.forEach((e, i) => {
      if (typeof e !== 'string' && !outfitEntry(ch, e, i).complete) issue('school', 'Completa la dotazione di partenza.');
    });
    if (school.tattoo && !ch.tattooKiho) issue('school', 'Scegli il kihō del primo tatuaggio.');
    if (school.bonusSkill && !school.bonusSkill.includes(ch.bonusSkill)) issue('school', 'Scegli l’abilità bonus del curriculum.');
    if (school.femaleOnly && ch.gender === 'm') issue('school', 'La scuola Utaku accetta solo donne.');
  }

  if (!ch.q4) issue('q4', 'Scegli in che modo si distingue.');
  else ring('q4', 'q4.ring', ch.q4);

  if (ch.q7.mode === 'rebel') {
    if (!ch.q7.skill) issue('q7', 'Scegli un’abilità a 0.');
    else if (skills[ch.q7.skill] > 0) issue('q7', `${ch.q7.skill} non è più a 0: scegline un’altra.`);
    else skill('q7', 'q7.skill', ch.q7.skill);
  } else if (ch.q7.mode !== 'loyal') issue('q7', 'Scegli il rapporto con il clan.');

  if (ch.q8.mode === 'divergent') {
    if (!Q8_SKILLS.includes(ch.q8.skill)) issue('q8', 'Scegli l’abilità.');
    else skill('q8', 'q8.skill', ch.q8.skill);
  } else if (ch.q8.mode !== 'orthodox') issue('q8', 'Scegli il rapporto con il Bushidō.');

  const need = [['distinction', 'q9', 'una distinzione'], ['adversity', 'q10', 'un’avversità'], ['passion', 'q11', 'una passione'], ['anxiety', 'q12', 'un’ansietà']];
  for (const [field, step, label] of need) if (!ch[field]) issue(step, `Scegli ${label}.`);

  if (!ch.q13.mode || !ch.q13.trait) issue('q13', 'Scegli il vantaggio o svantaggio legato al mentore.');
  if (ch.q13.mode === 'dis') {
    if (!ch.q13.skill) issue('q13', 'Scegli l’abilità appresa dal confidente.');
    else skill('q13', 'q13.skill', ch.q13.skill);
  }

  if (!ch.q16Item) issue('q16', 'Scegli l’oggetto ricevuto (rarità 7 o inferiore).');

  if (!ch.q17Skill) issue('q17', 'Scegli un’abilità a 0.');
  else if (skills[ch.q17Skill] > 0) issue('q17', `${ch.q17Skill} non è più a 0: scegline un’altra.`);
  else skill('q17', 'q17.skill', ch.q17Skill);

  const h = ch.heritage;
  if (!heritage) issue('q18', 'Tira i dadi e scegli un antenato.');
  else if (heritage.kind === 'heirloom' || heritage.kind === 'lost') {
    if (!h.sub) issue('q18', 'Tira il dado per il tipo di cimelio.');
    if (!h.item) issue('q18', 'Indica il cimelio.');
    if (h.qualities.filter(Boolean).length < 2) issue('q18', 'Scegli le due qualità del cimelio.');
  } else if (heritage.kind === 'skill') {
    if (!h.sub) issue('q18', 'Tira il dado per l’abilità.');
    else skill('q18', 'q18.skill', tableLookup(heritage.table, h.sub));
  } else if (heritage.kind === 'technique') {
    if (!h.sub) issue('q18', 'Tira il dado per la categoria di tecnica.');
    else if (!stolenTechniques(tableLookup(heritage.table, h.sub)).some((t) => t.name === h.technique)) issue('q18', 'Scegli la tecnica.');
  } else if (heritage.kind === 'unusual') {
    if (h.mode10 === 'item') { if (!itemsUpTo(6).includes(h.item)) issue('q18', 'Scegli l’oggetto (rarità 6 o inferiore).'); }
    else if (h.mode10 === 'swap') {
      if (h.down && h.up && h.down !== h.up && rings[h.down] > 1 && rings[h.up] < CAP) { rings[h.down] -= 1; rings[h.up] += 1; }
      else issue('q18', 'Scegli un anello da ridurre (almeno 2) e uno da aumentare (meno di 3).');
    } else issue('q18', 'Scegli tra scambio di anelli e oggetto.');
  }

  if (!ch.name.trim()) issue('q19', 'Dai un nome al personaggio.');

  // Tecniche
  const techniques = [];
  const addTech = (name, category, source) => {
    if (!name || techniques.some((t) => t.name === name)) return;
    const found = TECHNIQUES.find((t) => t.name === name || t.name.startsWith(`${name} (`));
    techniques.push({ name, category: category || found?.category || '', rank: found?.rank, page: found?.page, source });
  };
  if (school) {
    school.tech.forEach((g, gi) => (g.pick === g.from.length ? g.from : (ch.tech[gi] || [])).forEach((n) => addTech(n, g.category, 'Scuola')));
    if (school.tattoo && ch.tattooKiho) addTech(ch.tattooKiho, 'Kihō', 'Tatuaggio');
  }
  if (heritage?.kind === 'technique' && h.technique) addTech(h.technique, null, 'Antenato');

  // Vantaggi e svantaggi
  const traits = [];
  const addTrait = (name) => {
    const t = getTrait(name);
    if (!t) return;
    if (traits.some((x) => x.name === name)) { issue('q13', `"${name}" è stato scelto due volte.`); return; }
    traits.push({ ...t, note: ch.notes[name] || '' });
  };
  [ch.distinction, ch.passion, ch.adversity, ch.anxiety, ch.q13.trait].forEach(addTrait);
  if (heritage?.kind === 'blessed' && !traits.some((t) => t.name === 'Lignaggio benedetto')) traits.push({ ...getTrait('Lignaggio benedetto'), note: '' });

  // Equipaggiamento
  const equipment = [];
  if (school) school.outfit.forEach((e, i) => equipment.push(...(typeof e === 'string' ? [e] : outfitEntry(ch, e, i).items)));
  if (ch.q16Item) equipment.push(ch.q16Item);
  if (heritage?.kind === 'heirloom' && h.item) equipment.push(`${h.item} (cimelio: ${h.qualities.filter(Boolean).join(', ')})`);
  if (heritage?.kind === 'unusual' && h.mode10 === 'item' && h.item) equipment.push(h.item);

  const clamp = (n) => Math.max(0, Math.min(100, n));
  const honor = clamp((school?.honor ?? 0) + (ch.q8.mode === 'orthodox' ? 10 : 0) + (heritage?.honor ?? 0));
  const glory = clamp((family?.glory ?? 0) + (ch.q7.mode === 'loyal' ? 5 : 0) + (heritage?.glory ?? 0));
  const status = clamp((clan?.status ?? 0) + (heritage?.status ?? 0));

  return {
    rings, skills, pending, issues, techniques, traits, equipment, honor, glory, status,
    koku: family?.koku ?? 0,
    derived: {
      Tenacia: (rings.Terra + rings.Fuoco) * 2,
      Compostezza: (rings.Terra + rings.Acqua) * 2,
      Concentrazione: rings.Aria + rings.Fuoco,
      Vigilanza: Math.ceil((rings.Aria + rings.Acqua) / 2),
      'Punti Vuoto': Math.ceil(rings.Vuoto / 2),
    },
  };
}

/** Risolve una voce di dotazione con alternative. ch.out[i] = { opt, picks: [] } */
export function outfitEntry(ch, entry, i) {
  const state = ch.out[i] || {};
  let parts;
  if (entry.choose) {
    if (state.opt === undefined) return { items: [], complete: false };
    parts = [entry.choose[state.opt]].flat();
  } else parts = [entry];
  const items = [];
  let complete = true;
  for (const p of parts) {
    if (typeof p === 'string') { items.push(p); continue; }
    const picks = (state.picks || []).slice(0, p.n).filter(Boolean);
    items.push(...picks);
    if (picks.length < p.n) complete = false;
  }
  return { items, complete };
}
