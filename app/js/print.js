// Schede per la stampa / PDF: "stampa" (bianco e nero, da compilare) e "illustrata".
import { RINGS, SKILL_GROUPS } from './data.js';
import { WEAPONS, ARMOR } from './gear.js';
import { compute, getSchool, getHeritage } from './engine.js';
import { logoSvg } from './logo.js';
import { booklet } from './booklet.js';
import { powers } from './texts.js';
import { withText } from './summaries.js';
import { esc, displayName } from './util.js';

const KIND = { distinzione: 'Distinzione', passione: 'Passione', avversita: 'Avversità', ansieta: 'Ansietà' };
const STORY = [
  ['Signore', 'lord'], ['Giri', 'giri'], ['Ninjō', 'ninjo'], ['Rapporto col clan', 'q7'], ['Bushidō', 'q8'], ['Traguardo', 'q9'],
  ['Mentore', 'mentor'], ['Primo sguardo', 'q14'], ['Sotto stress', 'q15'], ['Relazioni', 'q16'], ['Genitori', 'q17'],
  ['Nome in onore di', 'ancestor'], ['Antenato', 'heritage'], ['La morte che attende', 'q20'],
];

function model(ch) {
  const r = compute(ch);
  const school = getSchool(ch);
  const heritage = getHeritage(ch);
  const has = (name) => r.equipment.some((e) => e === name || e.startsWith(`${name} (`));
  const counts = r.equipment.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  return {
    ch, r, school, heritage,
    name: displayName(ch),
    weapons: WEAPONS.filter((w) => has(w.name)),
    armors: ARMOR.filter((a) => has(a.name)),
    items: [...counts].map(([x, n]) => (n > 1 ? `${x} ×${n}` : x)),
    powers: powers(r, school).map(withText).filter((p) => p.paras),
    story: STORY.filter(([, k]) => ch.texts[k]).map(([l, k]) => [l, ch.texts[k]]),
  };
}

const pips = (n, total = 5) => `<span class="pips">${Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'full' : ''}"></i>`).join('')}</span>`;
const boxes = (n) => `<span class="boxes">${'<i></i>'.repeat(n)}</span>`;

// Tre colonne esplicite: le colonne CSS non sono supportate da html2canvas.
function skillBlocks(r) {
  const blocks = Object.entries(SKILL_GROUPS).map(([group, list]) => `
    <div class="skill-group"><h4>${group}</h4>${list.map((s) => `<div class="skill ${r.skills[s] ? '' : 'zero'}"><span>${s}</span>${pips(r.skills[s])}</div>`).join('')}</div>`);
  return [[0, 1], [2, 3], [4]].map((column) => `<div>${column.map((i) => blocks[i] || '').join('')}</div>`).join('');
}

const gearTables = (m) => `
  ${m.weapons.length ? `<table><thead><tr><th>Arma</th><th>Abilità</th><th>Raggio</th><th>Danni</th><th>Let.</th><th>Impugnatura</th><th>Qualità</th></tr></thead>
    <tbody>${m.weapons.map((w) => `<tr><td>${w.name}</td><td>${w.skill}</td><td>${w.range}</td><td>${w.dmg}</td><td>${w.dls}</td><td>${w.grip}</td><td>${w.qualities}</td></tr>`).join('')}</tbody></table>` : ''}
  ${m.armors.length ? `<table><thead><tr><th>Veste / armatura</th><th>Resistenza</th><th>Qualità</th></tr></thead>
    <tbody>${m.armors.map((a) => `<tr><td>${a.name}</td><td>${a.resist}</td><td>${a.qualities}</td></tr>`).join('')}</tbody></table>` : ''}
  <p class="items">${m.items.map(esc).join(' · ')}</p>
  ${m.heritage?.kind === 'lost' && m.ch.heritage.item ? `<p class="items">Cimelio perduto: ${esc(m.ch.heritage.item)}</p>` : ''}`;

const identity = (m) => m.subtitle ?? [
  m.ch.clan && `Clan ${m.ch.clan}`, m.ch.family && `Famiglia ${m.ch.family}`, m.school?.name,
  m.school?.roles.join(' / '), 'Grado 1', m.ch.gender && (m.ch.gender === 'f' ? 'Donna' : 'Uomo'),
].filter(Boolean).map(esc).join(' · ');

const abilityText = (m) => (m.school ? `<p><b>${esc(m.school.ability[0])}.</b> ${esc(m.school.ability[1])} <em>(p. ${m.school.page})</em></p>
  <p class="small">Tecniche accessibili: ${m.school.types.join(', ')}${m.ch.bonusSkill ? ` · Abilità bonus: ${esc(m.ch.bonusSkill)}` : ''}${m.school.tattoo && m.ch.tattooDesign ? ` · Tatuaggio: ${esc(m.ch.tattooDesign)} (${esc(m.ch.tattooKiho)})` : ''}</p>` : '');

// ---------- schede dei poteri ----------
export const paraHtml = (p) => {
  if (p.startsWith('## ')) return `<h5>${esc(p.slice(3))}</h5>`;
  const label = p.match(/^(Attivazione|Effetti|Tipologie|Potenziamento[^:]*|(?:Aria|Terra|Fuoco|Acqua|Vuoto)[^:]{0,60}):/);
  return `<p>${label ? `<b>${esc(label[0])}</b>${esc(p.slice(label[0].length))}` : esc(p)}</p>`;
};
const cardHead = (p, more) => `<header><h4>${esc(p.name)}${more ? ' <i>(segue)</i>' : ''}</h4><span>${esc(p.meta)}</span>${p.note && !more ? `<em>${esc(p.note)}</em>` : ''}</header>`;
const NO_TEXT = ['Descrizione non caricata: consulta il manuale alla pagina indicata.'];
const card = (p) => `<div class="pcard">${cardHead(p)}${(p.paras || NO_TEXT).map(paraHtml).join('')}</div>`;

/** Numera le pagine che hanno il piè di pagina (copertina e retro non ce l'hanno). */
const number = (pages) => pages.forEach((el, i) => {
  const slot = el.querySelector('footer span:last-child');
  if (slot) slot.textContent = `${i + 1} / ${pages.length}`;
});

/** Impagina le schede illustrate in due colonne, spezzando le descrizioni lunghe tra colonne e pagine. */
function paginatePowers(root, m) {
  let column = null;
  let columns = [];
  const nextColumn = () => {
    if (!columns.length) {
      root.insertAdjacentHTML('beforeend', page(m, `${slim(m)}${title('Schede dei poteri')}<div class="pcols"><div></div><div></div></div>`, 0, 0));
      const body = root.lastElementChild.querySelector('.page-body');
      const cols = body.querySelector('.pcols');
      cols.style.height = `${body.clientHeight - cols.offsetTop}px`;
      columns = [...cols.children];
    }
    column = columns.shift();
  };
  const overflows = () => column.scrollHeight > column.clientHeight + 1;
  const open = (p, more) => {
    column.insertAdjacentHTML('beforeend', `<div class="pcard">${cardHead(p, more)}</div>`);
    return column.lastElementChild;
  };
  nextColumn();
  for (const p of m.powers) {
    let box = open(p);
    for (const [i, para] of (p.paras || NO_TEXT).entries()) {
      box.insertAdjacentHTML('beforeend', paraHtml(para));
      if (!overflows() || (!column.previousElementSibling && column.children.length === 1 && box.children.length === 2)) continue;
      const moved = box.lastElementChild;
      moved.remove();
      if (box.children.length === 1) box.remove(); // solo l'intestazione: si sposta tutta la scheda
      nextColumn();
      box = open(p, i > 0);
      box.append(moved);
    }
  }
  const pages = root.querySelectorAll('.page');
  number(pages);
}

// ---------- versione da stampa ----------
function economy(m) {
  const { r } = m;
  const d = r.derived;
  return `<article class="eco">
    <header class="eco-head"><h1>${esc(m.name)}</h1><p>${identity(m)}</p></header>
    <div class="eco-rings">${RINGS.map((n) => `<div><b>${r.rings[n]}</b><span>${n}</span></div>`).join('')}</div>
    <div class="eco-social">
      ${[['Onore', r.honor], ['Gloria', r.glory], ['Status', r.status], ['Koku', r.koku], ['Concentrazione', d.Concentrazione], ['Vigilanza', d.Vigilanza]].map(([l, v]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}
    </div>
    <div class="eco-track">
      <p><b>Tenacia ${d.Tenacia}</b> <em>fatica</em> ${boxes(d.Tenacia)}</p>
      <p><b>Compostezza ${d.Compostezza}</b> <em>turbamento</em> ${boxes(d.Compostezza)}</p>
      <p><b>Punti Vuoto</b> <em>iniziali ${d['Punti Vuoto']}</em> ${boxes(r.rings.Vuoto)}</p>
      <p><b>PE</b> <span class="line"></span> <b>Condizioni</b> <span class="line"></span></p>
    </div>
    <h3>Abilità</h3><div class="eco-skills">${skillBlocks(r)}</div>
    <h3>Capacità di scuola</h3>${abilityText(m)}
    <h3>Tecniche</h3><table><thead><tr><th>Nome</th><th>Categoria</th><th>Grado</th><th>Pag.</th></tr></thead>
      <tbody>${r.techniques.map((t) => `<tr><td>${esc(t.name)}</td><td>${t.category}</td><td>${t.rank ?? ''}</td><td>${t.page ?? ''}</td></tr>`).join('')}</tbody></table>
    <h3>Vantaggi e svantaggi</h3><table><thead><tr><th>Nome</th><th>Genere</th><th>Anello</th><th>Tipologie</th><th>Pag.</th></tr></thead>
      <tbody>${r.traits.map((t) => `<tr><td>${esc(t.name)}${t.note ? `<br><em>${esc(t.note)}</em>` : ''}</td><td>${KIND[t.kind]}</td><td>${t.ring}</td><td>${esc(t.types)}</td><td>${t.page}</td></tr>`).join('')}</tbody></table>
    <h3>Equipaggiamento</h3>${gearTables(m)}
    ${m.heritage ? `<h3>Eredità</h3><p><b>${esc(m.heritage.name)}.</b> ${esc(m.heritage.text)}</p>` : ''}
    ${m.story.length ? `<h3>Storia e personalità</h3><dl>${m.story.map(([l, t]) => `<div><dt>${l}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>` : ''}
    <h3>Note</h3><div class="eco-notes">${'<span class="line"></span>'.repeat(5)}</div>
    ${m.powers.length ? `<section class="eco-powers"><h3>Schede dei poteri — ${esc(m.name)}</h3><div>${m.powers.map(card).join('')}</div></section>` : ''}
  </article>`;
}

// ---------- versione illustrata ----------
const RING_COLORS = { Aria: '#6b5b95', Terra: '#5a7436', Fuoco: '#a83c22', Acqua: '#27647f', Vuoto: '#3b3431' };

// Il testo sta in HTML e non nell'SVG, così usa i font dell'app anche nel PDF generato.
function ringStar(r) {
  const order = ['Vuoto', 'Fuoco', 'Acqua', 'Terra', 'Aria'];
  const pts = order.map((n, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return [n, 160 + 104 * Math.cos(a), 150 + 104 * Math.sin(a)];
  });
  const at = (v, total) => `${((v / total) * 100).toFixed(2)}%`;
  return `<div class="ring-star"><svg viewBox="0 0 320 300" width="295" height="276" xmlns="http://www.w3.org/2000/svg">
    <circle cx="160" cy="150" r="104" fill="none" stroke="#b08d4c" stroke-width="1.5"/>
    <polygon points="${[0, 2, 4, 1, 3].map((i) => `${pts[i][1].toFixed(1)},${pts[i][2].toFixed(1)}`).join(' ')}" fill="none" stroke="#b08d4c" stroke-width="1" opacity=".6"/>
  </svg>${pts.map(([n, x, y]) => `<div class="node" style="left:${at(x, 320)};top:${at(y, 300)};color:${RING_COLORS[n]};border-color:${RING_COLORS[n]}">
    <b>${r.rings[n]}</b><span>${n}</span></div>`).join('')}</div>`;
}

const page = (m, body, n, total) => `<section class="page">
  <div class="frame"></div>
  <div class="page-body">${body}</div>
  <footer><span>${esc(m.name)}</span><span>${n} / ${total}</span></footer>
</section>`;

const title = (t) => `<h3><span>${t}</span></h3>`;
const slim = (m) => `<header class="slim">${m.icon || logoSvg({ size: 44, disc: false })}<div><h2>${esc(m.name)}</h2><p>${identity(m)}</p></div></header>`;

function deluxe(m) {
  const { r } = m;
  const medal = ([l, v]) => `<div class="medal"><b>${v}</b><span>${l}</span></div>`;
  const pages = [];
  pages.push(`
    <header class="banner">${logoSvg({ size: 104 })}<div>
      <p class="kicker">La Leggenda dei Cinque Anelli</p>
      <h1>${esc(m.name)}</h1>
      <p>${identity(m)}</p></div></header>
    <div class="hero-row">
      ${ringStar(r)}
      <div class="medals">
        ${[['Onore', r.honor], ['Gloria', r.glory], ['Status', r.status]].map(medal).join('')}
        ${Object.entries(r.derived).map(medal).join('')}
        ${medal(['Koku', r.koku])}
      </div>
    </div>
    ${title('Abilità')}<div class="dx-skills">${skillBlocks(r)}</div>
    ${title('Capacità di scuola')}<div class="scroll-box">${abilityText(m)}</div>`);
  pages.push(`${slim(m)}
    ${title('Tecniche')}<div class="dx-cards">${r.techniques.map((t) => `<div class="dx-card"><b>${esc(t.name)}</b><span>${t.category}${t.rank ? ` · grado ${t.rank}` : ''}${t.page ? ` · p. ${t.page}` : ''}</span></div>`).join('')}</div>
    ${title('Vantaggi e svantaggi')}<div class="dx-cards">${r.traits.map((t) => `<div class="dx-card" style="--c:${RING_COLORS[t.ring]}"><b>${esc(t.name)}</b><span>${KIND[t.kind]} · ${t.ring} · p. ${t.page}</span>${t.note ? `<em>${esc(t.note)}</em>` : ''}</div>`).join('')}</div>
    ${title('Armi ed equipaggiamento')}${gearTables(m)}`);
  if (m.story.length || m.heritage) {
    pages.push(`${slim(m)}
      ${m.heritage ? `${title('Eredità')}<div class="scroll-box"><p><b>${esc(m.heritage.name)}.</b> ${esc(m.heritage.text)}</p></div>` : ''}
      ${m.story.length ? `${title('Storia e personalità')}<dl>${m.story.map(([l, t]) => `<div><dt>${l}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>` : ''}`);
  }
  return pages.map((body, i) => page(m, body, i + 1, pages.length)).join('');
}

const fascicleKit = { ringStar, abilityText, gearTables, kinds: KIND, ringColors: RING_COLORS };

const PAGE_CSS = {
  fascicolo: '@page { size: A4; margin: 0; }',
  stampa: '@page { size: A4; margin: 11mm; }',
  illustrata: '@page { size: A4; margin: 0; }',
};

/** Riduce il corpo del testo nelle pagine illustrate che traboccano. */
function fitPages(root) {
  for (const body of root.querySelectorAll('.page-body')) {
    const { offsetWidth: width, offsetHeight: height } = body;
    let scale = 1;
    while (scale > 0.6 && body.scrollHeight > body.clientHeight + 1) {
      scale -= 0.03;
      Object.assign(body.style, { right: 'auto', width: `${width / scale}px`, height: `${height / scale}px`, transformOrigin: 'top left', transform: `scale(${scale})` });
    }
  }
}

async function prepare(style) {
  let root = document.getElementById('print');
  if (!root) { root = document.createElement('div'); root.id = 'print'; document.body.append(root); }
  let css = document.getElementById('page-style');
  if (!css) { css = document.createElement('style'); css.id = 'page-style'; document.head.append(css); }
  css.textContent = PAGE_CSS[style];
  root.className = style === 'fascicolo' ? 'illustrata fascicolo' : style; // il fascicolo parte dallo stile illustrato
  return root;
}

async function fontsReady() {
  if (document.fonts) {
    await Promise.all(['40px "Yuji Syuku"', '40px "Rancho"', '700 16px "Quattrocento"', '40px "Yuji Syuku Kanji"', '16px "Nunito Sans"', '800 16px "Nunito Sans"', '16px "Linux Biolinum"', '700 16px "Linux Biolinum"', '16px "EB Garamond"', '600 16px "EB Garamond"', 'italic 16px "EB Garamond"']
      .map((f) => document.fonts.load(f, 'Aōū'))).catch(() => {});
    await document.fonts.ready;
  }
}

/** Prepara il contenitore di stampa (invisibile a schermo). */
export async function buildPrint(ch, style) {
  const root = await prepare(style);
  const m = model(ch);
  const book = style === 'fascicolo' ? booklet(m, fascicleKit) : null;
  if (book) {
    root.style.setProperty('--clan', book.color);
    m.icon = book.icon; // lo stemma del clan anche sulle schede dei poteri
  }
  root.innerHTML = book ? book.front : style === 'illustrata' ? deluxe(m) : economy(m);
  await fontsReady();
  if (style !== 'stampa') {
    fitPages(root);
    if (m.powers.length) paginatePowers(root, m);
  }
  if (book) {
    root.insertAdjacentHTML('beforeend', book.back);
    number(root.querySelectorAll('.page'));
  }
  return m.name;
}

function openPrintDialog(fileName) {
  const previous = document.title;
  document.title = fileName; // diventa il nome del PDF
  window.addEventListener('afterprint', () => { document.title = previous; }, { once: true });
  window.print();
}

export async function printSheet(ch, style) {
  const name = await buildPrint(ch, style);
  openPrintDialog(`${name} - scheda ${style}`);
}

/** Solo le schede dei poteri scelti. */
export async function buildPowers(list, style, name) {
  const root = await prepare(style);
  const m = { name, powers: list.map(withText), subtitle: `${list.length} schede` };
  root.innerHTML = style === 'illustrata' ? ''
    : `<article class="eco"><section class="eco-powers only"><h3>Schede dei poteri — ${esc(name)}</h3><div>${m.powers.map(card).join('')}</div></section></article>`;
  await fontsReady();
  if (style === 'illustrata') paginatePowers(root, m);
}
