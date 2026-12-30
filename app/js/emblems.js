// Emblemi per i sette grandi clan e simboli dei cinque anelli: disegni originali dell'app,
// sostituiti da quelli personali se l'utente li ha importati.
import { symbol } from './symbols.js';
const line = (d, width, color) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, color) => `<path d="${d}" fill="${color}"/>`;
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;

// Disegnati in un riquadro 100×100: c = colore del disegno, b = colore dello sfondo.
const ANIMALS = {
  Granchio: (c, b) => shape('M28 56C28 40 72 40 72 56C72 70 62 74 50 74S28 70 28 56Z', c)
    + line('M32 66L18 70L14 80M36 72L26 79L24 88M68 66L82 70L86 80M64 72L74 79L76 88', 5, c)
    + line('M33 49L22 40M67 49L78 40', 6, c)
    + shape('M22 44C10 42 8 24 20 15L22 29L30 18C40 28 34 43 22 44Z', c)
    + shape('M78 44C90 42 92 24 80 15L78 29L70 18C60 28 66 43 78 44Z', c)
    + dot(42, 54, 3.5, b) + dot(58, 54, 3.5, b),
  Gru: (c, b) => shape('M50 58C38 56 22 46 10 24C24 34 30 33 34 34C28 28 24 22 22 14C36 30 48 38 56 46Z', c)
    + shape('M50 60C62 62 80 52 90 30C78 42 70 42 66 42C72 36 76 30 77 22C66 38 58 42 50 48Z', c)
    + shape('M36 58C44 46 66 50 68 62C58 72 44 70 36 58Z', c)
    + line('M40 58C28 50 30 34 46 28C54 25 54 16 46 15', 5, c) + dot(47, 15, 5, c)
    + shape('M43 12L26 19L44 19Z', c) + line('M52 68L50 90M60 68L66 88', 3, c) + dot(47, 14, 1.4, b),
  Drago: (c, b) => line('M26 82C50 96 84 80 80 58C77 40 44 48 38 34C33 22 48 12 62 18', 10, c)
    + shape('M56 10C68 6 82 12 88 22L76 23L84 31C74 33 62 30 56 24Z', c)
    + line('M62 12L54 2M72 11L70 1M84 22C94 24 94 34 88 38M58 26C52 32 54 38 60 40', 3, c)
    + line('M74 68L88 66M70 76L80 86M40 40L28 46M44 30L32 26', 4, c)
    + shape('M26 82L10 72L14 88L6 94L24 94Z', c) + dot(70, 18, 2.6, b),
  Leone: (c, b) => shape('M50 6L60 16L74 11L76 26L91 28L83 41L95 52L82 59L89 74L73 74L72 90L59 82L50 95L41 82L28 90L27 74L11 74L18 59L5 52L17 41L9 28L24 26L26 11L40 16Z', c)
    + dot(50, 52, 26, b) + shape('M30 34L38 42L30 46ZM70 34L62 42L70 46Z', c)
    + line('M35 46L45 50M65 46L55 50', 4, c) + shape('M43 58H57L50 66Z', c)
    + line('M50 66V72M50 72C44 78 38 74 37 70M50 72C56 78 62 74 63 70', 3.5, c) + dot(40, 51, 3, c) + dot(60, 51, 3, c),
  Fenice: (c) => shape('M48 46C34 44 14 36 8 12C18 22 24 22 28 22C24 18 23 13 23 8C34 24 46 28 52 38Z', c)
    + shape('M52 46C66 44 86 36 92 12C82 22 76 22 72 22C76 18 77 13 77 8C66 24 54 28 48 38Z', c)
    + shape('M50 30C60 40 60 54 50 66C40 54 40 40 50 30Z', c) + dot(50, 24, 7, c)
    + shape('M45 21L34 24L46 28Z', c) + line('M50 17C52 8 58 8 60 4', 3, c)
    + line('M46 62C44 74 34 80 22 82M50 66C50 78 56 86 50 96M54 62C56 74 66 80 78 82', 5, c)
    + dot(22, 82, 4, c) + dot(50, 95, 4, c) + dot(78, 82, 4, c),
  Scorpione: (c, b) => shape('M38 52C38 42 58 42 58 52L56 66C54 72 42 72 40 66Z', c)
    + line('M48 70C48 86 74 90 82 72C89 56 82 34 68 30', 7, c)
    + shape('M70 24C60 24 56 34 62 42C62 36 66 34 72 34Z', c)
    + line('M40 48L26 40L24 28M56 48L60 34L52 22', 5.5, c)
    + shape('M24 32C12 30 12 14 24 8L23 19L31 12C36 22 33 30 24 32Z', c)
    + shape('M50 26C40 22 40 8 52 4L50 14L59 9C62 20 58 26 50 26Z', c)
    + line('M40 56L24 56L18 66M41 63L28 68L26 80M57 56L72 56L78 62M56 63L66 72', 3.5, c)
    + dot(44, 50, 2.2, b) + dot(52, 50, 2.2, b),
  Unicorno: (c, b) => shape('M36 94C38 76 46 68 50 58C42 62 34 66 26 62C18 56 20 50 26 44C34 34 40 24 54 22C72 20 84 34 82 54C81 70 74 80 76 94Z', c)
    + shape('M50 24L20 2L60 22Z', c) + shape('M60 22L66 6L72 26Z', c)
    + line('M72 24C90 30 94 46 88 58M80 46C94 54 92 70 84 76M80 66C90 72 88 86 80 90', 5, c)
    + dot(48, 36, 3.5, b) + dot(27, 52, 2.2, b),
};

/** Stemma del clan in un cerchio con un giro di pennello; senza clan resta il cerchio. */
export function emblem(clan, size, color = '#ffffff', background = '#3b2f28') {
  const art = ANIMALS[clan];
  const own = symbol('clan', clan); // bianco su trasparente: fuori dalla copertina gli serve un fondo
  if (own) {
    const disc = background === 'none' ? '' : `background:${background};`;
    return `<span class="emblem-art" style="display:inline-block;width:${size}px;height:${size}px;border-radius:50%;${disc}"><img src="${own}" alt="" width="${size}" height="${size}" style="display:block"></span>`;
  }
  return `<svg class="emblem-art" width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="58" fill="${background}"/>
    ${line('M24 98C2 76 6 34 36 15C66 -3 108 16 113 54C118 90 88 116 56 113', 4, color)}
    <g transform="translate(18 18) scale(0.84)">${art ? art(color, background) : line('M50 14V86M14 50H86', 9, color)}</g>
  </svg>`;
}

const GLYPHS = {
  Aria: line('M8 20C18 10 32 14 30 22C29 28 20 27 22 22M10 30C24 40 36 32 34 24M6 14C14 6 26 6 32 10', 3.6, '#fff'),
  Terra: shape('M3 32L15 10L21 20L26 14L37 32ZM15 16L12 22L16 21L18 23Z', '#fff'),
  Fuoco: shape('M20 3C26 12 34 18 31 28C28 38 12 38 9 28C7 20 14 17 13 10C18 13 19 17 19 20C24 16 23 10 20 3Z', '#fff'),
  Acqua: line('M4 16C10 9 14 9 20 16S30 23 36 16M4 26C10 19 14 19 20 26S30 33 36 26', 4, '#fff'),
  Vuoto: line('M20 8a12 12 0 1 1-.1 0', 4.5, '#fff') + dot(20, 20, 4.5, '#fff'),
};

export const RING_INK = { Aria: '#6b5b8e', Terra: '#4a7a58', Fuoco: '#9a5a32', Acqua: '#2f7187', Vuoto: '#2b2624' };

export const ringSeal = (ring, size) => {
  const own = symbol('icon', ring);
  if (own) return `<img class="seal" src="${own}" alt="" width="${size}" height="${size}">`;
  return `<svg class="seal" width="${size}" height="${size}" viewBox="-6 -6 52 52" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="26" fill="${RING_INK[ring]}"/>${GLYPHS[ring]}</svg>`;
};
