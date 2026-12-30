// Schermata del tiro dei dadi.
import * as dice from './dice.js';
import { dieHtml, paintDice, rollAcross, symbolSvg, faceName } from './dice3d.js';
import { SKILL_GROUPS } from './data.js';
import { compute } from './engine.js';
import * as store from './store.js';
import { esc, displayName } from './util.js';

const state = {
  who: '', ring: 'Aria', skill: '', free: { ring: 2, skill: 1, keep: 2 },
  tn: 2, voidPoint: false, skilled: 0, unskilled: 0, compromised: false,
  roll: null, fresh: [], history: [],
};

/** Apre il roller, eventualmente sul personaggio indicato. */
export function openFor(id) {
  state.who = id || '';
  state.roll = null;
}

const groupOf = (skill) => Object.keys(SKILL_GROUPS).find((g) => SKILL_GROUPS[g].includes(skill));
const approach = (ring, skill) => (skill ? dice.APPROACHES[groupOf(skill)]?.[dice.RING_NAMES.indexOf(ring)] : '');

function setup() {
  const ch = state.who && store.get(state.who);
  const a = approach(state.ring, state.skill);
  const choice = [state.skill || 'Solo anello', a ? `${a} (${state.ring})` : state.ring].join(' · ');
  // Nel tiro libero approccio e abilità danno il nome al tiro, i dadi si scelgono a mano.
  if (!ch) return { ch: null, values: { ...state.free }, label: `Tiro libero · ${choice}` };
  const r = compute(ch);
  const ring = r.rings[state.ring];
  const skill = state.skill ? r.skills[state.skill] : 0;
  return { ch, r, values: { ring, skill, keep: ring }, label: choice };
}

const options = (values) => ({ ...values, voidPoint: state.voidPoint, skilled: state.skilled, unskilled: state.unskilled, compromised: state.compromised });

const button = (act, label, cls = '', val = '') => `<button type="button" data-act="dice:${act}" data-val="${esc(val)}" class="${cls}">${label}</button>`;
const stepper = (label, key, value) => `<div class="stepper"><span>${label}</span>${button('less', '−', '', key)}<b>${value}</b>${button('more', '+', '', key)}</div>`;

function dieButton(die, roll) {
  const active = dice.open(roll).includes(die);
  const cls = [die.kept && 'kept', !active && !die.kept && 'off', active && !dice.canKeep(roll, die) && 'locked'].filter(Boolean).join(' ');
  const label = `Dado ${die.type === 'ring' ? 'Anello' : 'Abilità'}: ${faceName(die.type, die.face)}${die.kept ? ', tenuto' : ''}`;
  return `<button type="button" class="die ${cls}" data-act="dice:toggle" data-val="${die.id}" aria-label="${label}" aria-pressed="${die.kept}" ${active ? '' : 'aria-disabled="true"'}>${dieHtml(die)}${die.wave ? '<i>bonus</i>' : ''}</button>`;
}

function result(roll) {
  const t = dice.totals(roll);
  const diff = t.successes - state.tn;
  const item = (s, n, label) => `<div class="tot">${symbolSvg(s, 26)}<b>${n}</b><span>${label}</span></div>`;
  const verdict = roll.phase !== 'done' ? ''
    : diff >= 0 ? `<p class="verdict ok">Successo${diff ? ` con ${diff} in più` : ''}</p>` : `<p class="verdict ko">Fallimento (mancano ${-diff})</p>`;
  return `<div class="totals">${item('S', `${t.successes}/${state.tn}`, 'Successi')}${item('O', t.opportunities, 'Opportunità')}${item('T', t.strife, 'Turbamento')}</div>${verdict}`;
}

const skillChip = (value, name, rank) => button('skill', `${esc(name)}${rank === '' ? '' : ` <b>${rank}</b>`}`, `chip ${value === state.skill ? 'on' : ''}`, value);

/** C'è un tiro in cui si stanno ancora scegliendo i dadi. */
const pending = () => !!state.roll && state.roll.phase !== 'done';

/** Cambiare cosa si tira annulla un tiro lasciato a metà. */
const discard = () => { if (pending()) state.roll = null; };

function table() {
  const { roll } = state;
  if (!roll) return '<div class="tray empty muted">Scegli i dadi e tira.</div>';
  const kept = dice.open(roll).filter((d) => d.kept).length;
  const hint = {
    choose: `Tocca i dadi da tenere: ${kept} di ${roll.keep}.`,
    explode: 'Successo esplosivo! Tocca i dadi bonus che vuoi tenere (non contano nel limite).',
    done: 'Tiro concluso.',
  }[roll.phase];
  return `<div class="tray">${roll.dice.map((d) => dieButton(d, roll)).join('')}</div>
    <p class="hint" role="status">${hint}</p>
    ${result(roll)}
    ${roll.phase === 'done' ? '' : `<div class="actions">
      <button type="button" class="primary" data-act="dice:confirm" ${dice.canConfirm(roll) ? '' : 'disabled'}>Conferma</button>
      ${roll.phase === 'choose' ? `<button type="button" data-act="dice:reroll" ${kept ? '' : 'disabled'}>Ritira i scelti</button>` : ''}
    </div>`}`;
}

export function view() {
  const { ch, r, values, label } = setup();
  const list = store.all();
  const p = dice.pool(options(values));
  const opt = (value, text, current) => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(text)}</option>`;
  return `
  <section class="panel">
    <label class="field">Chi tira
      <select data-bind="dice.who">${opt('', 'Tiro libero', state.who)}${list.map((c) => opt(c.id, displayName(c), state.who)).join('')}</select></label>
    <h3 class="pick">Approccio</h3>
    <div class="approaches" role="group" aria-label="Approccio">${dice.RING_NAMES.map((n) => button('ring', `${ch ? `<b>${r.rings[n]}</b>` : ''}<span>${approach(n, state.skill) || n}</span>${approach(n, state.skill) ? `<small>${n}</small>` : ''}`, `ring ${n.toLowerCase()} ${n === state.ring ? 'on' : ''}`, n)).join('')}</div>
    <h3 class="pick">Abilità</h3>
    <div class="skill-pick" role="group" aria-label="Abilità">
      ${skillChip('', 'Nessuna', '')}
      ${Object.entries(SKILL_GROUPS).map(([g, skills]) => `<p>${g}</p><div>${skills.map((n) => skillChip(n, n, ch ? r.skills[n] : '')).join('')}</div>`).join('')}
    </div>
    ${ch ? '' : `<div class="steppers">${stepper('Dadi Anello', 'ring', state.free.ring)}${stepper('Dadi Abilità', 'skill', state.free.skill)}${stepper('Da tenere', 'keep', state.free.keep)}</div>`}
    <div class="steppers">${stepper('TN', 'tn', state.tn)}</div>
    <details data-options ${state.voidPoint || state.skilled || state.unskilled || state.compromised ? 'open' : ''}><summary>Punto Vuoto, assistenza, condizioni</summary>
      <label class="check"><input type="checkbox" data-bind="dice.voidPoint" ${state.voidPoint ? 'checked' : ''}> Spendi 1 punto Vuoto (+1 dado Anello, +1 da tenere)</label>
      <div class="steppers">${stepper('Aiutanti esperti', 'skilled', state.skilled)}${stepper('Aiutanti inesperti', 'unskilled', state.unskilled)}</div>
      <label class="check"><input type="checkbox" data-bind="dice.compromised" ${state.compromised ? 'checked' : ''}> Compromesso (niente dadi con turbamento)</label>
    </details>
    <p class="meta">${esc(label)} — tiri ${p.ring} ${symbolName('ring')} e ${p.skill} ${symbolName('skill')}, ne tieni fino a ${p.keep}.</p>
  </section>
  <section class="panel">${table()}</section>
  ${pending() ? '' : `<button type="button" class="primary fab" data-act="dice:roll" ${p.ring + p.skill ? '' : 'disabled'}><b>Tira</b><small>${p.ring} + ${p.skill} dadi</small></button>`}
  ${state.history.length ? `<section class="panel"><h3>Ultimi tiri</h3><ul class="list">${state.history.map((h) => `<li><b>${esc(h.label)}</b><span class="meta">${h.successes}/${h.tn} successi · ${h.opportunities} opportunità · ${h.strife} turbamento</span></li>`).join('')}</ul></section>` : ''}
  <p class="legend muted">${[['S', 'successo'], ['E', 'esplosivo'], ['O', 'opportunità'], ['T', 'turbamento']].map(([s, t]) => `<span>${symbolSvg(s, 16)} ${t}</span>`).join('')}</p>`;
}

const symbolName = (type) => (type === 'ring' ? 'Anello (neri)' : 'Abilità (bianchi)');

const LIMITS = { ring: [0, 10], skill: [0, 10], keep: [0, 10], tn: [0, 10], skilled: [0, 4], unskilled: [0, 4] };

function remember() {
  if (state.roll?.phase !== 'done') return;
  state.history = [{ label: state.label, tn: state.tn, ...dice.totals(state.roll) }, ...state.history].slice(0, 8);
}

export function act(name, value) {
  const before = new Set(state.roll?.dice.map((d) => d.id));
  const phase = state.roll?.phase;
  if (name === 'ring') { state.ring = value; discard(); }
  else if (name === 'skill') { state.skill = value; discard(); }
  else if (name === 'less' || name === 'more') {
    const target = ['ring', 'skill', 'keep'].includes(value) ? state.free : state;
    const [min, max] = LIMITS[value];
    if (target === state.free) discard();
    target[value] = Math.min(max, Math.max(min, target[value] + (name === 'more' ? 1 : -1)));
  } else if (name === 'roll') {
    const s = setup();
    state.label = s.ch ? `${displayName(s.ch)} · ${s.label}` : s.label;
    state.roll = dice.start(options(s.values));
    state.voidPoint = false; // il punto Vuoto si spende per un solo tiro
    before.clear();
  } else if (name === 'toggle') dice.toggle(state.roll, Number(value));
  else if (name === 'reroll') dice.reroll(state.roll);
  else if (name === 'confirm') { dice.confirm(state.roll); if (phase !== 'done') remember(); }
  state.fresh = state.roll?.dice.filter((d) => !before.has(d.id) || name === 'roll') || [];
}

export function set(key, value) {
  state[key] = value;
  if (key === 'who') state.roll = null;
}

/** Dopo il ridisegno: lancia l'animazione dei dadi appena tirati. */
export function animate(root) {
  paintDice(root);
  if (state.fresh.length) rollAcross(state.fresh, root);
  state.fresh = [];
}
