// Dadi tridimensionali in CSS: cubo (dado Anello) e dodecaedro (dado Abilità).
import { FACES } from './dice.js';

const PHI = (1 + Math.sqrt(5)) / 2;
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const num = (x) => Number(x.toFixed(5));

/** Base (destra, giù, normale) di una faccia, con "giù" il più possibile verso `hint`. */
function basis(n, hint) {
  const d = unit(hint.map((x, i) => x - n[i] * dot(hint, n)));
  return { r: cross(d, n), d, n };
}

const cube = [[0, 0, 1], [1, 0, 0], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [0, 0, -1]]
  .map((n) => basis(n, Math.abs(n[1]) ? [0, 0, -n[1]] : [0, 1, 0]));

const normals = [];
for (const a of [1, -1]) {
  for (const b of [PHI, -PHI]) normals.push(unit([0, a, b]), unit([a, b, 0]), unit([b, 0, a]));
}
// "Giù" punta verso una faccia vicina (uno spigolo), così in alto resta un vertice.
const dodeca = normals.map((n) => basis(n, normals.find((m) => Math.abs(dot(n, m) - 1 / Math.sqrt(5)) < 0.01)));

const SHAPES = { ring: { faces: cube, radius: 27 }, skill: { faces: dodeca, radius: 36 } };

const PATHS = {
  // successo: fiore a quattro petali
  S: '<path d="M10 1C13 5 13 7 10 10C7 7 7 5 10 1ZM19 10C15 13 13 13 10 10C13 7 15 7 19 10ZM10 19C7 15 7 13 10 10C13 13 13 15 10 19ZM1 10C5 7 7 7 10 10C7 13 5 13 1 10Z"/>',
  // successo esplosivo: stella a otto punte
  E: '<path fill-rule="evenodd" d="M10 0L12 6L17 3L14 8L20 10L14 12L17 17L12 14L10 20L8 14L3 17L6 12L0 10L6 8L3 3L8 6ZM10 7.5a2.5 2.5 0 1 0 .01 0Z"/>',
  // opportunità: spirale di cerchi
  O: '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M10 10a2 2 0 0 1 4 0a5 5 0 0 1-10 0a8 8 0 0 1 16 0"/>',
  // turbamento: saetta
  T: '<path d="M12 0L3 11H9L7 20L17 8H11Z"/>',
};

export const symbolSvg = (s, size = 20) => `<svg class="sym sym-${s}" viewBox="0 0 20 20" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${PATHS[s]}</svg>`;

const NAMES = { S: 'successo', E: 'successo esplosivo', O: 'opportunità', T: 'turbamento' };
export const faceName = (type, face) => [...FACES[type][face]].map((s) => NAMES[s]).join(' e ') || 'faccia vuota';

const TILT = 'rotateX(-16deg) rotateY(18deg)';
const front = ({ r, d, n }) => `matrix3d(${[r[0], d[0], n[0], 0, r[1], d[1], n[1], 0, r[2], d[2], n[2], 0, 0, 0, 0, 1].map(num)})`;
export const restTransform = (die) => `${TILT} ${front(SHAPES[die.type].faces[die.face])}`;

export function dieHtml(die) {
  const { faces, radius } = SHAPES[die.type];
  const shown = faces[die.face];
  const html = faces.map(({ r, d, n }, i) => {
    const at = n.map((x) => x * radius);
    const m = [r[0], r[1], r[2], 0, d[0], d[1], d[2], 0, n[0], n[1], n[2], 0, at[0], at[1], at[2], 1].map(num);
    // luce dall'alto, calcolata sulla posizione finale
    const seen = [dot(shown.r, n), dot(shown.d, n), dot(shown.n, n)];
    const light = num(0.72 + 0.4 * Math.max(0, dot(seen, unit([-0.3, -0.6, 0.75]))));
    return `<span class="face" style="transform:translate(-50%,-50%) matrix3d(${m});filter:brightness(${light})">${[...FACES[die.type][i]].map((s) => symbolSvg(s, FACES[die.type][i].length > 1 ? 16 : 24)).join('')}</span>`;
  }).join('');
  return `<span class="die3d ${die.type}" data-die="${die.id}" style="transform:${restTransform(die)}">${html}</span>`;
}

export function throwDie(el, die) {
  if (!el?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const axis = unit([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]).map(num);
  const rest = restTransform(die);
  const options = { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.15,.75,.3,1)' };
  el.animate([{ transform: `rotate3d(${axis},${900 + Math.random() * 500}deg) ${rest}` }, { transform: `rotate3d(${axis},0deg) ${rest}` }], options);
  el.parentElement.animate([
    { translate: `${Math.random() * 60 - 30}px -70px` }, { translate: '0 0', offset: 0.55 },
    { translate: '0 -14px', offset: 0.75 }, { translate: '0 0' },
  ], { duration: options.duration });
}
