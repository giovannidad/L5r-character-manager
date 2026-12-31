// Offline: l'app parte dalla cache. Un nuovo VERSION installa la versione nuova (vedi splash.js).
// VERSION e ASSETS sono generati da tools/release.py
const VERSION = '26bce704';
const ASSETS = [
  './',
  'fonts/LICENSE-rancho-apache.txt',
  'fonts/NOTICE.txt',
  'fonts/eb-garamond-400-latin-ext.woff2',
  'fonts/eb-garamond-400-latin.woff2',
  'fonts/eb-garamond-400i-latin-ext.woff2',
  'fonts/eb-garamond-400i-latin.woff2',
  'fonts/eb-garamond-600-latin-ext.woff2',
  'fonts/eb-garamond-600-latin.woff2',
  'fonts/fonts.css',
  'fonts/linux-biolinum-400.otf',
  'fonts/linux-biolinum-700.otf',
  'fonts/nunito-sans-400-latin-ext.woff2',
  'fonts/nunito-sans-400-latin.woff2',
  'fonts/nunito-sans-400i-latin-ext.woff2',
  'fonts/nunito-sans-400i-latin.woff2',
  'fonts/nunito-sans-800-latin-ext.woff2',
  'fonts/nunito-sans-800-latin.woff2',
  'fonts/quattrocento-700-latin-ext.woff2',
  'fonts/quattrocento-700-latin.woff2',
  'fonts/rancho-400-latin.woff2',
  'fonts/yuji-syuku-400-latin-ext.woff2',
  'fonts/yuji-syuku-400-latin.woff2',
  'fonts/yuji-syuku-kanji.woff2',
  'guida.html',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/logo.svg',
  'index.html',
  'js/booklet.js',
  'js/changes.js',
  'js/data-lists.js',
  'js/data.js',
  'js/defaults.js',
  'js/detail.js',
  'js/dice-gl.js',
  'js/dice-view.js',
  'js/dice.js',
  'js/dice3d.js',
  'js/emblems.js',
  'js/engine.js',
  'js/flavor.js',
  'js/gear.js',
  'js/header.js',
  'js/install.js',
  'js/kanji.js',
  'js/logo.js',
  'js/pdf-choice.js',
  'js/pdf-export.js',
  'js/portrait.js',
  'js/powers-view.js',
  'js/print.js',
  'js/random.js',
  'js/splash.js',
  'js/store.js',
  'js/summaries.js',
  'js/symbols.js',
  'js/texts.js',
  'js/ui.js',
  'js/util.js',
  'js/whats-new.js',
  'manifest.webmanifest',
  'print.css',
  'styles.css',
  'vendor/LICENSE-html2canvas.txt',
  'vendor/LICENSE-jspdf.txt',
  'vendor/html2canvas.min.js',
  'vendor/jspdf.umd.min.js',
  'js/version.js',
];
const CACHE = `l5r-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('l5r-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then((c) => c.match(e.request, { ignoreSearch: true }))
    .then((hit) => hit || fetch(e.request)));
});
