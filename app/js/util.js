// Funzioni comuni all'interfaccia e alle stampe.
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);
export const displayName = (c) => [c.familyName, c.name].filter(Boolean).join(' ') || 'Samurai senza nome';
