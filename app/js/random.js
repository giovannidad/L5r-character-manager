// Generazione casuale: riempie solo le scelte mancanti, sempre nel rispetto delle regole.
import { RINGS, SKILLS, CLANS, FAMILIES, SCHOOLS, Q4, Q8_SKILLS, tableLookup } from './data.js';
import { TRAITS } from './data-lists.js';
import { ITEM_QUALITIES, WEAPONS, ARMOR, EFFECTS } from './gear.js';
import { compute, getSchool, getFamily, getHeritage, stolenTechniques, tattooOptions, itemsUpTo, weaponsUpTo, CAP } from './engine.js';
import { NAMES, PROMPTS } from './flavor.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const d10 = (rng) => 1 + Math.floor(rng() * 10);
const sample = (rng, a, n) => {
  const pool = [...a];
  const out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return out;
};

// Coppie che non ha senso assegnare insieme.
const CLASH = [
  ['Udito impeccabile', 'Sordità'], ['Vista impeccabile', 'Cecità'], ['Vista impeccabile', 'Guercio'],
  ['Grande statura', 'Piccola statura'], ['Fidanzamento felice', 'Fidanzamento infelice'],
  ['Olfatto impeccabile', 'Sfigurato'], ['Ambidestria', 'Monco'], ['Ambidestria', 'Braccio danneggiato'],
  ['Flessibilità', 'Spina dorsale fratturata'], ['Flessibilità', 'Goffaggine'], ['Famoso per l’onestà', 'Segreto oscuro'],
  ['Famoso per la ricchezza', 'Sussurri di povertà'], ['Famoso per il successo', 'Sussurri di fallimento'],
  ...['Benten', 'Bishamon', 'Daikoku', 'Ebisu', 'Fukurokujin', 'Kisshōten'].map((k) => [`Benedizione di ${k}`, `Maledizione di ${k}`]),
  ['Benedizione di Jurojin', 'Maledizione di Jurōjin'],
  ['Cecità', 'Guercio'], ['Onestà scomoda', 'Segreto oscuro'],
];
const clashes = (a, b) => CLASH.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

const taken = (ch) => [ch.distinction, ch.passion, ch.adversity, ch.anxiety, ch.q13.trait].filter(Boolean);
/** La contaminazione delle Terre dell'Ombra si assegna solo a mano (va concordata col GM). */
function randomTrait(rng, ch, kinds) {
  const have = taken(ch);
  return pick(rng, TRAITS.filter((t) => kinds.includes(t.kind)
    && !t.name.startsWith('Contaminazione')
    && !have.includes(t.name) && !have.some((h) => clashes(h, t.name)))).name;
}

export function traitNote(rng, name) {
  if (name.includes('[un gruppo]')) return pick(rng, ['i mercanti Yasuki', 'una confraternita di monaci', 'i magistrati locali', 'la corte della Gru', 'gli ashigaru del suo villaggio']);
  if (name.includes('[nome]')) return `${pick(rng, [...NAMES.f, ...NAMES.m])} del Clan ${pick(rng, Object.keys(CLANS))}`;
  return '';
}

const zeroSkills = (ch) => {
  const { skills } = compute(ch);
  return SKILLS.filter((s) => skills[s] === 0);
};
const notCapped = (ch) => {
  const { skills } = compute(ch);
  return SKILLS.filter((s) => skills[s] < CAP);
};

function pickSchool(rng, opts, clan) {
  let pool = SCHOOLS.filter((s) => (s.clan === clan || (s.clan === null && opts.ronin))
    && (!opts.role || s.roles.includes(opts.role))
    && !(s.femaleOnly && opts.gender === 'm'));
  const clanPool = pool.filter((s) => s.clan);
  // Il rōnin resta un'eccezione anche quando è ammesso.
  if (clanPool.length && rng() > 0.1) pool = clanPool;
  return pool.length ? pick(rng, pool) : null;
}

export const FILLERS = {
  clan(ch, rng, opts) {
    if (ch.clan) return;
    const clans = Object.keys(CLANS).filter((c) => !opts.role || SCHOOLS.some((s) => s.clan === c && s.roles.includes(opts.role) && !(s.femaleOnly && opts.gender === 'm')));
    ch.clan = pick(rng, clans.length ? clans : Object.keys(CLANS));
  },
  gender(ch, rng, opts) {
    if (!ch.gender) ch.gender = opts.gender || (getSchool(ch)?.femaleOnly ? 'f' : pick(rng, ['f', 'm']));
  },
  school(ch, rng, opts) {
    if (!ch.school) {
      const s = pickSchool(rng, { ...opts, gender: ch.gender || opts.gender }, ch.clan);
      ch.school = (s || pick(rng, SCHOOLS.filter((x) => x.clan === ch.clan && !x.femaleOnly))).name;
    }
    const school = getSchool(ch);
    if (school.femaleOnly && !ch.gender) ch.gender = 'f';
    if (school.rings === 'any2' && ch.schoolRings.filter(Boolean).length < 2) ch.schoolRings = sample(rng, RINGS, 2);
    if (ch.schoolSkills.length < school.n) {
      const rest = school.skills.filter((s) => !ch.schoolSkills.includes(s));
      ch.schoolSkills = [...ch.schoolSkills, ...sample(rng, rest, school.n - ch.schoolSkills.length)];
    }
    school.tech.forEach((g, gi) => {
      if (g.pick === g.from.length) return;
      const have = ch.tech[gi] || [];
      if (have.length < g.pick) ch.tech[gi] = [...have, ...sample(rng, g.from.filter((x) => !have.includes(x)), g.pick - have.length)];
    });
    school.outfit.forEach((e, i) => {
      if (typeof e === 'string') return;
      const st = ch.out[i] || { picks: [] };
      if (e.choose && st.opt === undefined) st.opt = Math.floor(rng() * e.choose.length);
      const parts = e.choose ? [e.choose[st.opt]].flat() : [e];
      for (const p of parts) {
        if (typeof p === 'string') continue;
        const list = p.anyWeapon ? weaponsUpTo(p.anyWeapon) : itemsUpTo(p.anyItem);
        st.picks = st.picks || [];
        for (let k = 0; k < p.n; k++) if (!st.picks[k]) st.picks[k] = pick(rng, list);
      }
      ch.out[i] = st;
    });
    if (school.tattoo) {
      if (!ch.tattooKiho) ch.tattooKiho = pick(rng, tattooOptions().filter((k) => !(ch.tech[0] || []).includes(k)));
      if (!ch.tattooDesign) ch.tattooDesign = pick(rng, ['Montagna', 'Fiume', 'Nuvola', 'Vulcano', 'Pipistrello', 'Tigre', 'Loto', 'Rampicante', 'Meteora']);
    }
    if (school.bonusSkill && !ch.bonusSkill) ch.bonusSkill = pick(rng, school.bonusSkill);
  },
  family(ch, rng) {
    if (!getFamily(ch)) {
      const list = FAMILIES[ch.clan];
      // Di norma si studia nel dōjō della propria famiglia.
      const home = list.find((f) => ch.school.includes(f.name.replace('Ordine ', '')));
      ch.family = (home && rng() < 0.7 ? home : pick(rng, list)).name;
    }
    const f = getFamily(ch);
    if (!f.rings.includes(ch.familyRing)) {
      const { rings } = compute({ ...ch, familyRing: '' });
      const free = f.rings.filter((r) => rings[r] < CAP);
      ch.familyRing = pick(rng, free.length ? free : f.rings);
    }
  },
  q4(ch, rng) {
    if (ch.q4) return;
    const { rings } = compute(ch);
    ch.q4 = pick(rng, Q4.filter((o) => rings[o.ring] < CAP)).ring;
  },
  q5(ch, rng) {
    const role = pick(rng, getSchool(ch)?.roles || ['Bushi']);
    ch.texts.lord ||= pick(rng, PROMPTS.lord);
    ch.texts.giri ||= pick(rng, PROMPTS.giri[role]);
  },
  q6(ch, rng) { ch.texts.ninjo ||= pick(rng, PROMPTS.ninjo); },
  q7(ch, rng) {
    if (!ch.q7.mode) ch.q7.mode = rng() < 0.65 ? 'loyal' : 'rebel';
    if (ch.q7.mode === 'rebel' && !ch.q7.skill) ch.q7.skill = pick(rng, zeroSkills(ch));
  },
  q8(ch, rng) {
    if (!ch.q8.mode) ch.q8.mode = rng() < 0.65 ? 'orthodox' : 'divergent';
    if (ch.q8.mode === 'divergent' && !ch.q8.skill) {
      const free = notCapped(ch);
      ch.q8.skill = pick(rng, Q8_SKILLS.filter((s) => free.includes(s)));
    }
  },
  q9(ch, rng) { ch.distinction ||= randomTrait(rng, ch, ['distinzione']); ch.notes[ch.distinction] ||= traitNote(rng, ch.distinction); },
  q10(ch, rng) { ch.adversity ||= randomTrait(rng, ch, ['avversita']); ch.notes[ch.adversity] ||= traitNote(rng, ch.adversity); },
  q11(ch, rng) { ch.passion ||= randomTrait(rng, ch, ['passione']); },
  q12(ch, rng) { ch.anxiety ||= randomTrait(rng, ch, ['ansieta']); },
  q13(ch, rng) {
    ch.texts.mentor ||= pick(rng, PROMPTS.mentor);
    if (!ch.q13.mode) ch.q13.mode = pick(rng, ['adv', 'dis']);
    if (!ch.q13.trait) ch.q13.trait = randomTrait(rng, ch, ch.q13.mode === 'adv' ? ['distinzione', 'passione'] : ['avversita', 'ansieta']);
    ch.notes[ch.q13.trait] ||= traitNote(rng, ch.q13.trait);
    if (ch.q13.mode === 'dis' && !ch.q13.skill) ch.q13.skill = pick(rng, notCapped(ch));
  },
  q14(ch, rng) { ch.texts.q14 ||= pick(rng, PROMPTS.q14); },
  q15(ch, rng) { ch.texts.q15 ||= pick(rng, PROMPTS.q15); },
  q16(ch, rng) {
    ch.texts.q16 ||= pick(rng, PROMPTS.q16);
    ch.q16Item ||= pick(rng, itemsUpTo(7));
  },
  q17(ch, rng) {
    ch.texts.q17 ||= pick(rng, PROMPTS.q17);
    if (!ch.q17Skill) ch.q17Skill = pick(rng, zeroSkills(ch));
  },
  q18(ch, rng) {
    const h = ch.heritage;
    if (!h.rolls.length) h.rolls = [d10(rng), d10(rng)];
    if (h.pick === null) h.pick = Math.floor(rng() * h.rolls.length);
    const her = getHeritage(ch);
    if (her.table || her.kind === 'heirloom' || her.kind === 'lost') h.sub ||= d10(rng);
    if (her.kind === 'heirloom' || her.kind === 'lost') {
      if (!h.item) {
        if (h.sub <= 3) h.item = pick(rng, WEAPONS).name;
        else if (h.sub <= 6) h.item = pick(rng, ARMOR).name;
        else if (h.sub <= 8) h.item = pick(rng, EFFECTS).name;
        else if (h.sub === 9) h.item = pick(rng, ['Cavallo da guerra', 'Pony del Rokugan', 'Falco addestrato', 'Cane da caccia']);
        else h.item = pick(rng, ['Barca fluviale', 'Piccola tenuta di campagna']);
      }
      if (h.qualities.filter(Boolean).length < 2) h.qualities = sample(rng, ['Affilato', 'Cerimoniale', 'Discreto', 'Durevole', 'Risplendente', 'Sacro', 'Militare', 'Occultabile'].filter((q) => ITEM_QUALITIES.includes(q)), 2);
    } else if (her.kind === 'technique') {
      const list = stolenTechniques(tableLookup(her.table, h.sub));
      // Kata/shūji ecc. hanno sempre almeno una tecnica di grado 1.
      if (!list.some((t) => t.name === h.technique)) h.technique = pick(rng, list).name;
    } else if (her.kind === 'unusual') {
      if (!h.mode10) h.mode10 = pick(rng, ['swap', 'item']);
      if (h.mode10 === 'swap' && (!h.down || !h.up)) {
        const { rings } = compute({ ...ch, heritage: { ...h, mode10: '' } });
        const downs = RINGS.filter((r) => rings[r] > 1);
        h.down = pick(rng, downs);
        h.up = pick(rng, RINGS.filter((r) => r !== h.down && rings[r] < CAP));
      }
      if (h.mode10 === 'item' && !h.item) h.item = pick(rng, itemsUpTo(6));
    }
  },
  q19(ch, rng) {
    ch.name ||= pick(rng, NAMES[ch.gender || 'f']);
    ch.familyName ||= ch.family === 'Ordine Togashi' ? 'Togashi' : ch.family;
    ch.texts.ancestor ||= `In onore di ${pick(rng, [...NAMES.f, ...NAMES.m])} ${ch.familyName}`;
  },
  q20(ch, rng) { ch.texts.q20 ||= pick(rng, PROMPTS.q20); },
};

const ORDER = ['clan', 'gender', 'school', 'gender', 'family', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'q13', 'q14', 'q15', 'q16', 'q17', 'q18', 'q19', 'q20'];

/** Assegna una sostituzione casuale a ogni incremento che sfora il limite. */
export function resolveRedirects(ch, rng = Math.random) {
  for (let guard = 0; guard < 40; guard++) {
    const { pending, rings, skills } = compute(ch);
    const open = pending.find((p) => !p.chosen);
    if (!open) return;
    const bag = open.kind === 'ring' ? rings : skills;
    ch.redirect[open.key] = pick(rng, Object.keys(bag).filter((k) => bag[k] < CAP && k !== open.blocked));
  }
}

/** Azzera le scelte "a zero" diventate non più valide dopo modifiche precedenti. */
function dropStale(ch) {
  for (const { step, msg } of compute(ch).issues) {
    if (!msg.includes('non è più a 0')) continue;
    if (step === 'q7') ch.q7.skill = '';
    if (step === 'q17') ch.q17Skill = '';
  }
}

export function fillMissing(ch, opts = {}, rng = Math.random) {
  if (!ch.gender && opts.gender) ch.gender = opts.gender;
  for (const step of ORDER) {
    if (step === 'gender' && !ch.school) continue;
    FILLERS[step](ch, rng, opts);
  }
  dropStale(ch);
  FILLERS.q7(ch, rng);
  FILLERS.q17(ch, rng);
  resolveRedirects(ch, rng);
  return ch;
}
