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

/** Pentagono con gli angoli arrotondati, come maschera per le facce del dodecaedro. */
const PENTAGON = [[50, 0], [97.6, 34.5], [79.4, 90.5], [20.6, 90.5], [2.4, 34.5]];
const ROUNDED = `polygon(${PENTAGON.flatMap((v, i) => {
  const toward = (other) => v.map((x, k) => x + (other[k] - x) * 0.22);
  const [from, to] = [toward(PENTAGON[(i + 4) % 5]), toward(PENTAGON[(i + 1) % 5])];
  return [0, 0.25, 0.5, 0.75, 1].map((t) => v.map((x, k) => `${num((1 - t) ** 2 * from[k] + 2 * (1 - t) * t * x + t * t * to[k])}%`).join(' '));
})})`;

const place = ({ r, d, n }, distance, scale = 1) => {
  const at = n.map((x) => x * distance);
  const m = [...r.map((x) => x * scale), 0, ...d.map((x) => x * scale), 0, ...n, 0, ...at, 1].map(num);
  return `translate(-50%,-50%) matrix3d(${m})`;
};

export function dieHtml(die) {
  const { faces, radius } = SHAPES[die.type];
  const shown = faces[die.face];
  // nucleo appena più piccolo: chiude le fessure lasciate dagli angoli arrotondati
  const core = faces.map((f) => `<span class="core" style="transform:${place(f, radius * 0.9, 0.9)}"></span>`).join('');
  const clip = die.type === 'skill' ? `clip-path:${ROUNDED};` : '';
  const html = faces.map((f, i) => {
    const { n } = f;
    // luce dall'alto, calcolata sulla posizione finale
    const seen = [dot(shown.r, n), dot(shown.d, n), dot(shown.n, n)];
    const light = num(0.72 + 0.4 * Math.max(0, dot(seen, unit([-0.3, -0.6, 0.75]))));
    return `<span class="face" style="${clip}transform:${place(f, radius)};filter:brightness(${light})">${[...FACES[die.type][i]].map((s) => symbolSvg(s, FACES[die.type][i].length > 1 ? 16 : 24)).join('')}</span>`;
  }).join('');
  return `<span class="die3d ${die.type}" data-die="${die.id}" style="transform:${restTransform(die)}">${core}${html}</span>`;
}

const SIZE = 88;
let stopCurrent = null;

/**
 * Fa rotolare i dadi su tutto lo schermo, poi li porta al loro posto nel vassoio.
 * I dadi del vassoio restano nascosti finché l'animazione non finisce (un tocco la salta).
 */
export function rollAcross(dice, root) {
  stopCurrent?.();
  const tray = root.querySelector('.tray');
  if (!tray || !dice.length || !document.body?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const slot = (die) => root.querySelector(`[data-die="${die.id}"]`);
  const hide = (hidden) => dice.forEach((d) => { const el = slot(d); if (el) el.style.visibility = hidden ? 'hidden' : ''; });
  hide(true);

  const overlay = document.createElement('div');
  overlay.className = 'throw-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.append(overlay);
  let timer;
  const stop = () => {
    clearTimeout(timer);
    overlay.remove();
    hide(false);
    if (stopCurrent === stop) stopCurrent = null;
  };
  stopCurrent = stop;
  overlay.addEventListener('click', stop);

  // lasciamo che la pagina si assesti e portiamo il vassoio in vista
  timer = setTimeout(() => {
    tray.scrollIntoView({ block: 'center' });
    const W = overlay.clientWidth;
    const H = overlay.clientHeight;
    const rows = (cell) => Math.ceil(dice.length / Math.max(1, Math.floor(W / cell)));
    let cell = 110;
    while (cell > 60 && rows(cell) * cell > H * 0.8) cell -= 5;
    const cols = Math.max(1, Math.min(dice.length, Math.floor(W / cell)));
    const lines = Math.ceil(dice.length / cols);
    const rand = (min, max) => min + Math.random() * Math.max(0, max - min);
    const at = (x, y, scale = 1) => `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px) scale(${scale})`;
    const DURATION = 1700;

    const thrown = dice.map((die, i) => {
      const inRow = Math.min(cols, dice.length - Math.floor(i / cols) * cols);
      const end = {
        x: W / 2 + ((i % cols) - (inRow - 1) / 2) * cell + rand(-10, 10),
        y: H * 0.45 + (Math.floor(i / cols) - (lines - 1) / 2) * cell + rand(-10, 10),
      };
      const fly = document.createElement('div');
      fly.className = 'flying';
      fly.innerHTML = dieHtml(die);
      overlay.append(fly);
      const fromLeft = Math.random() < 0.5;
      const path = [
        { transform: at(fromLeft ? -SIZE : W + SIZE, rand(H * 0.5, H), 1.5), offset: 0 },
        { transform: at(fromLeft ? W - 40 : 40, rand(H * 0.15, H * 0.6), 1.05), offset: 0.3 }, // urta la parete
        { transform: at(rand(40, W - 40), rand(H * 0.6, H - 50), 1.35), offset: 0.52 },
        { transform: at(rand(40, W - 40), rand(60, H * 0.35), 1), offset: 0.72 },
        { transform: at(end.x, end.y, 1.2), offset: 0.88 },
        { transform: at(end.x, end.y, 1), offset: 1 },
      ];
      fly.animate(path, { duration: DURATION, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'forwards' });
      const axis = unit([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]).map(num);
      const rest = restTransform(die);
      fly.firstElementChild.animate(
        [{ transform: `rotate3d(${axis},${1800 + Math.random() * 900}deg) ${rest}` }, { transform: `rotate3d(${axis},0deg) ${rest}` }],
        { duration: DURATION, easing: 'cubic-bezier(.2,.65,.3,1)', fill: 'forwards' },
      );
      return { die, fly, end };
    });

    // pausa per leggere il risultato, poi i dadi vanno nel vassoio
    timer = setTimeout(() => {
      overlay.classList.add('settling');
      for (const { die, fly, end } of thrown) {
        const box = slot(die)?.getBoundingClientRect();
        if (box) {
          fly.animate([{ transform: at(end.x, end.y) }, { transform: at(box.left + box.width / 2, box.top + box.height / 2) }],
            { duration: 420, easing: 'ease-in-out', fill: 'forwards' });
        }
      }
      timer = setTimeout(stop, 440);
    }, DURATION + 800);
  }, 30);
}
