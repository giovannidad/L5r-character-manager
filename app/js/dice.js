// Regole del tiro (Tira e Tieni). Facce dalla Tabella 1–1 del manuale.
// S successo, E successo esplosivo, O opportunità, T turbamento
export const FACES = {
  ring: ['', 'OT', 'O', 'ST', 'S', 'ET'],
  skill: ['', '', 'O', 'O', 'O', 'ST', 'ST', 'S', 'S', 'SO', 'ET', 'E'],
};

export const RING_NAMES = ['Aria', 'Terra', 'Fuoco', 'Acqua', 'Vuoto'];

/** Nomi degli approcci per gruppo di abilità, nell'ordine di RING_NAMES. */
export const APPROACHES = {
  Artigiane: ['Affinamento', 'Ripristino', 'Invenzione', 'Adattamento', 'Armonia'],
  Sociali: ['Inganno', 'Ragione', 'Incitazione', 'Fascino', 'Illuminazione'],
  Intellettuali: ['Analisi', 'Ricordo', 'Teoria', 'Esaminazione', 'Presentimento'],
  Marziali: ['Finta', 'Contrasto', 'Sopraffazione', 'Deviazione', 'Sacrificio'],
  Mestierali: ['Raggiro', 'Produzione', 'Innovazione', 'Scambio', 'Sussistenza'],
};

const random = () => (globalThis.crypto ? crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 : Math.random());

/** Mano di dadi e numero di dadi che si possono tenere. */
export function pool({ ring = 0, skill = 0, keep = ring, voidPoint = false, skilled = 0, unskilled = 0 }) {
  const extra = voidPoint ? 1 : 0;
  return {
    ring: ring + extra + unskilled,
    skill: skill + skilled,
    keep: keep + extra + skilled + unskilled,
  };
}

let serial = 0;
export const rollDie = (type, rng = random, extra = {}) => ({
  id: ++serial, type, face: Math.floor(rng() * FACES[type].length), kept: false, ...extra,
});

export const symbols = (die) => FACES[die.type][die.face];

export function start(options, rng = random) {
  const p = pool(options);
  const dice = [
    ...Array.from({ length: p.ring }, () => rollDie('ring', rng)),
    ...Array.from({ length: p.skill }, () => rollDie('skill', rng)),
  ];
  return { phase: dice.length ? 'choose' : 'done', dice, keep: p.keep, compromised: !!options.compromised, wave: 0 };
}

export const canKeep = (roll, die) => !(roll.compromised && symbols(die).includes('T'));

/** Dadi su cui si sta decidendo adesso. */
export const open = (roll) => (roll.phase === 'done' ? [] : roll.dice.filter((d) => (d.wave || 0) === roll.wave));

export function toggle(roll, id) {
  const die = open(roll).find((d) => d.id === id);
  if (!die) return roll;
  if (die.kept) die.kept = false;
  // I dadi nati da un successo esplosivo non contano nel limite.
  else if (canKeep(roll, die) && (roll.wave > 0 || open(roll).filter((d) => d.kept).length < roll.keep)) die.kept = true;
  return roll;
}

/** Ritira i dadi scelti (vantaggi, svantaggi e altri effetti), prima di tenere. */
export function reroll(roll, rng = random) {
  if (roll.phase !== 'choose') return roll;
  roll.dice = roll.dice.map((d) => (d.kept ? rollDie(d.type, rng) : d));
  return roll;
}

/** Serve almeno un dado, se ce n'è uno che si può tenere. */
export const canConfirm = (roll) => roll.phase === 'explode'
  || (roll.phase === 'choose' && (open(roll).some((d) => d.kept) || !open(roll).some((d) => canKeep(roll, d)) || roll.keep === 0));

/** Conferma la scelta: ogni successo esplosivo tenuto fa tirare un dado in più dello stesso tipo. */
export function confirm(roll, rng = random) {
  if (!canConfirm(roll)) return roll;
  const exploding = open(roll).filter((d) => d.kept && symbols(d).includes('E'));
  if (!exploding.length) { roll.phase = 'done'; return roll; }
  roll.wave += 1;
  roll.phase = 'explode';
  roll.dice.push(...exploding.map((d) => rollDie(d.type, rng, { wave: roll.wave })));
  return roll;
}

export function totals(roll) {
  const t = { successes: 0, opportunities: 0, strife: 0 };
  for (const die of roll.dice.filter((d) => d.kept)) {
    for (const s of symbols(die)) {
      if (s === 'S' || s === 'E') t.successes++;
      else if (s === 'O') t.opportunities++;
      else t.strife++;
    }
  }
  return t;
}
