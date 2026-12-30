// Prova di fumo dell'interfaccia: apre davvero le schermate, con un DOM finto minimo.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const handlers = {};
const app = { innerHTML: '', dataset: {}, addEventListener: (type, fn) => { handlers[type] = fn; }, querySelector: () => null };
const memory = new Map();
const stubs = {
  document: { getElementById: (id) => (id === 'app' ? app : null), querySelector: () => null },
  window: { scrollY: 0, scrollTo() {}, addEventListener() {} },
  location: { hash: '' },
  history: { replaceState() {} },
  localStorage: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v), removeItem: (k) => memory.delete(k) },
  navigator: { userAgent: 'node', maxTouchPoints: 0 },
  matchMedia: () => ({ matches: false }),
};
for (const [name, value] of Object.entries(stubs)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
globalThis.window.addEventListener = () => {};
globalThis.addEventListener = () => {};

await import('../app/js/ui.js');

const click = (act, val) => handlers.click({ target: { closest: () => ({ dataset: { act, val }, disabled: false }) } });

test('elenco, personaggio casuale, scheda e dadi si aprono', () => {
  assert.match(app.innerHTML, /Creatore di samurai/);
  assert.match(app.innerHTML, /giovannidaddabbo\.com/);
  click('new-random');
  assert.equal(app.dataset.view, 'sheet');
  for (const text of ['Abilità', 'PDF illustrato', 'PDF da stampa', 'Storia e personalità']) assert.match(app.innerHTML, new RegExp(text));
  const [{ id }] = JSON.parse(memory.get('l5r.characters'));
  click('dice-open', id);
  assert.equal(app.dataset.view, 'dice');
  assert.match(app.innerHTML, /class="approaches"/);
  click('dice:roll');
  assert.match(app.innerHTML, /class="die3d/);
  click('dice-close');
  assert.equal(app.dataset.view, 'sheet');
  click('edit');
  assert.equal(app.dataset.view, 'wizard');
  click('home');
  assert.equal(app.dataset.view, 'home');
  click('powers-open', id);
  assert.equal(app.dataset.view, 'powers');
  assert.match(app.innerHTML, /PDF illustrato \([1-9]/);
  click('powers:none');
  assert.match(app.innerHTML, /PDF illustrato \(0\)/);
  click('powers-close');
  assert.equal(app.dataset.view, 'sheet');
});
