// Fascicolo del personaggio: copertina, benvenuto, scheda, guida al gioco e retro.
import { CLANS, SKILL_GROUPS } from './data.js';
import { RING_NAMES } from './dice.js';
import { symbolSvg } from './dice3d.js';
import { emblem, ringSeal, RING_INK } from './emblems.js';
import { suggestKanji } from './kanji.js';
import { symbol } from './symbols.js';
import { isPortrait } from './portrait.js';
import { esc } from './util.js';

const THEMES = {
  Granchio: ['#27305a', 'del Clan del Granchio', 'Il Granchio'],
  Gru: ['#4f7fa3', 'del Clan della Gru', 'La Gru'],
  Drago: ['#1f6b45', 'del Clan del Drago', 'Il Drago'],
  Leone: ['#a47c1f', 'del Clan del Leone', 'Il Leone'],
  Fenice: ['#c4481f', 'del Clan della Fenice', 'La Fenice'],
  Scorpione: ['#7c1c17', 'del Clan dello Scorpione', 'Lo Scorpione'],
  Unicorno: ['#523478', 'del Clan dell’Unicorno', 'L’Unicorno'],
};

export const theme = (clan) => {
  const [color, of, the] = THEMES[clan] || ['#5a4636', clan ? `del clan ${clan}` : 'senza clan', clan || 'I rōnin'];
  return { color, of, the };
};

/** Fascia a reticolo annodato, disegnata da zero nel colore del clan. */
const band = (color) => {
  const [w, h, step] = [92, 1122, 46];
  const cords = [];
  for (let y = -w; y < h + w; y += step) cords.push(`M0 ${y}L${w} ${y + w}M${w} ${y}L0 ${y + w}`);
  return `<svg class="band" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${w}" height="${h}" fill="${color}"/>
    <path d="${cords.join('')}" stroke="#2a1c14" stroke-width="6" opacity=".35" transform="translate(2 3)" fill="none"/>
    <path d="${cords.join('')}" stroke="#e7dcc0" stroke-width="3.5" fill="none"/>
    <path d="${cords.join('')}" stroke="#8d7f61" stroke-width="3.5" stroke-dasharray="2 5" fill="none"/>
    <rect x="${w - 3}" width="3" height="${h}" fill="#e7dcc0"/>
  </svg>`;
};

/**
 * Pennellata ad acquerello disegnata da zero: bordi irregolari, velature trasparenti,
 * macchie di colore più chiare e più scure e, a richiesta, un lato che sfuma nel nulla.
 * Tutto viene da formule, così è identica a ogni stampa.
 */
let strokes = 0;
function brush(color, width, height, ragged = { left: 3, right: 3, top: 3, bottom: 3 }, fade = '') {
  const noise = (i) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const outline = (grow, seed) => {
    const points = [];
    const side = (from, to, normal, amount, offset) => {
      const steps = Math.max(6, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / (amount > 8 ? 7 : 16)));
      for (let i = 0; i < steps; i++) {
        const jag = (noise(i + offset + seed) - 0.5) * amount + grow;
        points.push([0, 1].map((k) => (from[k] + ((to[k] - from[k]) * i) / steps + normal[k] * jag).toFixed(1)).join(' '));
      }
    };
    const pad = 16; // spazio per le sbavature
    const [a, b, c, d] = [[pad, pad], [width - pad, pad], [width - pad, height - pad], [pad, height - pad]];
    side(a, b, [0, -1], ragged.top, 0);
    side(b, c, [1, 0], ragged.right, 100);
    side(c, d, [0, 1], ragged.bottom, 200);
    side(d, a, [-1, 0], ragged.left, 300);
    return `M${points.join('L')}Z`;
  };
  const id = `pennello${++strokes}`;
  // verso in cui la pennellata si asciuga: coordinate di inizio (pieno) e fine (trasparente)
  const [x1, y1, x2, y2] = { bottom: [0, 0, 0, 1], left: [1, 0, 0, 0] }[fade] || [0, 0, 0, 0];
  const stops = fade ? '<stop offset="0.62" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0.25"/>' : '<stop offset="0" stop-color="#fff"/>';
  const blots = Array.from({ length: 16 }, (_, i) => {
    const light = i % 3 === 0;
    return `<ellipse cx="${(noise(i + 7) * width).toFixed(0)}" cy="${(noise(i + 57) * height).toFixed(0)}" rx="${(18 + noise(i + 91) * width * 0.3).toFixed(0)}" ry="${(14 + noise(i + 133) * 60).toFixed(0)}" fill="${light ? '#ffffff' : '#000000'}" opacity="${light ? 0.09 : 0.07}"/>`;
  }).join('');
  return `<svg class="brushstroke" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="${id}g" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient>
      <mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="url(#${id}g)"/></mask>
      <clipPath id="${id}c"><path d="${outline(-2, 3)}"/></clipPath>
    </defs>
    <g mask="url(#${id}m)">
      <path d="${outline(8, 71)}" fill="${color}" opacity=".2"/><path d="${outline(5, 41)}" fill="${color}" opacity=".32"/><path d="${outline(2, 17)}" fill="${color}" opacity=".5"/>
      <path d="${outline(-2, 3)}" fill="${color}" opacity=".93"/>
      <g clip-path="url(#${id}c)">${blots}</g>
    </g>
  </svg>`;
}

/** Fregio in cima alle pagine di testo. */
const flourish = (color) => `<svg class="flourish" width="600" height="46" viewBox="0 0 600 46" xmlns="http://www.w3.org/2000/svg" fill="${color}">
  <path d="M0 24C90 18 170 14 262 18L262 27C170 24 90 26 0 24ZM600 24C510 18 430 14 338 18L338 27C430 24 510 26 600 24Z"/>
  <path d="M190 8h2v30h-2zM214 10h2v26h-2zM408 8h2v30h-2zM384 10h2v26h-2z"/>
  <circle cx="300" cy="23" r="21" fill="none" stroke="${color}" stroke-width="2"/>
  ${Array.from({ length: 8 }, (_, i) => `<ellipse cx="300" cy="11" rx="4.5" ry="10" transform="rotate(${i * 45} 300 23)"/>`).join('')}
  <circle cx="300" cy="23" r="5" fill="#f4efe2"/>
</svg>`;

const picture = (ch, cls, clan, size) => (isPortrait(ch.portrait)
  ? `<div class="${cls}" style="background-image:url('${ch.portrait}')">${cls === 'sh-hero' ? '<div class="fade"></div>' : ''}</div>`
  : `<div class="${cls} none">${emblem(clan, size, '#f3e6c4', 'none')}</div>`);

const sheetPage = (m, body, cls = '') => `<section class="page ${cls}">
  <div class="frame"></div>
  <div class="page-body">${body}</div>
  <footer><span>${esc(m.name)}</span><span></span></footer>
</section>`;

const kanjiOf = (ch) => (ch.kanji || suggestKanji(ch)).trim();

/** Grafica personale (banner, fasce, bordo) se importata, altrimenti il disegno dell'app. */
const own = (kind, clan, width, height, drawing) => {
  const src = symbol(kind, clan);
  return src ? `<img class="brushstroke" src="${src}" alt="" width="${width}" height="${height}">` : drawing();
};

function cover(m, t) {
  const painted = !!symbol('banner', m.ch.clan); // il banner personale ha già lo stemma
  const words = m.name.split(' ');
  const size = Math.min(42, Math.floor(360 / Math.max(...words.map((w) => w.length))));
  const role = m.school?.roles[0] || 'Samurai'; // il ruolo principale, per un titolo breve
  const chars = [...kanjiOf(m.ch)].slice(0, 9);
  return `<section class="page cover">
    ${picture(m.ch, 'art', m.ch.clan, 420)}
    <div class="cover-left">${own('band', m.ch.clan, 121, 1123, () => band(t.color))}</div>
    <div class="cover-name">
      ${own('banner', m.ch.clan, 246, 700, () => brush(t.color, 230, 700, { left: 8, right: 6, top: 0, bottom: 56 }, 'bottom'))}
      <p class="name" style="font-size:${size}pt">${words.map(esc).join('<br>')}</p>
      ${chars.length ? `<p class="kanji" style="font-size:${chars.length > (painted ? 5 : 6) ? (painted ? 24 : 27) : (painted ? 30 : 33)}pt">${chars.map((c) => (c === ' ' ? '<i></i>' : `<span>${esc(c)}</span>`)).join('')}</p>` : ''}
      ${painted ? '' : `<div class="emblem">${emblem(m.ch.clan, 130, '#ffffff', t.color)}</div>`}
    </div>
    <div class="cover-title">
      ${own('ribbon', m.ch.clan, 740, 130, () => brush(t.color, 730, 120, { left: 44, right: 6, top: 10, bottom: 13 }, 'left'))}
      <p class="role">${esc(role)} ${esc(t.of)}</p>
    </div>
    <div class="cover-sub">
      ${brush('#f8f4ea', 660, 66, { left: 26, right: 6, top: 8, bottom: 9 })}
      <p>${esc([m.school?.name, m.ch.family && `Famiglia ${m.ch.family}`, 'Grado 1'].filter(Boolean).join(' · '))}</p>
    </div>
  </section>`;
}

const part = (title, html) => `<h4 class="brush">${title}</h4>${html}`;

function welcome(m, t) {
  const clan = CLANS[m.ch.clan];
  return sheetPage(m, `
    ${flourish(t.color)}
    <h2 class="brush">Benvenuti nell’Impero di Smeraldo</h2>
    <p class="intro">Nel Rokugan i samurai servono il proprio signore, la famiglia e il clan sotto gli occhi dell’Imperatore. Intrighi di corte, guerre di confine e spiriti inquieti mettono ogni giorno alla prova chi porta le due spade: in questo fascicolo trovi chi sei e tutto ciò che ti serve per sedere al tavolo.</p>
    <div class="ready"><h5>Pronto a iniziare?</h5><p>Se conosci già l’ambientazione, passa alla scheda: nella pagina successiva trovi come si fa una prova e che cosa indicano i riquadri numerati.</p></div>
    <div class="prose">
      <div>
        ${part(`Il tuo Clan: ${esc(t.the)}`, clan ? `<p class="motto">${esc(clan.virtue)}</p><p>${esc(clan.blurb)}</p>` : '<p>Non hai un clan alle spalle: il tuo nome vale quanto le tue azioni.</p>')}
        ${m.school ? part(`La tua Scuola: ${esc(m.school.name.replace(/^Scuola (del|dell[ao’]|delle|dei|degli)\s*/i, ''))}`, `<p>La ${esc(m.school.name)} ti ha formato come ${esc(m.school.roles.join(' e ').toLowerCase())}.</p><p><b>${esc(m.school.ability[0])}.</b> ${esc(m.school.ability[1])}</p>`) : ''}
      </div>
      <div>
        ${part('Il codice del Bushidō', '<p>La Via del Guerriero chiede Rettitudine, Coraggio, Compassione, Cortesia, Onore, Sincerità, Dovere e Lealtà. Nessuno le incarna tutte senza fatica: i momenti migliori di una storia nascono quando due di questi ideali si contraddicono.</p>')}
        ${part('Parole sagge dal tuo sensei…', '<p>L’onore misura quanto resti fedele a ciò in cui credi; la gloria, quanto il tuo nome corre per l’Impero. Il tuo <b>giri</b> è ciò che il signore si aspetta da te, il tuo <b>ninjō</b> ciò che desideri. Quando tirano in direzioni opposte, scegli: è lì che diventi un personaggio.</p>')}
      </div>
    </div>`);
}

// ---------- scheda ----------
const boxes = (n) => `<span class="boxes">${'<i></i>'.repeat(n)}</span>`;
const panel = (n, title, body, cls = '') => `<div class="statbox ${cls}"><h5>${title}${n ? `<em>${n}</em>` : ''}</h5><div>${body}</div></div>`;
const die = (type, size = 11) => `<svg width="${size}" height="${size}" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">${type === 'ring'
  ? '<rect x="1" y="1" width="10" height="10" fill="#1d191b"/>'
  : '<path d="M6 .8L11.4 4.7L9.3 11H2.7L.6 4.7Z" fill="#fff" stroke="#1d191b" stroke-width="1.1"/>'}</svg>`;

const RING_SPOTS = { Terra: [28, 6], Aria: [118, 6], Acqua: [0, 88], Fuoco: [146, 88], Vuoto: [73, 150] };

// disposizione del fascicolo di riferimento: angolo del simbolo, centro del valore, centro del nome
const OWN_SPOTS = {
  Terra: [27, 1, 97, 79, 22, 74], Aria: [120, 3, 142, 79, 217, 74], Acqua: [0, 88, 83, 121, 32, 185],
  Fuoco: [147, 89, 155, 121, 205, 185], Vuoto: [75, 150, 119, 148, 118, 240],
};

const ownRings = (r) => `<div class="ring-cluster own">${Object.entries(OWN_SPOTS).map(([ring, [x, y, vx, vy, nx, ny]]) => `
  <img src="${symbol('ring', ring)}" alt="" width="87" height="87" style="left:${x}px;top:${y}px">
  <b style="left:${vx - 22}px;top:${vy - 22}px;background:${RING_INK[ring]}">${r.rings[ring]}</b>
  <span style="left:${nx - 30}px;top:${ny - 8}px;color:${RING_INK[ring]}">${ring}</span>`).join('')}</div>`;

const rings = (r) => RING_NAMES.every((n) => symbol('ring', n)) ? ownRings(r) : `<div class="ring-cluster">${Object.entries(RING_SPOTS).map(([ring, [x, y]]) => `<div class="ring-at" style="left:${x}px;top:${y}px">
  ${ringSeal(ring, 84)}<b>${r.rings[ring]}</b><span>${ring}</span></div>`).join('')}</div>`;

const ABOUT = {
  Composizione: 'Scrivere opere', Estetica: 'Creare arti visive', Forgia: 'Fabbricare armi e armature', Moda: 'Vestire e dettare tendenze',
  Comando: 'Dare ordini', Cortesia: 'Condurre una conversazione', Esibizione: 'Intrattenere e colpire', Giochi: 'Giocare e capire i giochi',
  Cultura: 'Tradizioni e usi del Rokugan', Governo: 'Come funziona l’Impero', Medicina: 'Curare il corpo', Sensibilità: 'Leggere le emozioni', Teologia: 'Religioni e spiriti',
  'Arti Marziali [Mischia]': 'Armi da mischia', 'Arti Marziali [a Distanza]': 'Armi da tiro', 'Arti Marziali [Senza Armi]': 'Lotta a mani nude',
  Allenamento: 'Prove di potenza fisica', Meditazione: 'Dominare le emozioni', Tattica: 'Guidare le truppe',
  Commercio: 'Comprare e vendere', Criminalità: 'Rubare e spiare', 'Lavori Pesanti': 'Fatiche manuali', Navigazione: 'Governare imbarcazioni', Sopravvivenza: 'Resistere nella natura',
};
const VERB = { Artigiane: ['Creare o riparare', 'un’opera'], Sociali: ['Influenzare', 'una persona'], Intellettuali: ['Conoscere', 'un argomento'], Marziali: ['Sopraffare', 'un avversario'], Mestierali: ['Ottenere o usare', 'risorse'] };
const ROW = 17.6; // altezza di una riga della tabella, in px

function skillTable(r) {
  return Object.entries(SKILL_GROUPS).map(([group, list], i) => {
    const height = ROW * list.length;
    return `<div class="skills-block ${i % 2 ? 'alt' : ''}">
      <svg class="side" width="34" height="${height + ROW}" viewBox="0 0 34 ${height + ROW}" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="32" height="${height + ROW - 4}" rx="5" fill="#ffffff" stroke="#b8b7a6"/>
        <text transform="translate(14 ${(height + ROW) / 2}) rotate(-90)" text-anchor="middle" font-family="Avenir, Arial, sans-serif" font-style="italic" font-size="8.5" fill="#3a302a">${VERB[group].map((v, k) => `<tspan x="0" dy="${k ? 10 : 0}">${v}</tspan>`).join('')}</text>
      </svg>
      <div class="rows">
        <div class="head"><span>${group}</span><span>Grado / Dadi</span></div>
        ${list.map((s) => `<div class="sk-row"><span>${s}: <i>${ABOUT[s] || ''}</i></span><span><b>${r.skills[s]}</b> / ${r.skills[s] ? die('skill').repeat(r.skills[s]) : '–'}</span></div>`).join('')}
      </div>
    </div>`;
  }).join('');
}

const APPROACH_WORDS = {
  Aria: ['dell’Aria', 'Elegante, scaltro e preciso'], Terra: ['della Terra', 'Paziente, metodico e solido'], Fuoco: ['del Fuoco', 'Impetuoso, schietto e inventivo'],
  Acqua: ['dell’Acqua', 'Versatile, energico e attento'], Vuoto: ['del Vuoto', 'Lucido, presente e spirituale'],
};
const STANCES = {
  Aria: 'chi ti prende di mira somma 1 al TN della sua prova.',
  Terra: 'gli avversari non possono usare le opportunità per ferirti o imporre condizioni.',
  Fuoco: 'se la prova riesce, anche le opportunità contano come successi bonus.',
  Acqua: 'compi in più un’azione che non richiede prove.',
  Vuoto: 'non ricevi turbamento dai dadi che tieni.',
};

const legend = [['S', 'Successo', 'Se i successi tenuti raggiungono il TN la prova riesce; quelli in più sono successi bonus.'],
  ['E', 'Successo esplosivo', 'Vale come successo; se lo tieni, tiri un dado in più dello stesso tipo.'],
  ['O', 'Opportunità', 'Si spendono per effetti aggiuntivi, anche quando la prova fallisce.'],
  ['T', 'Turbamento', 'Si somma al tuo: oltre la Compostezza sei Compromesso.']];

function sheet(m, t) {
  const { r } = m;
  const d = r.derived;
  const written = (value, note) => `<b>${value}</b><i>/</i><small>${note}</small>`;
  return `<section class="page sheet-page">
    ${picture(m.ch, 'sh-hero', m.ch.clan, 190)}
    <div class="who"><small>Nome personaggio</small><p class="brush">${esc(m.name)}</p><small>Clan</small><p class="brush">${esc(m.ch.clan || 'Rōnin')}</p></div>
    <div class="rings-title">Anelli e valori degli anelli</div>
    ${rings(r)}
    <div class="panels">
      <div class="trio">
        ${panel(1, 'Tenacia', `<b>${d.Tenacia}</b>${boxes(d.Tenacia)}<small>stanchezza</small>`)}
        ${panel(2, 'Colpi critici', '')}
        ${panel(3, 'Condizioni', '')}
      </div>
      <div class="duo">
        ${panel(4, 'Compostezza', `<b>${d.Compostezza}</b>${boxes(d.Compostezza)}<small>turbamento</small>`)}
        ${panel(0, 'Tratti', `<p>${r.traits.map((x) => esc(x.name)).join(' · ')}</p>`)}
      </div>
      <div class="trio">
        ${panel(5, 'Concentrazione', `<b>${d.Concentrazione}</b>`, 'center')}
        ${panel(6, 'Vigilanza', `<b>${d.Vigilanza}</b>`, 'center')}
        ${panel(7, 'Punti Vuoto', written(r.rings.Vuoto, `massimi · iniziali ${d['Punti Vuoto']}`), 'center')}
      </div>
      <div class="trio">
        ${panel(8, 'Onore', written(r.honor, 'iniziale · attuale'), 'center')}
        ${panel(9, 'Gloria', written(r.glory, 'iniziale · attuale'), 'center')}
        ${panel(10, 'Punti compet.', `<small>Status ${r.status} · Koku ${r.koku}</small>`, 'center')}
      </div>
    </div>
    <div class="skill-area"><h5 class="area">Abilità e dadi che aggiungono</h5>${skillTable(r)}</div>
    <div class="approach-area">
      <h5 class="area">Approcci e dadi che aggiungono</h5>
      ${RING_NAMES.map((ring) => `<div class="approach-row">${ringSeal(ring, 19)}<div><p><b>Anello ${APPROACH_WORDS[ring][0]}:</b><span>${r.rings[ring]} / ${die('ring').repeat(r.rings[ring])}</span></p><i>${APPROACH_WORDS[ring][1]}</i></div></div>`).join('')}
      <div class="stances"><h5>Forme nel conflitto</h5>${RING_NAMES.map((ring) => `<p>${ringSeal(ring, 16)}<span><b style="color:${RING_INK[ring]}">${ring}:</b> ${STANCES[ring]}</span></p>`).join('')}</div>
    </div>
    <div class="legend-band">
      ${brush(t.color, 794, 112, { left: 6, right: 6, top: 16, bottom: 0 })}
      <div class="dice-key"><span>${die('skill', 20)}<br>Dado Abilità</span><span>${die('ring', 20)}<br>Dado Anello</span></div>
      ${legend.map(([s, name, text]) => `<div class="key"><span class="symbol">${symbolSvg(s, 18)}</span><p><b>${name}.</b> ${text}</p></div>`).join('')}
    </div>
  </section>`;
}

// ---------- in gioco ----------
const HOW_TO = [
  'Scegli l’approccio (l’anello) e l’abilità adatti a ciò che fai.',
  'Tira tanti dadi Anello quanto l’anello e tanti dadi Abilità quanti i gradi.',
  'Tieni al massimo tanti dadi quanto l’anello; ogni successo esplosivo tenuto fa tirare un dado in più.',
  'Se i successi raggiungono il TN, la prova riesce; poi spendi le opportunità.',
];
const NUMBERS = [
  ['Tenacia', 'quanta fatica sopporti prima di essere Incapacitato.'],
  ['Colpi critici', 'segna qui le ferite gravi e i loro effetti.'],
  ['Condizioni', 'ciò che ti ostacola in questo momento.'],
  ['Compostezza', 'quanto turbamento reggi prima di essere Compromesso.'],
  ['Concentrazione', 'decide chi agisce prima quando sei pronto allo scontro.'],
  ['Vigilanza', 'vale quando vieni colto di sorpresa.'],
  ['Punti Vuoto', 'spendine uno per tirare e tenere un dado Anello in più.'],
  ['Onore', 'la tua fedeltà al Bushidō.'],
  ['Gloria', 'quanto è noto e stimato il tuo nome.'],
  ['Punti competenza', 'l’esperienza da spendere per crescere.'],
];

function play(m, t, kit) {
  const { r } = m;
  return sheetPage(m, `
    <div class="prose howto-cols">
      <div>${part('Come effettuare una prova', `<ol>${HOW_TO.map((s) => `<li>${s}</li>`).join('')}</ol>`)}</div>
      <div>${part('I riquadri della scheda', `<ul class="numbers">${NUMBERS.map(([n, text], i) => `<li><em>${i + 1}</em><span><b>${n}:</b> ${text}</span></li>`).join('')}</ul>`)}</div>
    </div>
    <h3><span>La tua capacità di scuola</span></h3><div class="scroll-box">${kit.abilityText(m)}</div>
    <h3><span>Tecniche</span></h3><div class="dx-cards">${r.techniques.map((x) => `<div class="dx-card"><b>${esc(x.name)}</b><span>${x.category}${x.rank ? ` · grado ${x.rank}` : ''}${x.page ? ` · p. ${x.page}` : ''}</span></div>`).join('')}</div>
    <h3><span>Vantaggi e svantaggi</span></h3><div class="dx-cards">${r.traits.map((x) => `<div class="dx-card" style="--c:${RING_INK[x.ring]}"><b>${esc(x.name)}</b><span>${kit.kinds[x.kind]} · ${x.ring} · p. ${x.page}</span>${x.note ? `<em>${esc(x.note)}</em>` : ''}</div>`).join('')}</div>
    <h3><span>Armi ed equipaggiamento</span></h3>${kit.gearTables(m)}
    <h3><span>Note</span></h3><div class="eco-notes">${'<span class="line"></span>'.repeat(3)}</div>`);
}

const back = (m, t) => {
  const tale = m.story.map(([label, text]) => `<p><b>${label}.</b> ${esc(text)}</p>`);
  if (m.heritage) tale.push(`<p><b>Eredità.</b> ${esc(m.heritage.name)}: ${esc(m.heritage.text)}</p>`);
  return `<section class="page back">
    <div class="back-right">${own('bandr', m.ch.clan, 121, 1123, () => band(t.color))}</div>
    <div class="page-body">
      <div class="seal-top">${emblem(m.ch.clan, 120, '#f4efe2', t.color)}</div>
      <h2 class="brush">Entra nell’Impero di Smeraldo<br>con ${esc(m.name)}!</h2>
      ${flourish(t.color)}
      <h2 class="brush small-title">La storia di ${esc(m.name)}</h2>
      <div class="tale">${tale.join('') || '<p>La tua storia è ancora tutta da scrivere.</p>'}</div>
    </div>
  </section>`;
};

/** Pagine del fascicolo. Il retro va aggiunto dopo le schede dei poteri. */
export function booklet(m, kit) {
  const t = theme(m.ch.clan);
  return { color: t.color, icon: emblem(m.ch.clan, 44, '#ffffff', t.color), front: cover(m, t) + welcome(m, t) + sheet(m, t) + play(m, t, kit), back: back(m, t) };
}
