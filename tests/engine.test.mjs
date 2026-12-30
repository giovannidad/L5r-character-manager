import test from 'node:test';
import assert from 'node:assert/strict';
import { RINGS, SKILLS, SCHOOLS, CLANS, FAMILIES } from '../app/js/data.js';
import { TECHNIQUES, TRAITS } from '../app/js/data-lists.js';
import { ALL_ITEMS } from '../app/js/gear.js';
import { compute, newCharacter } from '../app/js/engine.js';
import { fillMissing } from '../app/js/random.js';

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('ogni tecnica citata dalle scuole esiste nel capitolo 4', () => {
  const names = TECHNIQUES.map((t) => t.name.replace(/ \(.*\)$/, ''));
  for (const s of SCHOOLS) for (const g of s.tech) for (const n of g.from) {
    const t = TECHNIQUES.find((x) => x.name.replace(/ \(.*\)$/, '') === n);
    assert.ok(names.includes(n), `${s.name}: ${n}`);
    assert.equal(t.category, g.category, `${s.name}: categoria di ${n}`);
  }
});

test('abilità, anelli e oggetti referenziati sono validi', () => {
  for (const c of Object.values(CLANS)) { assert.ok(RINGS.includes(c.ring)); assert.ok(SKILLS.includes(c.skill)); }
  for (const f of Object.values(FAMILIES).flat()) { f.skills.forEach((s) => assert.ok(SKILLS.includes(s), s)); f.rings.forEach((r) => assert.ok(RINGS.includes(r), r)); }
  for (const s of SCHOOLS) {
    s.skills.forEach((x) => assert.ok(SKILLS.includes(x), `${s.name}: ${x}`));
    (s.bonusSkill || []).forEach((x) => assert.ok(SKILLS.includes(x), x));
  }
  assert.equal(SCHOOLS.length, 31);
  assert.equal(new Set(TRAITS.map((t) => t.name)).size, TRAITS.length);
  assert.ok(ALL_ITEMS.length > 50);
});

test('esempio calcolato a mano: Difensore Hida', () => {
  const ch = newCharacter('t');
  Object.assign(ch, {
    clan: 'Granchio', family: 'Hida', familyRing: 'Terra', school: 'Scuola del Difensore Hida',
    schoolSkills: ['Arti Marziali [Mischia]', 'Allenamento', 'Meditazione', 'Sopravvivenza', 'Tattica'],
    q4: 'Acqua', q7: { mode: 'loyal', skill: '' }, q8: { mode: 'orthodox', skill: '' },
  });
  // Clan +1 Terra, famiglia +1 Terra, scuola +1 Terra: la terza scelta sfora e va reindirizzata.
  ch.redirect['school.ring1'] = 'Vuoto';
  const r = compute(ch);
  assert.deepEqual(r.rings, { Aria: 1, Terra: 3, Fuoco: 1, Acqua: 3, Vuoto: 2 });
  assert.equal(r.skills.Allenamento, 2);
  assert.equal(r.skills.Tattica, 2);
  assert.equal(r.skills.Comando, 1);
  assert.equal(r.honor, 50);
  assert.equal(r.glory, 49);
  assert.equal(r.status, 30);
  assert.equal(r.koku, 4);
  assert.deepEqual(r.derived, { Tenacia: 8, Compostezza: 12, Concentrazione: 2, Vigilanza: 2, 'Punti Vuoto': 1 });
});

function assertLegal(ch, label) {
  const r = compute(ch);
  assert.deepEqual(r.issues, [], `${label}: ${JSON.stringify(r.issues)}`);
  for (const v of Object.values(r.rings)) assert.ok(v >= 1 && v <= 3, `${label}: anello ${v}`);
  for (const v of Object.values(r.skills)) assert.ok(v >= 0 && v <= 3, `${label}: abilità ${v}`);
  assert.ok(r.traits.length >= 5, `${label}: tratti ${r.traits.length}`);
  return r;
}

test('5000 personaggi casuali sono completi e legali', () => {
  const schools = new Set();
  const heritages = new Set();
  for (let i = 0; i < 5000; i++) {
    const ch = fillMissing(newCharacter(String(i)), { ronin: true }, seeded(i + 1));
    const r = assertLegal(ch, `seed ${i + 1}`);
    // Somma anelli: 5 base + clan + famiglia + 2 scuola + 1 = 10.
    assert.equal(Object.values(r.rings).reduce((a, b) => a + b, 0), 10, `seed ${i + 1}: somma anelli`);
    schools.add(ch.school);
    heritages.add(ch.heritage.rolls[ch.heritage.pick]);
    if (ch.school.includes('Utaku')) assert.equal(ch.gender, 'f');
  }
  assert.equal(schools.size, 31);
  assert.equal(heritages.size, 10);
});

test('i filtri di ruolo, clan e genere sono rispettati', () => {
  const rng = seeded(7);
  for (const role of ['Bushi', 'Cortigiano', 'Shugenja', 'Artigiano', 'Monaco', 'Shinobi']) {
    for (let i = 0; i < 100; i++) {
      const ch = fillMissing(newCharacter('x'), { role, gender: 'm' }, rng);
      assertLegal(ch, role);
      assert.ok(SCHOOLS.find((s) => s.name === ch.school).roles.includes(role), `${role}: ${ch.school}`);
      assert.equal(ch.gender, 'm');
      assert.ok(!ch.school.includes('Utaku'));
    }
  }
  for (let i = 0; i < 100; i++) {
    const ch = newCharacter('x');
    ch.clan = 'Scorpione';
    fillMissing(ch, {}, rng);
    assert.equal(ch.clan, 'Scorpione');
    assert.equal(SCHOOLS.find((s) => s.name === ch.school).clan, 'Scorpione');
  }
});

test('completare un personaggio a metà non tocca le scelte fatte', () => {
  const ch = newCharacter('p');
  Object.assign(ch, { clan: 'Gru', name: 'Hotaru', distinction: 'Veterano' });
  fillMissing(ch, {}, seeded(3));
  assert.equal(ch.clan, 'Gru');
  assert.equal(ch.name, 'Hotaru');
  assert.equal(ch.distinction, 'Veterano');
  assertLegal(ch, 'parziale');
});

test('esporta e importa in JSON senza perdite', async () => {
  const store = await import('../app/js/store.js');
  const ch = fillMissing(newCharacter('100'), {}, seeded(11));
  assert.equal(store.importJson(JSON.stringify([ch])), 1);
  assert.deepEqual(store.get('100'), ch);
  store.importJson(JSON.stringify(ch)); // stesso id: si aggiunge una copia, non sovrascrive
  assert.equal(store.all().length, 2);
  assert.throws(() => store.importJson('{"altro": 1}'));
});

test('la versione offline è allineata ai file (npm run release)', async () => {
  const { readFileSync } = await import('node:fs');
  const { execFileSync } = await import('node:child_process');
  const read = () => ['app/sw.js', 'app/js/version.js'].map((f) => readFileSync(f, 'utf8')).join('');
  const before = read();
  execFileSync('python3', ['tools/release.py']);
  assert.equal(read(), before, 'file modificati dopo l’ultima release');
});

test('descrizioni dei poteri: import e abbinamento alla scheda', async () => {
  const texts = await import('../app/js/texts.js');
  const { getSchool, compute } = await import('../app/js/engine.js');
  const { existsSync, readFileSync } = await import('node:fs');
  if (!existsSync('testi-manuale.json')) return; // si genera con npm run testi
  texts.importTexts(readFileSync('testi-manuale.json', 'utf8'));
  for (let i = 1; i <= 2000; i++) {
    const ch = fillMissing(newCharacter('t'), {}, seeded(i));
    const missing = texts.powers(compute(ch), getSchool(ch)).filter((p) => !p.paras).map((p) => p.name);
    assert.deepEqual(missing, []);
  }
});

test('dadi: facce, mano, limite, ritiri ed esplosioni', async () => {
  const d = await import('../app/js/dice.js');
  const count = (type, s) => d.FACES[type].filter((f) => f.includes(s)).length;
  assert.deepEqual(['S', 'E', 'O', 'T'].map((s) => count('ring', s)), [2, 1, 2, 3]);
  assert.deepEqual(['S', 'E', 'O', 'T'].map((s) => count('skill', s)), [5, 2, 4, 3]);
  assert.deepEqual(d.pool({ ring: 2, skill: 1, voidPoint: true, skilled: 1, unskilled: 1 }), { ring: 4, skill: 2, keep: 5 });
  for (const group of Object.values(d.APPROACHES)) assert.equal(group.length, 5);

  const max = () => 0.999; // ring: ET, skill: E
  const roll = d.start({ ring: 2, skill: 2 }, max);
  assert.equal(d.canConfirm(roll), false);
  for (const die of roll.dice) d.toggle(roll, die.id);
  assert.equal(roll.dice.filter((x) => x.kept).length, 2, 'non oltre il limite');
  d.confirm(roll, () => 0); // due dadi bonus, vuoti
  assert.equal(roll.phase, 'explode');
  assert.equal(roll.dice.length, 6);
  for (const die of d.open(roll)) d.toggle(roll, die.id);
  d.confirm(roll);
  assert.equal(roll.phase, 'done');
  assert.deepEqual(d.totals(roll), { successes: 2, opportunities: 0, strife: 2 });

  const again = d.start({ ring: 1 }, () => 0);
  d.toggle(again, again.dice[0].id);
  d.reroll(again, () => 0.7);
  assert.equal(d.symbols(again.dice[0]), 'S');
  assert.equal(again.dice[0].kept, false);

  const stressed = d.start({ ring: 1, compromised: true }, max);
  d.toggle(stressed, stressed.dice[0].id);
  assert.equal(stressed.dice[0].kept, false);
  assert.equal(d.canConfirm(stressed), true);
});

test('novità: solo le versioni non ancora viste, nulla alla prima installazione', async () => {
  const { unseen } = await import('../app/js/whats-new.js');
  const changes = ['1.10.0', '1.9.0', '1.2.0'].map((version) => ({ version, date: '', items: [] }));
  const versions = (seen, returning) => unseen(seen, returning, changes).map((c) => c.version);
  assert.deepEqual(versions('1.9.0', true), ['1.10.0']);
  assert.deepEqual(versions('1.2.0', true), ['1.10.0', '1.9.0']);
  assert.deepEqual(versions('1.10.0', true), []);
  assert.deepEqual(versions(null, true), ['1.10.0']);
  assert.deepEqual(versions(null, false), []);
});
