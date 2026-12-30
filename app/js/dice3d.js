// Dadi tridimensionali: cubo (dado Anello) e dodecaedro (dado Abilità).
import { FACES } from './dice.js';
import { PATHS, VIEW, draw, restMatrix, spun, unit } from './dice-gl.js';

const paint = ({ d, rule, stroke }) => (stroke
  ? `<path fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" d="${d}"/>`
  : `<path ${rule ? `fill-rule="${rule}"` : ''} d="${d}"/>`);

export const symbolSvg = (s, size = 20) => `<svg class="sym sym-${s}" viewBox="0 0 20 20" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${paint(PATHS[s])}</svg>`;

const NAMES = { S: 'successo', E: 'successo esplosivo', O: 'opportunità', T: 'turbamento' };
export const faceName = (type, face) => [...FACES[type][face]].map((s) => NAMES[s]).join(' e ') || 'faccia vuota';

export const dieHtml = (die) => `<canvas class="die3d" data-die="${die.id}" data-type="${die.type}" data-face="${die.face}"></canvas>`;

/** Disegna i dadi appena inseriti nella pagina. */
export function paintDice(root) {
  for (const el of root.querySelectorAll?.('canvas.die3d') || []) draw(el, { id: Number(el.dataset.die), type: el.dataset.type, face: Number(el.dataset.face) });
}

const SIZE = VIEW;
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
    const DURATION = 1900; // media: ogni dado ha la sua durata e il suo istante di partenza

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
      // parte da un lato a caso, rimbalza su un'altra parete e rotola fino a fermarsi
      const sides = [
        { out: () => ({ x: rand(0, W), y: -SIZE / 2 }), wall: () => ({ x: rand(60, W - 60), y: rand(60, 110) }) }, // alto
        { out: () => ({ x: W + SIZE / 2, y: rand(0, H) }), wall: () => ({ x: W - rand(45, 80), y: rand(H * 0.15, H * 0.85) }) }, // destra
        { out: () => ({ x: rand(0, W), y: H + SIZE / 2 }), wall: () => ({ x: rand(60, W - 60), y: H - rand(60, 110) }) }, // basso
        { out: () => ({ x: -SIZE / 2, y: rand(0, H) }), wall: () => ({ x: rand(45, 80), y: rand(H * 0.15, H * 0.85) }) }, // sinistra
      ];
      const first = Math.floor(Math.random() * sides.length);
      const other = (first + 1 + Math.floor(Math.random() * (sides.length - 1))) % sides.length;
      const from = sides[first].out();
      const bounce = sides[other].wall();
      const delay = rand(0, 140);
      const duration = DURATION * rand(0.88, 1.12);
      const stops = [from, bounce, { x: (bounce.x + end.x) / 2 + rand(-20, 20), y: (bounce.y + end.y) / 2 + rand(-30, 30) }, end];
      // ogni tappa è collocata in base alla strada percorsa: il dado frena con continuità, senza scatti
      const travelled = stops.map((p, k) => (k ? Math.hypot(p.x - stops[k - 1].x, p.y - stops[k - 1].y) : 0));
      const total = travelled.reduce((sum, v) => sum + v, 0);
      let sum = 0;
      const scales = [rand(1.15, 1.35), rand(1.05, 1.15), 1.05, 1];
      const path = stops.map((p, k) => {
        sum += travelled[k];
        return { transform: at(p.x, p.y, scales[k]), offset: k === stops.length - 1 ? 1 : sum / total };
      });
      fly.animate(path, { duration, delay, easing: 'cubic-bezier(.25,.46,.45,.94)', fill: 'both' });
      const spin = {
        canvas: fly.firstElementChild, die, rest: restMatrix(die),
        axis: unit([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]),
        turns: rand(540, 1000) * (Math.random() < 0.5 ? -1 : 1), // tra un giro e mezzo e tre, in un verso o nell'altro
        delay, duration,
      };
      return { die, fly, end, spin };
    });

    // il dado gira rallentando fino a mostrare la faccia uscita
    const start = performance.now();
    const tumble = (now) => {
      let moving = false;
      for (const { spin } of thrown) {
        const t = Math.min(1, Math.max(0, (now - start - spin.delay) / spin.duration));
        moving ||= t < 1;
        draw(spin.canvas, spin.die, spun(spin.axis, spin.turns * (1 - t) ** 2, spin.rest));
      }
      if (moving && stopCurrent === stop) requestAnimationFrame(tumble);
    };
    tumble(start);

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
    }, Math.max(...thrown.map(({ spin }) => spin.delay + spin.duration)) + 650);
  }, 30);
}
