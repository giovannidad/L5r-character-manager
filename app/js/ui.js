import { RINGS, SKILLS, SKILL_GROUPS, CLANS, FAMILIES, SCHOOLS, Q4, Q8_SKILLS, HERITAGE, HERITAGE_ITEM_TYPES, tableLookup } from './data.js';
import { TRAITS, TECHNIQUES } from './data-lists.js';
import { WEAPONS, ARMOR, ITEM_QUALITIES } from './gear.js';
import { compute, newCharacter, getSchool, getFamily, getHeritage, getTrait, stolenTechniques, tattooOptions, itemsUpTo, weaponsUpTo, outfitEntry, CAP } from './engine.js';
import { FILLERS, fillMissing, resolveRedirects, traitNote } from './random.js';
import { PROMPTS } from './flavor.js';
import * as store from './store.js';
import { logoSvg } from './logo.js';
import { runSplash } from './splash.js';
import { announceUpdate, showChanges } from './whats-new.js';
import { printSheet, buildPrint } from './print.js';
import { VERSION } from './version.js';
import * as texts from './texts.js';
import * as roller from './dice-view.js';
import './install.js';
import { choosePdfStyle } from './pdf-choice.js';
import { savePdfSheet } from './pdf-export.js';
import { isPortrait, readPortrait } from './portrait.js';
import { suggestKanji } from './kanji.js';
import { importSymbols, isSymbolFile } from './symbols.js';
import { headerHtml } from './header.js';
import * as cards from './powers-view.js';
import { showDetail } from './detail.js';
import { esc, displayName } from './util.js';

const $app = document.getElementById('app');

const STEPS = [
  ['clan', 'Clan', 'A quale clan appartiene il personaggio?'],
  ['family', 'Famiglia', 'A quale famiglia appartiene?'],
  ['school', 'Scuola', 'Qual è la sua scuola?'],
  ['q4', 'Indole', 'Come si distingue all’interno della sua scuola?'],
  ['q5', 'Signore e giri', 'Chi è il suo signore e quali doveri ha verso di lui?'],
  ['q6', 'Ninjō', 'Cosa desidera ardentemente, e come può ostacolare il dovere?'],
  ['q7', 'Clan', 'Qual è il rapporto del personaggio con il suo clan?'],
  ['q8', 'Bushidō', 'Cosa pensa del Bushidō?'],
  ['q9', 'Distinzione', 'Qual è il traguardo più grande raggiunto finora?'],
  ['q10', 'Avversità', 'Cosa gli è di maggiore ostacolo nella vita?'],
  ['q11', 'Passione', 'Quale attività lo fa sentire in pace?'],
  ['q12', 'Ansietà', 'Quale dubbio, paura o debolezza lo preoccupa di più?'],
  ['q13', 'Mentore', 'Da chi ha imparato di più nella sua vita?'],
  ['q14', 'Primo sguardo', 'Cosa notano per prima cosa le persone che lo incontrano?'],
  ['q15', 'Stress', 'Come reagisce alle situazioni stressanti?'],
  ['q16', 'Relazioni', 'Quali relazioni ha con altri clan, famiglie, organizzazioni e tradizioni?'],
  ['q17', 'Genitori', 'Come lo descriverebbero i suoi genitori?'],
  ['q18', 'Antenato', 'Chi si intende onorare con il nome scelto per lui?'],
  ['q19', 'Nome', 'Qual è il nome proprio del personaggio?'],
  ['q20', 'Morte', 'Come dovrebbe morire?'],
];

const state = {
  view: 'home', // home | wizard | sheet
  ch: null,
  step: 0,
  opts: { clan: '', role: '', gender: '', ronin: false },
  search: '',
  allSchools: false,
  tab: null,
};

// ---------- piccoli componenti ----------
const btn = (act, label, extra = '') => `<button type="button" data-act="${act}" ${extra}>${label}</button>`;
const option = (value, label, sel) => `<option value="${esc(value)}" ${String(sel) === String(value) ? 'selected' : ''}>${esc(label)}</option>`;
const select = (bind, list, value, placeholder = '— scegli —') =>
  `<select data-bind="${bind}">${option('', placeholder, value)}${list.map((o) => (Array.isArray(o) ? option(o[0], o[1], value) : option(o, o, value))).join('')}</select>`;
const card = ({ act, val, on, title, meta, body, disabled }) =>
  `<button type="button" class="card ${on ? 'on' : ''}" data-act="${act}" data-val="${esc(val)}" aria-pressed="${!!on}" ${disabled ? 'disabled' : ''}>
    <strong>${esc(title)}</strong>${meta ? `<span class="meta">${meta}</span>` : ''}${body ? `<span class="body">${esc(body)}</span>` : ''}</button>`;
const chip = (act, val, label, on, disabled) =>
  `<button type="button" class="chip ${on ? 'on' : ''}" data-act="${act}" data-val="${esc(val)}" aria-pressed="${!!on}" ${disabled ? 'disabled' : ''}>${esc(label)}</button>`;
const textField = (key, label, placeholder, suggestions) => `
  <label class="field">${label}
    <textarea data-bind="texts.${key}" rows="3" placeholder="${esc(placeholder || '')}">${esc(state.ch.texts[key] || '')}</textarea>
  </label>
  ${suggestions ? btn('suggest', 'Suggeriscimi uno spunto', `class="link" data-val="${key}"`) : ''}`;

// ---------- home ----------
function viewHome() {
  const list = store.all();
  return `
  <header class="hero">
    ${logoSvg({ size: 96 })}
    <p class="kicker">La Leggenda dei Cinque Anelli</p>
    <h1>L5R Character Manager</h1>
  </header>
  <section class="panel">
    <div class="actions">${btn('dice-open', '🎲 Tira i dadi', 'class="primary"')}${btn('powers-open', 'Schede dei poteri')}</div>
  </section>
  <section class="panel">
    <h2>Guidato</h2>
    <p>Il Gioco delle Venti Domande, un passo alla volta. Puoi far scegliere al caso anche solo alcune risposte.</p>
    ${btn('new-guided', 'Nuovo personaggio', 'class="primary"')}
  </section>
  <section class="panel">
    <h2>Totalmente casuale</h2>
    <div class="row">
      <label class="field">Clan ${select('opts.clan', Object.keys(CLANS), state.opts.clan, 'Qualsiasi')}</label>
      <label class="field">Ruolo ${select('opts.role', ['Bushi', 'Cortigiano', 'Shugenja', 'Artigiano', 'Monaco', 'Shinobi'], state.opts.role, 'Qualsiasi')}</label>
      <label class="field">Genere ${select('opts.gender', [['f', 'Donna'], ['m', 'Uomo']], state.opts.gender, 'Qualsiasi')}</label>
    </div>
    <label class="check"><input type="checkbox" data-bind="opts.ronin" ${state.opts.ronin ? 'checked' : ''}> Ammetti anche i rōnin</label>
    ${btn('new-random', '🎲 Genera samurai', 'class="primary"')}
  </section>
  <section class="panel">
    <h2>I tuoi personaggi</h2>
    ${list.length ? `<ul class="roster">${list.map((c) => `
      <li><button type="button" data-act="open" data-val="${esc(c.id)}">
        <strong>${esc(displayName(c))}</strong>
        <span class="meta">${esc([c.clan, c.school].filter(Boolean).join(' · ') || 'Bozza')}${compute(c).issues.length ? ' · <em>incompleto</em>' : ''}</span>
      </button>${btn('export-one', 'Esporta<br>JSON', `class="mini" data-val="${esc(c.id)}" aria-label="Esporta ${esc(displayName(c))} in JSON"`)}</li>`).join('')}</ul>` : '<p class="muted">Ancora nessuno. I personaggi restano salvati su questo dispositivo.</p>'}
    <div class="actions">
      <label class="filebtn">Importa JSON<input type="file" accept="application/json,.json" data-import></label>
      ${list.length ? btn('export-all', 'Esporta tutti') : ''}
    </div>
  </section>
  <footer class="credits muted">
    <p>
      <a href="guida.html">Guida</a> ·
      <a href="https://github.com/giovannidad/L5r-character-manager" target="_blank" rel="noopener">Codice su GitHub</a> ·
      <a href="https://www.giovannidaddabbo.com" target="_blank" rel="noopener">giovannidaddabbo.com</a>
    </p>
    <p class="version">versione ${VERSION}</p>
    <p class="version">Progetto amatoriale non ufficiale. La Leggenda dei Cinque Anelli appartiene ai rispettivi titolari.</p>
  </footer>`;
}

// ---------- wizard ----------
function ringBar(r) {
  return `<div class="rings">${RINGS.map((n) => `<span class="ring ${n.toLowerCase()}"><b>${r.rings[n]}</b>${n}</span>`).join('')}</div>`;
}

function redirects(r, stepId) {
  const stepOf = { clan: 'clan', family: 'family', school: 'school', q4: 'q4', q7: 'q7', q8: 'q8', q13: 'q13', q17: 'q17', q18: 'q18' };
  return r.pending.filter((p) => stepOf[p.step] === stepId).map((p) => {
    const bag = p.kind === 'ring' ? r.rings : r.skills;
    const free = Object.keys(bag).filter((k) => k !== p.blocked && (bag[k] < CAP || k === p.chosen));
    return `<div class="warn"><p><b>${esc(p.blocked)}</b> è già al massimo (${CAP}) in creazione: assegna il grado a ${p.kind === 'ring' ? 'un altro anello' : 'un’altra abilità'}.</p>
      ${select(`redirect.${p.key}`, free, p.chosen)}</div>`;
  }).join('');
}

function traitPicker(field, kinds, current) {
  const q = state.search.toLowerCase();
  const used = [state.ch.distinction, state.ch.passion, state.ch.adversity, state.ch.anxiety, state.ch.q13.trait];
  const list = TRAITS.filter((t) => kinds.includes(t.kind) && `${t.name} ${t.ring} ${t.types}`.toLowerCase().includes(q));
  const sel = getTrait(current);
  return `
    ${sel ? `<div class="chosen"><strong>${esc(sel.name)}</strong> <span class="meta">${sel.ring} · ${esc(sel.types)} · manuale p. ${sel.page}</span> ${detailBtn(sel.name, 'Dettaglio', 'link')}
      ${sel.name.includes('[') || sel.kind === 'ansieta' || sel.kind === 'passione' ? `<label class="field">Dettaglio (facoltativo)<input data-bind="notes.${esc(sel.name)}" value="${esc(state.ch.notes[sel.name] || '')}" placeholder="Chi, cosa, quale gruppo…"></label>` : ''}</div>` : ''}
    <input type="search" data-search placeholder="Cerca per nome, anello o tipologia" value="${esc(state.search)}">
    <div class="grid compact">${list.map((t) => card({ act: `trait:${field}`, val: t.name, on: current === t.name, title: t.name, meta: `${t.ring} · ${esc(t.types)} · p. ${t.page}`, disabled: current !== t.name && used.includes(t.name) })).join('') || '<p class="muted">Nessun risultato.</p>'}</div>`;
}

const STEP_VIEWS = {
  clan: (ch) => `<div class="grid">${Object.entries(CLANS).map(([name, c]) => card({ act: 'clan', val: name, on: ch.clan === name, title: name, meta: `+1 ${c.ring} · +1 ${c.skill} · Status ${c.status} · ${c.virtue}`, body: c.blurb })).join('')}</div>`,

  family: (ch) => {
    if (!ch.clan) return '<p class="warn">Scegli prima il clan.</p>';
    const f = getFamily(ch);
    return `<div class="grid">${FAMILIES[ch.clan].map((x) => card({ act: 'family', val: x.name, on: ch.family === x.name, title: x.name, meta: `+1 ${x.rings.join(' o ')} · +1 ${x.skills.join(', +1 ')}`, body: `Gloria ${x.glory} · ${x.koku} koku` })).join('')}</div>
    ${f ? `<h3>Anello di famiglia</h3><div class="chips">${f.rings.map((r) => chip('familyRing', r, `+1 ${r}`, ch.familyRing === r)).join('')}</div>` : ''}`;
  },

  school: (ch, r) => {
    if (!ch.clan) return '<p class="warn">Scegli prima il clan.</p>';
    const school = getSchool(ch);
    const list = SCHOOLS.filter((s) => state.allSchools || s.clan === ch.clan || s.clan === null);
    let html = `<label class="check"><input type="checkbox" data-bind="ui.allSchools" ${state.allSchools ? 'checked' : ''}> Mostra le scuole di altri clan (serve il permesso del GM)</label>
    <div class="grid">${list.map((s) => card({ act: 'school', val: s.name, on: ch.school === s.name, title: s.name, meta: `${s.roles.join(' / ')} · ${s.rings === 'any2' ? '+1 a due anelli' : s.rings.map((x) => `+1 ${x}`).join(', ')} · Onore ${s.honor} · p. ${s.page}`, body: s.femaleOnly ? 'Solo donne della famiglia Utaku.' : '' })).join('')}</div>`;
    if (!school) return html;
    html += `<div id="school-detail"><h3>${esc(school.ability[0])}</h3><p>${esc(school.ability[1])}</p>`;
    if (school.rings === 'any2') {
      html += `<h3>Anelli di scuola (due diversi)</h3><div class="chips">${RINGS.map((x) => chip('anyRing', x, `+1 ${x}`, ch.schoolRings.includes(x), !ch.schoolRings.includes(x) && ch.schoolRings.length >= 2)).join('')}</div>`;
    }
    html += `<h3>Abilità di partenza <span class="count">${ch.schoolSkills.length}/${school.n}</span></h3>
      <div class="chips">${school.skills.map((s) => chip('schoolSkill', s, `${s} (${r.skills[s]})`, ch.schoolSkills.includes(s), !ch.schoolSkills.includes(s) && ch.schoolSkills.length >= school.n)).join('')}</div>
      <h3>Tecniche di partenza</h3>`;
    school.tech.forEach((g, gi) => {
      const fixed = g.pick === g.from.length;
      const have = ch.tech[gi] || [];
      html += `<p class="label">${g.category}${fixed ? '' : ` — scegline ${g.pick}`}</p><div class="chips">${g.from.map((n) => (fixed ? detailBtn(n, `${esc(n)} ⓘ`, 'chip fixed') : chip(`tech:${gi}`, n, n, have.includes(n)))).join('')}</div>`;
      if (!fixed && have.length) html += `<p class="meta">Dettaglio: ${have.map((n) => detailBtn(n, esc(n), 'link')).join(' · ')}</p>`;
    });
    if (school.tattoo) {
      html += `<h3>Primo tatuaggio mistico</h3><div class="row">
        <label class="field">Disegno<input data-bind="tattooDesign" value="${esc(ch.tattooDesign)}" placeholder="Es. Tigre, Loto, Montagna"></label>
        <label class="field">Kihō collegato ${select('tattooKiho', tattooOptions().filter((k) => !(ch.tech[0] || []).includes(k)), ch.tattooKiho)}</label></div>`;
    }
    if (school.bonusSkill) html += `<h3>Abilità bonus del curriculum</h3>${select('bonusSkill', school.bonusSkill, ch.bonusSkill)}`;
    html += `<h3>Dotazione di partenza</h3><ul class="outfit">${school.outfit.map((e, i) => `<li>${outfitRow(ch, e, i)}</li>`).join('')}</ul></div>`;
    return html;
  },

  q4: (ch, r) => `<div class="grid">${Q4.map((o) => card({ act: 'q4', val: o.ring, on: ch.q4 === o.ring, title: o.label, meta: `+1 ${o.ring} (ora ${r.rings[o.ring]})`, disabled: ch.q4 !== o.ring && r.rings[o.ring] >= CAP })).join('')}</div>`,

  q5: () => textField('lord', 'Il signore', 'Nome, ruolo nel clan, carattere', true) + textField('giri', 'Giri (il dovere)', 'In che modo lo servi?', true),
  q6: () => textField('ninjo', 'Ninjō (il desiderio)', 'Un obiettivo personale che possa entrare in conflitto col giri', true),

  q7: (ch, r) => `<div class="grid">
      ${card({ act: 'q7', val: 'loyal', on: ch.q7.mode === 'loyal', title: 'Crede fermamente nel clan', meta: '+5 Gloria' })}
      ${card({ act: 'q7', val: 'rebel', on: ch.q7.mode === 'rebel', title: 'Disapprova e ha sfidato il clan', meta: '+1 a un’abilità a 0' })}</div>
    ${ch.q7.mode === 'rebel' ? `<label class="field">Abilità ${select('q7.skill', SKILLS.filter((s) => r.skills[s] === 0 || s === ch.q7.skill), ch.q7.skill)}</label>` : ''}
    ${textField('q7', 'Perché?', 'Note facoltative')}`,

  q8: (ch) => `<div class="grid">
      ${card({ act: 'q8', val: 'orthodox', on: ch.q8.mode === 'orthodox', title: 'Segue l’interpretazione ortodossa', meta: '+10 Onore' })}
      ${card({ act: 'q8', val: 'divergent', on: ch.q8.mode === 'divergent', title: 'Si dissocia dalle convinzioni comuni', meta: '+1 a un’abilità poco onorevole' })}</div>
    ${ch.q8.mode === 'divergent' ? `<label class="field">Abilità ${select('q8.skill', Q8_SKILLS, ch.q8.skill)}</label>` : ''}
    ${textField('q8', 'Quali eventi hanno formato questa convinzione?', 'Note facoltative')}`,

  q9: (ch) => textField('q9', 'Il traguardo', 'Un torneo vinto, un’opera ammirata…') + traitPicker('distinction', ['distinzione'], ch.distinction),
  q10: (ch) => traitPicker('adversity', ['avversita'], ch.adversity),
  q11: (ch) => traitPicker('passion', ['passione'], ch.passion),
  q12: (ch) => traitPicker('anxiety', ['ansieta'], ch.anxiety),

  q13: (ch) => `${textField('mentor', 'Il mentore e la vostra relazione', 'Nome e natura del rapporto', true)}
    <div class="grid">
      ${card({ act: 'q13', val: 'adv', on: ch.q13.mode === 'adv', title: 'Un vantaggio', meta: 'Distinzione o passione' })}
      ${card({ act: 'q13', val: 'dis', on: ch.q13.mode === 'dis', title: 'Uno svantaggio e un’abilità', meta: 'Avversità o ansietà, +1 abilità' })}</div>
    ${ch.q13.mode === 'dis' ? `<label class="field">Abilità appresa ${select('q13.skill', SKILLS, ch.q13.skill)}</label>` : ''}
    ${ch.q13.mode ? traitPicker('q13', ch.q13.mode === 'adv' ? ['distinzione', 'passione'] : ['avversita', 'ansieta'], ch.q13.trait) : ''}`,

  q14: () => textField('q14', 'Aspetto, abitudini e l’oggetto decorativo che porta sempre', '', true),
  q15: () => textField('q15', 'Come si manifesta la tensione', 'Un gesto, un modo di dire, un tic', true),
  q16: (ch) => `${textField('q16', 'Relazioni, alleanze, rancori', '', true)}
    <label class="field">Oggetto ricevuto (rarità 7 o inferiore) ${select('q16Item', itemsUpTo(7), ch.q16Item)}</label>`,
  q17: (ch, r) => `${textField('q17', 'Il rapporto con i genitori', 'Approvano il suo interesse? Perché?', true)}
    <label class="field">Abilità coltivata (deve essere a 0) ${select('q17Skill', SKILLS.filter((s) => r.skills[s] === 0 || s === ch.q17Skill), ch.q17Skill)}</label>`,

  q18: (ch, r) => {
    const h = ch.heritage;
    let html = `<p>Tira due volte sulla tabella Eredità del Samurai e scegli un risultato. ${h.rolls.length ? '' : ''}</p>
      <div class="actions">${btn('roll18', h.rolls.length ? '🎲 Ritira' : '🎲 Tira i due d10', 'class="primary"')}</div>
      <div class="grid">${h.rolls.map((n, i) => { const x = HERITAGE[n - 1]; const mods = [x.glory && `Gloria ${x.glory > 0 ? '+' : ''}${x.glory}`, x.honor && `Onore ${x.honor > 0 ? '+' : ''}${x.honor}`, x.status && `Status +${x.status}`].filter(Boolean).join(' · '); return card({ act: 'pick18', val: i, on: h.pick === i, title: `${n}. ${x.name}`, meta: mods, body: x.text }); }).join('')}</div>
      <details><summary>Scelta libera (se il GM lo permette)</summary>${select('ui.freeHeritage', HERITAGE.map((x) => [x.n, `${x.n}. ${x.name}`]), '')}</details>`;
    const x = getHeritage(ch);
    if (!x) return html;
    const needsDie = x.table || x.kind === 'heirloom' || x.kind === 'lost';
    if (needsDie) {
      const out = h.sub ? (x.table ? tableLookup(x.table, h.sub) : tableLookup(HERITAGE_ITEM_TYPES, h.sub)) : '';
      html += `<h3>Secondo tiro</h3><div class="actions">${btn('rollsub', h.sub ? `🎲 ${h.sub} → ${esc(out)}` : '🎲 Tira il d10')}</div>`;
    }
    if ((x.kind === 'heirloom' || x.kind === 'lost') && h.sub) {
      const sugg = h.sub <= 3 ? WEAPONS.map((w) => w.name) : h.sub <= 6 ? ARMOR.map((a) => a.name) : [];
      html += `<label class="field">${x.kind === 'lost' ? 'Cimelio perduto' : 'Cimelio di famiglia'}<input data-bind="heritage.item" value="${esc(h.item)}" list="sugg" placeholder="Nome dell’oggetto"></label>
        <datalist id="sugg">${sugg.map((s) => `<option value="${esc(s)}">`).join('')}</datalist>
        <div class="row">${[0, 1].map((i) => `<label class="field">Qualità ${i ? 'scelta dal GM' : 'scelta da te'} ${select(`heritage.qualities.${i}`, ITEM_QUALITIES, h.qualities[i] || '')}</label>`).join('')}</div>`;
    }
    if (x.kind === 'technique' && h.sub) html += `<label class="field">Tecnica di grado 1 ${select('heritage.technique', stolenTechniques(tableLookup(x.table, h.sub)).map((t) => t.name), h.technique)}</label>`;
    if (x.kind === 'unusual') {
      html += `<div class="chips">${chip('mode10', 'swap', 'Sposta un grado tra anelli', h.mode10 === 'swap')}${chip('mode10', 'item', 'Ricevi un oggetto', h.mode10 === 'item')}</div>`;
      if (h.mode10 === 'swap') html += `<div class="row"><label class="field">Riduci ${select('heritage.down', RINGS, h.down)}</label><label class="field">Aumenta ${select('heritage.up', RINGS, h.up)}</label></div>`;
      if (h.mode10 === 'item') html += `<label class="field">Oggetto (rarità ≤ 6) ${select('heritage.item', itemsUpTo(6), h.item)}</label>`;
    }
    return html + textField('heritage', 'La storia di questo antenato', 'Note facoltative');
  },

  q19: (ch) => `<div class="chips">${chip('gender', 'f', 'Donna', ch.gender === 'f')}${chip('gender', 'm', 'Uomo', ch.gender === 'm')}</div>
    <div class="row"><label class="field">Cognome<input data-bind="familyName" value="${esc(ch.familyName || ch.family.replace('Ordine ', ''))}" autocomplete="off"></label>
    <label class="field">Nome proprio<input data-bind="name" value="${esc(ch.name)}" autocomplete="off"></label></div>
    ${textField('ancestor', 'In onore di chi è stato scelto il nome?', '')}`,

  q20: () => textField('q20', 'La morte che immagini per lui', '', true),
};

function outfitRow(ch, e, i) {
  if (typeof e === 'string') return esc(e);
  const st = ch.out[i] || {};
  const label = (o) => [o].flat().map((p) => (typeof p === 'string' ? p : `${p.n > 1 ? `${p.n} armi` : 'un’arma'} di rarità ≤ ${p.anyWeapon}`)).join(' + ');
  let html = '';
  let parts = [e];
  if (e.choose) {
    html += `<div class="chips">${e.choose.map((o, k) => chip(`out:${i}`, k, label(o), st.opt === k)).join('')}</div>`;
    parts = st.opt === undefined ? [] : [e.choose[st.opt]].flat();
  }
  for (const p of parts) {
    if (typeof p === 'string') continue;
    const list = p.anyWeapon ? weaponsUpTo(p.anyWeapon) : itemsUpTo(p.anyItem);
    for (let k = 0; k < p.n; k++) {
      html += `<label class="field">${p.anyWeapon ? 'Arma' : 'Oggetto'} a scelta (rarità ≤ ${p.anyWeapon || p.anyItem}) ${select(`out.${i}.picks.${k}`, list, st.picks?.[k] || '')}</label>`;
    }
  }
  return html;
}

function viewWizard() {
  const ch = state.ch;
  const r = compute(ch);
  const [id, short, question] = STEPS[state.step];
  const bad = new Set(r.issues.map((x) => x.step));
  const mine = r.issues.filter((x) => x.step === id);
  // Le domande solo narrative risultano fatte quando c'è un testo.
  const optional = { q5: ['lord', 'giri'], q6: ['ninjo'], q14: ['q14'], q15: ['q15'], q20: ['q20'] };
  const stepState = (sid) => (bad.has(sid) || (optional[sid] && !optional[sid].some((k) => ch.texts[k])) ? 'todo' : 'done');
  return `
  <header class="top">
    ${ringBar(r)}
    <nav class="steps" aria-label="Domande">${STEPS.map(([sid, label], i) => `<button type="button" data-act="goto" data-val="${i}" class="${i === state.step ? 'on' : ''} ${stepState(sid)}" title="${esc(label)}">${i + 1}</button>`).join('')}</nav>
  </header>
  <section class="step">
    <p class="kicker">${esc(short)}</p>
    <h2>${esc(question)}</h2>
    ${redirects(r, id)}
    ${STEP_VIEWS[id](ch, r)}
    ${mine.length ? `<p class="hint">${mine.map((m) => esc(m.msg)).join('<br>')}</p>` : ''}
  </section>
  <footer class="bottom">
    ${btn('prev', 'Indietro', state.step === 0 ? 'disabled' : '')}
    ${btn('dice', '🎲 Caso', 'title="Scegli a caso questa risposta"')}
    ${btn('next', state.step === 19 ? 'Scheda' : 'Avanti', 'class="primary"')}
  </footer>`;
}

// ---------- scheda ----------
const detailBtn = (name, label, cls) => `<button type="button" class="${cls}" data-act="detail" data-val="${esc(name)}">${label}</button>`;
// meta è già HTML: chi chiama ne protegge le parti libere.
const detailRow = (name, meta) => `<li>${detailBtn(name, `<b>${esc(name)}</b><span class="meta">${meta}</span>`, 'row-detail')}</li>`;

function viewSheet() {
  const ch = state.ch;
  const r = compute(ch);
  const school = getSchool(ch);
  const heritage = getHeritage(ch);
  const roles = school?.roles.join(' / ') || '';
  const counts = r.equipment.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  const weapons = WEAPONS.filter((w) => r.equipment.some((e) => e === w.name || e.startsWith(`${w.name} (`)));
  const armors = ARMOR.filter((a) => r.equipment.some((e) => e === a.name || e.startsWith(`${a.name} (`)));
  const story = [
    ['Signore', 'lord'], ['Giri', 'giri'], ['Ninjō', 'ninjo'], ['Rapporto col clan', 'q7'], ['Bushidō', 'q8'], ['Traguardo', 'q9'],
    ['Mentore', 'mentor'], ['Primo sguardo', 'q14'], ['Sotto stress', 'q15'], ['Relazioni', 'q16'], ['Genitori', 'q17'],
    ['Nome in onore di', 'ancestor'], ['Antenato', 'heritage'], ['Morte', 'q20'],
  ].filter(([, k]) => ch.texts[k]);
  const stat = (label, v) => `<div class="stat"><b>${v}</b><span>${label}</span></div>`;
  return `
  <article class="sheet">
    <header class="sheet-head">
      <p class="kicker">${esc([ch.clan && `Clan ${ch.clan}`, ch.family && `Famiglia ${ch.family}`].filter(Boolean).join(' · '))}</p>
      <h1>${esc(displayName(ch))}</h1>
      <p class="meta">${esc(school?.name || 'Nessuna scuola')}${roles ? ` · ${roles}` : ''} · Grado 1${ch.gender ? ` · ${ch.gender === 'f' ? 'Donna' : 'Uomo'}` : ''}</p>
    </header>
    ${r.issues.length ? `<div class="warn noprint"><b>Scheda incompleta</b><ul>${r.issues.map((x) => `<li><button type="button" class="link" data-act="fix" data-val="${x.step}">${esc(x.msg)}</button></li>`).join('')}</ul>${btn('complete', '🎲 Completa a caso il resto')}</div>` : ''}
    <section class="portrait noprint">
      ${isPortrait(ch.portrait) ? `<img src="${ch.portrait}" alt="Ritratto di ${esc(displayName(ch))}">` : '<p class="meta">Aggiungi un ritratto: diventa la copertina del fascicolo.</p>'}
      <div class="actions">
        <label class="button">${isPortrait(ch.portrait) ? 'Cambia ritratto' : 'Scegli ritratto'}<input type="file" accept="image/*" data-portrait hidden></label>
        ${isPortrait(ch.portrait) ? btn('portrait-remove', 'Rimuovi') : ''}
      </div>
      <label class="field">Nome in kanji (copertina del fascicolo)
        <input data-bind="kanji" value="${esc(ch.kanji || '')}" placeholder="${esc(suggestKanji(ch) || 'per esempio 武士')}" maxlength="12" lang="ja"></label>
    </section>
    ${ringBar(r)}
    <div class="stats">${Object.entries(r.derived).map(([k, v]) => stat(k, v)).join('')}</div>
    <div class="stats">${stat('Onore', r.honor)}${stat('Gloria', r.glory)}${stat('Status', r.status)}${stat('Koku', r.koku)}</div>

    <section><h3>Abilità</h3><div class="skills">${Object.entries(SKILL_GROUPS).map(([g, list]) => `<div><h4>${g}</h4><ul>${list.map((s) => `<li class="${r.skills[s] ? '' : 'zero'}"><span>${s}</span><b>${r.skills[s]}</b></li>`).join('')}</ul></div>`).join('')}</div></section>

    ${school ? `<section><h3>Capacità di scuola</h3><p><b>${esc(school.ability[0])}.</b> ${esc(school.ability[1])} <span class="meta">p. ${school.page}</span></p>
      <p class="meta">Tecniche accessibili: ${school.types.join(', ')}${ch.bonusSkill ? ` · Abilità bonus: ${esc(ch.bonusSkill)}` : ''}${ch.tattooDesign && school.tattoo ? ` · Tatuaggio: ${esc(ch.tattooDesign)} (${esc(ch.tattooKiho)})` : ''}</p></section>` : ''}

    <section><h3>Tecniche</h3><ul class="list">${r.techniques.map((t) => detailRow(t.name, `${t.category}${t.rank ? ` · grado ${t.rank}` : ''}${t.page ? ` · p. ${t.page}` : ''} · ${t.source}`)).join('')}</ul></section>

    <section><h3>Vantaggi e svantaggi</h3><ul class="list">${r.traits.map((t) => detailRow(t.name, `${({ distinzione: 'Distinzione', passione: 'Passione', avversita: 'Avversità', ansieta: 'Ansietà' })[t.kind]} · ${t.ring} · ${esc(t.types)} · p. ${t.page}${t.note ? ` — ${esc(t.note)}` : ''}`)).join('')}</ul></section>

    <section><h3>Equipaggiamento</h3>
      ${weapons.length ? `<div class="scroll"><table><thead><tr><th>Arma</th><th>Abilità</th><th>Raggio</th><th>Danni</th><th>Letalità</th><th>Impugnatura</th><th>Qualità</th></tr></thead><tbody>${weapons.map((w) => `<tr><td>${w.name}</td><td>${w.skill}</td><td>${w.range}</td><td>${w.dmg}</td><td>${w.dls}</td><td>${w.grip}</td><td>${w.qualities}</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${armors.length ? `<div class="scroll"><table><thead><tr><th>Veste / armatura</th><th>Resistenza</th><th>Qualità</th></tr></thead><tbody>${armors.map((a) => `<tr><td>${a.name}</td><td>${a.resist}</td><td>${a.qualities}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <p>${[...counts].map(([x, n]) => esc(n > 1 ? `${x} ×${n}` : x)).join(' · ')}</p>
      ${heritage?.kind === 'lost' && ch.heritage.item ? `<p class="meta">Cimelio perduto: ${esc(ch.heritage.item)} (${esc(ch.heritage.qualities.join(', '))})</p>` : ''}
    </section>

    ${heritage ? `<section><h3>Eredità</h3><p><b>${esc(heritage.name)}.</b> ${esc(heritage.text)}</p></section>` : ''}
    ${story.length ? `<section><h3>Storia e personalità</h3><dl>${story.map(([l, k]) => `<dt>${l}</dt><dd>${esc(ch.texts[k])}</dd>`).join('')}</dl></section>` : ''}
  </article>
  <div class="actions noprint">
    ${btn('dice-open', '🎲 Tira i dadi', `data-val="${esc(ch.id)}"`)}
    ${btn('powers-open', 'Schede dei poteri', `data-val="${esc(ch.id)}"`)}
    ${btn('pdf', 'Salva PDF', 'class="primary"')}
    ${btn('export', 'Esporta JSON')}
    ${btn('duplicate', 'Duplica')}
    ${btn('delete', 'Elimina', 'class="danger"')}
  </div>`;
}

// ---------- render ----------
function render({ keepScroll = true } = {}) {
  const y = window.scrollY;
  const nav = $app.querySelector('.steps');
  const navX = nav?.scrollLeft || 0;
  $app.innerHTML = { home: viewHome, wizard: viewWizard, sheet: viewSheet, dice: roller.view, powers: cards.view }[state.view]();
  $app.dataset.view = state.view;
  renderBar();
  if (state.view === 'dice') roller.animate($app);
  const newNav = $app.querySelector('.steps');
  if (newNav) {
    newNav.scrollLeft = navX;
    const on = newNav.querySelector('.on');
    if (on && (on.offsetLeft < newNav.scrollLeft || on.offsetLeft > newNav.scrollLeft + newNav.clientWidth - 48)) newNav.scrollLeft = on.offsetLeft - newNav.clientWidth / 2;
  }
  window.scrollTo(0, keepScroll ? y : 0);
}

function save() {
  if (state.ch) store.put(state.ch);
}
// ---------- barra e cronologia ----------
// Ogni schermata è una voce della cronologia: così funzionano anche i gesti "indietro" del telefono.
const $bar = document.getElementById('bar');
let at = history.state?.n || 0; // posizione corrente
let last = at; // ultima posizione raggiungibile con "avanti"

const TITLES = { home: 'L5R Character Manager', dice: 'Dadi', powers: 'Schede dei poteri' };

function renderBar() {
  if (!$bar) return;
  const title = state.view === 'sheet' ? displayName(state.ch) : state.view === 'wizard' ? `Passo ${state.step + 1}/20` : TITLES[state.view];
  $bar.innerHTML = headerHtml({ view: state.view, title, id: state.ch?.id, canBack: at > 0, canForward: at < last, hasCharacters: store.all().length > 0 });
}

const ownsCharacter = (view) => view === 'sheet' || view === 'wizard';
const entry = () => ({ n: at, view: state.view, id: ownsCharacter(state.view) ? state.ch.id : null, step: state.view === 'wizard' ? state.step : 0 });
const url = () => (state.view === 'home' ? '#' : ownsCharacter(state.view) ? `#${state.view}/${state.ch.id}` : `#${state.view}`);

/** Registra la schermata attuale nella cronologia (senza doppioni) e la disegna. */
function show() {
  const now = entry();
  const before = history.state;
  if (before && before.view === now.view && before.id === now.id && before.step === now.step) history.replaceState(now, '', url());
  else {
    at += 1;
    last = at;
    history.pushState({ ...now, n: at }, '', url());
  }
  render({ keepScroll: false });
}

function go(view, step = state.step) {
  state.view = view;
  state.step = step;
  state.search = '';
  show();
}

function restore(saved) {
  document.getElementById('detail')?.remove();
  if (!saved) return;
  at = saved.n;
  const ch = saved.id && store.get(saved.id);
  if (ownsCharacter(saved.view) && !ch) state.view = 'home'; // personaggio eliminato
  else {
    state.view = saved.view;
    state.step = saved.step;
    if (ch) state.ch = ch;
  }
  state.search = '';
  render({ keepScroll: false });
}

// ---------- modifiche allo stato ----------
/** Cambiare una scelta "a monte" azzera quelle che ne dipendono. */
function setClan(ch, clan) {
  if (ch.clan === clan) return;
  Object.assign(ch, { clan, family: '', familyRing: '', familyName: '', redirect: {} });
  if (getSchool(ch)?.clan !== null && !state.allSchools) setSchool(ch, '');
}
function setSchool(ch, school) {
  if (ch.school === school) return;
  Object.assign(ch, { school, schoolRings: [], schoolSkills: [], tech: {}, out: {}, tattooKiho: '', tattooDesign: '', bonusSkill: '', redirect: {} });
}
const toggle = (list, v, max) => (list.includes(v) ? list.filter((x) => x !== v) : max === 1 ? [v] : list.length < max ? [...list, v] : list);

function setPath(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  let o = obj;
  for (const k of keys) o = o[k] ??= {};
  o[last] = value;
}

/** Cancella le risposte di un passo, così il dado può rigenerarle. */
function clearStep(ch, id) {
  const texts = { q5: ['lord', 'giri'], q6: ['ninjo'], q13: ['mentor'], q14: ['q14'], q15: ['q15'], q16: ['q16'], q17: ['q17'], q19: ['ancestor'], q20: ['q20'] };
  (texts[id] || []).forEach((k) => delete ch.texts[k]);
  if (id === 'clan') { ch.clan = ''; setSchool(ch, ''); ch.family = ''; ch.familyRing = ''; ch.familyName = ''; }
  if (id === 'family') { ch.family = ''; ch.familyRing = ''; ch.familyName = ''; }
  if (id === 'school') setSchool(ch, '');
  if (id === 'q4') ch.q4 = '';
  if (id === 'q7') ch.q7 = { mode: '', skill: '' };
  if (id === 'q8') ch.q8 = { mode: '', skill: '' };
  if (id === 'q9') ch.distinction = '';
  if (id === 'q10') ch.adversity = '';
  if (id === 'q11') ch.passion = '';
  if (id === 'q12') ch.anxiety = '';
  if (id === 'q13') ch.q13 = { mode: '', trait: '', skill: '' };
  if (id === 'q16') ch.q16Item = '';
  if (id === 'q17') ch.q17Skill = '';
  if (id === 'q18') ch.heritage = newCharacter().heritage;
  if (id === 'q19') { ch.name = ''; ch.familyName = ''; }
  Object.keys(ch.redirect).filter((k) => k.startsWith(`${id}.`)).forEach((k) => delete ch.redirect[k]);
}

function rollStep(ch, id) {
  clearStep(ch, id);
  if (id !== 'clan' && !ch.clan) FILLERS.clan(ch, Math.random, {});
  if (['family', 'q5', 'q19'].includes(id) && !ch.school) FILLERS.school(ch, Math.random, {});
  if (id === 'q19') { FILLERS.gender(ch, Math.random, {}); if (!ch.family) FILLERS.family(ch, Math.random); }
  FILLERS[id](ch, Math.random, {});
  resolveRedirects(ch);
}

const d10 = () => 1 + Math.floor(Math.random() * 10);
const resetHeritageDetails = (h) => Object.assign(h, { sub: null, item: '', qualities: [], technique: '', mode10: '', down: '', up: '' });

function download(name, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const actions = {
  detail: (name, ch) => showDetail((ch && texts.powers(compute(ch), null).find((p) => p.name === name)) || texts.byName(name) || { name, meta: '', paras: null }),
  'new-guided': () => { state.ch = newCharacter(); state.allSchools = false; save(); go('wizard', 0); },
  'new-random': () => {
    const ch = newCharacter();
    if (state.opts.clan) ch.clan = state.opts.clan;
    fillMissing(ch, state.opts);
    state.ch = ch; save(); go('sheet');
  },
  open: (v) => { state.ch = store.get(v); state.allSchools = false; if (state.ch) go('sheet'); },
  home: () => go('home'),
  sheet: () => go('sheet'),
  edit: () => go('wizard', 0),
  fix: (v) => go('wizard', Math.max(0, STEPS.findIndex(([id]) => id === v))),
  goto: (v) => go('wizard', Number(v)),
  prev: () => go('wizard', Math.max(0, state.step - 1)),
  next: () => (state.step >= STEPS.length - 1 ? go('sheet') : go('wizard', state.step + 1)),
  dice: (_, ch) => rollStep(ch, STEPS[state.step][0]),
  complete: (_, ch) => { fillMissing(ch, { gender: ch.gender }); },
  suggest: (key, ch) => {
    const role = getSchool(ch)?.roles[0] || 'Bushi';
    const list = key === 'giri' ? PROMPTS.giri[role] : PROMPTS[key];
    const others = list.filter((x) => x !== ch.texts[key]);
    ch.texts[key] = others[Math.floor(Math.random() * others.length)];
  },
  clan: (v, ch) => setClan(ch, v),
  family: (v, ch) => { if (ch.family !== v) { ch.family = v; ch.familyRing = ''; ch.familyName = ''; delete ch.redirect['family.ring']; } },
  familyRing: (v, ch) => { ch.familyRing = v; },
  school: (v, ch) => { setSchool(ch, v); if (getSchool(ch).femaleOnly) ch.gender = 'f'; requestAnimationFrame(() => document.getElementById('school-detail')?.scrollIntoView({ behavior: 'smooth' })); },
  anyRing: (v, ch) => { ch.schoolRings = toggle(ch.schoolRings, v, 2); },
  schoolSkill: (v, ch) => { ch.schoolSkills = toggle(ch.schoolSkills, v, getSchool(ch).n); },
  tech: (v, ch, gi) => { const g = getSchool(ch).tech[gi]; ch.tech[gi] = toggle(ch.tech[gi] || [], v, g.pick); if (ch.tech[gi].includes(ch.tattooKiho)) ch.tattooKiho = ''; },
  out: (v, ch, i) => { ch.out[i] = { opt: Number(v), picks: [] }; },
  q4: (v, ch) => { ch.q4 = v; },
  q7: (v, ch) => { ch.q7 = { mode: v, skill: '' }; delete ch.redirect['q7.skill']; },
  q8: (v, ch) => { ch.q8 = { mode: v, skill: '' }; delete ch.redirect['q8.skill']; },
  q13: (v, ch) => { if (ch.q13.mode !== v) ch.q13 = { mode: v, trait: '', skill: '' }; },
  trait: (v, ch, field) => {
    if (field === 'q13') ch.q13.trait = v; else ch[field] = v;
    ch.notes[v] ||= traitNote(Math.random, v);
  },
  gender: (v, ch) => { ch.gender = v; },
  roll18: (_, ch) => { ch.heritage.rolls = [d10(), d10()]; ch.heritage.pick = null; resetHeritageDetails(ch.heritage); },
  pick18: (v, ch) => { if (ch.heritage.pick !== Number(v)) { ch.heritage.pick = Number(v); resetHeritageDetails(ch.heritage); } },
  rollsub: (_, ch) => { resetHeritageDetails(ch.heritage); ch.heritage.sub = d10(); },
  mode10: (v, ch) => { Object.assign(ch.heritage, { mode10: v, item: '', down: '', up: '' }); },
  pdf: async (_, ch) => {
    const style = await choosePdfStyle(undefined, { booklet: true });
    if (style) await savePdfSheet(ch, style, displayName(ch));
  },
  print: async (_, ch) => {
    const style = await choosePdfStyle('Quale scheda vuoi stampare?', { booklet: true });
    if (style) await printSheet(ch, style);
  },
  news: () => showChanges(),
  'portrait-remove': (_, ch) => { ch.portrait = ''; },
  back: () => history.back(),
  forward: () => history.forward(),
  'powers-open': (v) => { cards.openFor(v); go('powers'); },
  powers: (_, ch, arg) => { cards.act(arg); if (arg !== 'pdf') render(); },
  'dice-open': (v) => { roller.openFor(v); go('dice'); },
  dice: (v, _, arg) => { roller.act(arg, v); render(); },
  export: (_, ch) => download(`${displayName(ch).replace(/\s+/g, '-')}.json`, [ch]),
  'export-one': (v) => { const c = store.get(v); if (c) actions.export(null, c); },
  'export-all': () => download('l5r-personaggi.json', store.all()),
  duplicate: (_, ch) => { state.ch = { ...structuredClone(ch), id: String(Date.now()), name: `${ch.name} (copia)` }; save(); go('sheet'); },
  delete: (_, ch) => {
    if (!confirm(`Eliminare definitivamente ${displayName(ch)}?`)) return;
    store.remove(ch.id); state.ch = null; go('home');
  },
};

// Azioni che cambiano vista o non toccano il personaggio: si gestiscono da sole.
const SELF_RENDERING = new Set(['detail', 'new-guided', 'new-random', 'open', 'home', 'sheet', 'edit', 'fix', 'goto', 'prev', 'next', 'duplicate', 'delete', 'pdf', 'print', 'export', 'export-one', 'export-all', 'dice', 'dice-open', 'powers', 'powers-open', 'back', 'forward', 'news']);

function onClick(ev) {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const [name, arg] = el.dataset.act.split(':');
  actions[name](el.dataset.val, state.ch, arg);
  if (!SELF_RENDERING.has(name)) { save(); render(); }
}
$app.addEventListener('click', onClick);
$bar?.addEventListener('click', (ev) => {
  const menu = $bar.querySelector('.menu');
  if (ev.target.closest('[data-act], a')) menu?.removeAttribute('open'); // il comando scelto chiude il menu
  onClick(ev);
});
// un tocco fuori dal menu lo chiude
document.addEventListener?.('click', (ev) => {
  const menu = $bar?.querySelector('.menu[open]');
  if (menu && !menu.contains(ev.target)) menu.removeAttribute('open');
});

// I campi di testo salvano mentre si scrive, senza ridisegnare (per non perdere il cursore).
$app.addEventListener('input', (ev) => {
  const el = ev.target;
  if (el.dataset.powersSearch !== undefined) {
    const pos = el.selectionStart;
    cards.set('search', el.value);
    render();
    const again = $app.querySelector('[data-powers-search]');
    again.focus();
    again.setSelectionRange(pos, pos);
    return;
  }
  if (el.dataset.search !== undefined) {
    state.search = el.value;
    const pos = el.selectionStart;
    render();
    const again = $app.querySelector('[data-search]');
    again.focus();
    again.setSelectionRange(pos, pos);
    return;
  }
  if (!el.dataset.bind || el.tagName === 'SELECT' || el.type === 'checkbox') return;
  if (el.dataset.bind.startsWith('notes.')) state.ch.notes[el.dataset.bind.slice(6)] = el.value;
  else setPath(state.ch, el.dataset.bind, el.value);
  save();
});

$app.addEventListener('change', async (ev) => {
  const el = ev.target;
  if (el.dataset.import !== undefined) {
    try {
      const json = await el.files[0].text();
      if (isSymbolFile(json)) alert(`Caricati ${importSymbols(json)} simboli.`);
      else alert(texts.isTextFile(json) ? `Caricate ${texts.importTexts(json)} descrizioni.` : `Importati ${store.importJson(json)} personaggi.`);
    } catch (e) {
      alert(`Importazione non riuscita: ${e.message}`);
    }
    render();
    return;
  }
  if (el.dataset.portrait !== undefined && el.files[0]) {
    try {
      const previous = state.ch.portrait;
      state.ch.portrait = await readPortrait(el.files[0]);
      if (!store.put(state.ch)) { state.ch.portrait = previous; throw new Error('memoria del dispositivo piena'); }
    } catch (e) {
      alert(`Non posso usare questa immagine: ${e.message}`);
    }
    render();
    return;
  }
  const bind = el.dataset.bind;
  if (!bind) return;
  const value = el.type === 'checkbox' ? el.checked : el.value;
  if (bind.startsWith('opts.')) { setPath(state, bind, value); return; }
  if (bind.startsWith('powers.')) { cards.set(bind.slice(7), el.value); render(); return; }
  if (bind.startsWith('dice.')) { roller.set(bind.slice(5), value); render(); return; }
  if (bind === 'ui.allSchools') { state.allSchools = value; render(); return; }
  if (bind === 'ui.freeHeritage') {
    if (value) { state.ch.heritage.rolls = [Number(value)]; state.ch.heritage.pick = 0; resetHeritageDetails(state.ch.heritage); }
  } else if (bind.startsWith('redirect.')) state.ch.redirect[bind.slice(9)] = value;
  else if (el.tagName === 'SELECT') setPath(state.ch, bind, value);
  else return; // input e textarea: già salvati
  save();
  render();
});

// ---------- avvio ----------
const [, view, id] = location.hash.match(/^#(wizard|sheet|dice|powers)(?:\/(\w+))?$/) || [];
if (view === 'dice' || view === 'powers') state.view = view;
else if (view && (state.ch = store.get(id))) {
  state.view = view;
  state.step = history.state?.step || 0;
}
if (state.view === 'powers') cards.openFor('');
history.replaceState(entry(), '', url());
render();
window.addEventListener('popstate', (ev) => restore(ev.state));
// Stampa lanciata dal menu del browser: usa la scheda da stampa.
window.addEventListener('beforeprint', () => {
  if (state.view === 'sheet' && !document.getElementById('print')?.innerHTML) buildPrint(state.ch, 'stampa');
});
window.addEventListener('afterprint', () => { const p = document.getElementById('print'); if (p) p.innerHTML = ''; });
runSplash().then(announceUpdate);
