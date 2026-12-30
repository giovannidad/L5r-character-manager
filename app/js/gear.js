// Armi, armature ed effetti personali (cap. 5).
// Armi: [nome, abilità, raggio, danni, letalità, impugnature, qualità, rarità]
const W = [
  ['Bokken', 'Mischia', '1', 3, 3, '1 mano · 2 mani: Danni +2', 'Comune', 3],
  ['Chokutō', 'Mischia', '0–1', 4, 5, '1 mano', 'Affilato, Cerimoniale', 7],
  ['Dao', 'Mischia', '1', 3, 5, '1 mano', '—', 6],
  ['Gao', 'Mischia', '1', 4, 3, '1 mano', 'Intrappolante', 7],
  ['Jian', 'Mischia', '0–1', 4, 4, '1 mano · 2 mani: Letalità +1', '—', 7],
  ['Katana', 'Mischia', '1', 4, 5, '1 mano · 2 mani: Letalità +2', 'Affilato, Cerimoniale', 7],
  ['Nodachi', 'Mischia', '1–2', 5, 6, '2 mani', 'Affilato, Cerimoniale', 8],
  ['Scimitarra', 'Mischia', '1', 4, 5, '1 mano', 'Affilato, Durevole', 8],
  ['Wakizashi', 'Mischia', '0–1', 3, 5, '1 mano · 2 mani: Letalità +2', 'Affilato, Cerimoniale', 7],
  ['Zanbatō', 'Mischia', '1–2', 6, 7, '2 mani', 'Ingombrante, Militare', 8],
  ['Masakari', 'Mischia', '0–1', 3, 4, '1 mano · 2 mani: Letalità +2', 'Comune', 5],
  ['Ono', 'Mischia', '1–2', 5, 6, '2 mani', 'Militare', 7],
  ['Kiseru', 'Mischia', '0', 2, 2, '1 mano', 'Comune, Occultabile', 5],
  ['Martello', 'Mischia', '0–1', 5, 2, '1 mano · 2 mani: Danni +2', 'Comune', 4],
  ['Ōtsuchi', 'Mischia', '1', 8, 3, '2 mani', 'Ingombrante, Militare', 8],
  ['Randello', 'Mischia', '0–1', 5, 2, '1 mano · 2 mani: Danni +1', 'Comune', 1],
  ['Tetsubō', 'Mischia', '1–2', 7, 3, '2 mani', 'Durevole, Ingombrante, Militare', 5],
  ['Coltello', 'Mischia', '0', 2, 4, '1 mano · 2 mani: Letalità +2', 'Occultabile', 1],
  ['Jitte', 'Mischia', '0', 3, 2, '1 mano', 'Intrappolante, Occultabile', 5],
  ['Nunchaku', 'Mischia', '0–1', 4, 2, '1 mano · 2 mani: Intrappolante', '—', 6],
  ['Tessen', 'Mischia', '0–1', 4, 3, '1 mano', 'Cerimoniale, Occultabile', 7],
  ['Bisentō', 'Mischia', '2', 4, 6, '1 mano: Raggio 1 · 2 mani: Danni +2', 'Militare', 8],
  ['Bō', 'Mischia', '1–2', 6, 2, '2 mani', 'Comune', 2],
  ['Ji', 'Mischia', '2', 5, 2, '2 mani', 'Intrappolante, Militare', 6],
  ['Naginata', 'Mischia', '2', 6, 6, '2 mani', 'Affilato, Ingombrante, Militare', 8],
  ['Tridente', 'Mischia', '2', 4, 4, '2 mani', 'Intrappolante, Militare', 7],
  ['Yari', 'Mischia', '2', 5, 3, '2 mani', 'Militare', 3],
  ['Arco Equestre', 'Distanza', '2–4', 4, 5, '2 mani', 'Militare', 4],
  ['Daikyū', 'Distanza', '3–5', 6, 4, '2 mani', 'Militare', 6],
  ['Yumi', 'Distanza', '2–5', 5, 3, '2 mani', '—', 3],
  ['Oyumi', 'Distanza', '2–5', 7, 3, '2 mani', 'Militare, Ricaricabile', 8],
  ['Cerbottana', 'Distanza', '2–3', 1, 2, '1 mano', 'Occultabile', 7],
  ['Kama', 'Mischia', '0–1', 3, 3, '1 mano', 'Occultabile', 4],
  ['Kusari-gama', 'Mischia', '0', 3, 3, '1 mano · 2 mani: Raggio 2–3', 'Intrappolante, Militare, Occultabile', 6],
  ['Shuriken', 'Mischia / Distanza', '0 (lancio 1–3)', 2, 4, '1 mano', 'Occultabile', 6],
];
export const WEAPONS = W.map(([name, skill, range, dmg, dls, grip, qualities, rarity]) => ({ name, skill, range, dmg, dls, grip, qualities, rarity }));

const A = [
  ['Abito Comune', 'Fisica 1', 'Comune', 1],
  ['Abito da Cerimonia', 'Fisica 1', 'Cerimoniale, Risplendente', 4],
  ['Veste Consacrata', 'Fisica 1, Soprannaturale 3', 'Cerimoniale', 7],
  ['Abito da Viaggio', 'Fisica 2', 'Comune, Discreto, Durevole', 2],
  ['Armatura Nascosta', 'Fisica 2', 'Occultabile', 4],
  ['Armatura Ashigaru', 'Fisica 3', 'Militare', 3],
  ['Armatura Laccata', 'Fisica 4', 'Cerimoniale, Ingombrante, Militare', 6],
  ['Armatura di Piastre', 'Fisica 5', 'Durevole, Ingombrante, Militare', 8],
];
export const ARMOR = A.map(([name, resist, qualities, rarity]) => ({ name, resist, qualities, rarity }));

export const EFFECTS = [
  ['Faretra con frecce', 1], ['Sacca da viaggio', 1], ['Bacchette', 1], ['Ombrello', 2],
  ['Aghi per tatuaggi', 3], ['Borsa dei medicinali', 4], ['Cote', 1], ['Dito di giada', 3],
  ['Grillo portafortuna', 4], ['Attrezzi da calligrafo', 3], ['Strumento musicale', 3],
  ['Omamori', 2], ['Diario', 2], ['Sigillo e timbro personale', 4],
].map(([name, rarity]) => ({ name, rarity }));

export const ALL_ITEMS = [...WEAPONS, ...ARMOR, ...EFFECTS];
export const ITEM_QUALITIES = ['Affilato', 'Cerimoniale', 'Comune', 'Danneggiato', 'Discreto', 'Durevole', 'Ingombrante', 'Intrappolante', 'Militare', 'Occultabile', 'Proibito', 'Ricaricabile', 'Risplendente', 'Sacrilego', 'Sacro'];
