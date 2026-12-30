// Logo originale: un "mon" con i cinque anelli intrecciati dentro un cerchio a pennello.
// Le animazioni sono in styles.css e si attivano dentro un contenitore con classe .checking
const COLORS = ['#8f7cc0', '#d96a4a', '#4f97b8', '#7d9e54', '#e9dfc9']; // Vuoto in alto
const ORDER = [4, 1, 2, 3, 0];

export function logoSvg({ size = 160, title = 'L5R Character Manager', disc = true } = {}) {
  const rings = [0, 1, 2, 3, 4].map((i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const x = (100 + 33 * Math.cos(a)).toFixed(1);
    const y = (100 + 33 * Math.sin(a)).toFixed(1);
    return `<circle class="logo-ring" style="--i:${i}" cx="${x}" cy="${y}" r="27" pathLength="100" fill="none" stroke="${COLORS[ORDER[i]]}" stroke-width="6.5"/>`;
  }).join('');
  return `<svg class="logo" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
    ${disc ? '<circle cx="100" cy="100" r="96" fill="#1f1512"/>' : ''}
    <circle cx="100" cy="100" r="89" fill="none" stroke="#8e2323" stroke-width="7"/>
    <g class="logo-enso"><circle cx="100" cy="100" r="78" fill="none" stroke="#c9a45c" stroke-width="3.5" stroke-linecap="round" pathLength="100" stroke-dasharray="84 16" transform="rotate(-70 100 100)"/></g>
    ${rings}
    <circle class="logo-sun" cx="100" cy="100" r="10" fill="#c73a2e" stroke="#c9a45c" stroke-width="2"/>
  </svg>`;
}
