// Prova di fumo dell'interfaccia: apre davvero le schermate, con un DOM finto minimo.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const handlers = {};
const app = { innerHTML: '', dataset: {}, addEventListener: (type, fn) => { handlers[type] = fn; }, querySelector: () => null };
const bar = { innerHTML: '', addEventListener() {}, querySelector: () => null };
const memory = new Map();

// cronologia finta: back/forward richiamano l'ascoltatore di popstate
const stack = [null];
let index = 0;
let popstate = () => {};
const history = {
  get state() { return stack[index]; },
  replaceState(s) { stack[index] = s; },
  pushState(s) { stack.splice(index + 1, stack.length, s); index += 1; },
  back() { if (index > 0) popstate({ state: stack[--index] }); },
  forward() { if (index < stack.length - 1) popstate({ state: stack[++index] }); },
};
const stubs = {
  document: { getElementById: (id) => (id === 'app' ? app : id === 'bar' ? bar : null), querySelector: () => null },
  window: { scrollY: 0, scrollTo() {}, addEventListener() {} },
  location: { hash: '' },
  history,
  localStorage: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v), removeItem: (k) => memory.delete(k) },
  navigator: { userAgent: 'node', maxTouchPoints: 0 },
  matchMedia: () => ({ matches: false }),
};
for (const [name, value] of Object.entries(stubs)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
globalThis.window.addEventListener = (type, fn) => { if (type === 'popstate') popstate = fn; };
globalThis.addEventListener = () => {};

await import('../app/js/ui.js');

const click = (act, val) => handlers.click({ target: { closest: () => ({ dataset: { act, val }, disabled: false }) } });

test('elenco, personaggio casuale, scheda e dadi si aprono', () => {
  assert.match(app.innerHTML, /L5R Character Manager/);
  assert.match(app.innerHTML, /giovannidaddabbo\.com/);
  click('new-random');
  assert.equal(app.dataset.view, 'sheet');
  for (const text of ['Abilità', 'Salva PDF', 'Storia e personalità']) assert.match(app.innerHTML, new RegExp(text));
  const [{ id }] = JSON.parse(memory.get('l5r.characters'));
  assert.match(app.innerHTML, /class="row-detail" data-act="detail"/);
  click('dice-open', id);
  assert.equal(app.dataset.view, 'dice');
  assert.match(app.innerHTML, /class="approaches"/);
  click('dice:skill', 'Allenamento');
  assert.match(app.innerHTML, /Contrasto/);
  assert.match(app.innerHTML, /data-act="dice:roll"/);
  click('dice:roll');
  assert.doesNotMatch(app.innerHTML, /data-act="dice:roll"/, 'il tasto si nasconde mentre si scelgono i dadi');
  assert.match(app.innerHTML, /class="die3d/);
  click('back');
  assert.equal(app.dataset.view, 'sheet');
  click('forward');
  assert.equal(app.dataset.view, 'dice');
  click('back');
  click('edit');
  assert.equal(app.dataset.view, 'wizard');
  click('home');
  assert.equal(app.dataset.view, 'home');
  click('powers-open', id);
  assert.equal(app.dataset.view, 'powers');
  assert.match(app.innerHTML, /Salva PDF \([1-9]/);
  click('powers:none');
  assert.match(app.innerHTML, /Salva PDF \(0\)/);
  click('back');
  assert.equal(app.dataset.view, 'home');
});

test('promemoria: ci sono per tutte le tecniche e tutti i tratti', async () => {
  const { summaryOf } = await import('../app/js/summaries.js');
  const { TECHNIQUES, TRAITS } = await import('../app/js/data-lists.js');
  assert.deepEqual([...TECHNIQUES, ...TRAITS].filter((p) => !summaryOf(p)).map((p) => p.name), []);
});

test('schede dei poteri: senza testi importati usano i promemoria', async () => {
  const { withText } = await import('../app/js/summaries.js');
  const { catalog } = await import('../app/js/texts.js');
  assert.deepEqual(catalog().map(withText).filter((p) => !p.paras?.length).map((p) => p.name), []);
});

test('barra: titolo, indietro e avanti seguono la cronologia', () => {
  click('new-guided');
  assert.match(bar.innerHTML, /Passo 1\/20/);
  click('next');
  assert.match(bar.innerHTML, /Passo 2\/20/);
  assert.match(bar.innerHTML, /data-act="forward"[^>]*disabled/);
  click('back');
  assert.match(bar.innerHTML, /Passo 1\/20/);
  assert.doesNotMatch(bar.innerHTML, /data-act="forward"[^>]*disabled/);
  click('forward');
  assert.match(bar.innerHTML, /Passo 2\/20/);
});
