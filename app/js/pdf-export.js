// Crea il file PDF nell'app (pagine come immagini) e lo salva dove vuole l'utente.
import { buildPrint, buildPowers } from './print.js';
import { showBusy, askDestination } from './pdf-choice.js';

const loaded = {};
const script = (src) => (loaded[src] ??= new Promise((resolve, reject) => {
  const el = document.createElement('script');
  el.src = src;
  el.onload = resolve;
  el.onerror = () => { delete loaded[src]; reject(new Error(`Non riesco a caricare ${src}`)); };
  document.head.append(el);
}));
const libraries = () => Promise.all([script('vendor/jspdf.umd.min.js'), script('vendor/html2canvas.min.js')]);

const capture = (el) => window.html2canvas(el, {
  scale: 2, backgroundColor: '#ffffff', logging: false, windowWidth: 1200,
  ignoreElements: (node) => node.id === 'app' || node.id === 'bar',
});

const addImage = (pdf, canvas, x, y, width, height) => pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', x, y, width, height, undefined, 'FAST');

/** Punti (in pixel CSS) dove la scheda da stampa si può tagliare senza spezzare righe. */
function cutPoints(article) {
  const top = article.getBoundingClientRect().top;
  const y = (el) => el.getBoundingClientRect().top - top;
  const safe = [...article.querySelectorAll(':scope > *, tr, dl > div, .eco-notes .line, .pcard, .pcard p')]
    // mai subito dopo un titolo o dopo la riga d'intestazione di una tabella
    .filter((el) => el.previousElementSibling?.tagName !== 'H3' && !(el.tagName === 'TR' && el.rowIndex === 1)).map(y);
  const forced = [...article.querySelectorAll('.eco-powers:not(.only)')].map(y);
  return { safe, forced };
}

/** La scheda da stampa è un unico foglio lungo: lo divide in pagine A4 con 11 mm di margine. */
async function addFlowing(pdf, article) {
  const [width, height, margin] = [188, 275, 11];
  const { safe, forced } = cutPoints(article);
  const canvas = await capture(article);
  const ratio = canvas.width / article.offsetWidth; // pixel dell'immagine per pixel CSS
  const pageHeight = (canvas.width / width) * height;
  let start = 0;
  let first = true;
  while (start < canvas.height - 4) {
    const limit = start + pageHeight;
    let end = forced.map((v) => v * ratio).find((v) => v > start + 4 && v <= limit);
    if (!end && canvas.height <= limit) end = canvas.height;
    end ||= Math.max(0, ...safe.map((v) => v * ratio).filter((v) => v > start + pageHeight / 3 && v <= limit)) || limit;
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = Math.round(end - start);
    const context = slice.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, slice.width, slice.height);
    context.drawImage(canvas, 0, -start);
    if (!first) pdf.addPage();
    addImage(pdf, slice, margin, margin, width, (slice.height * width) / slice.width);
    first = false;
    start = end;
  }
}

/** Trasforma il contenuto già impaginato di #print in un PDF. */
export async function renderPdf() {
  await libraries();
  const root = document.getElementById('print');
  const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
  if (root.classList.contains('illustrata')) {
    const pages = [...root.querySelectorAll('.page')];
    for (const [i, page] of pages.entries()) {
      if (i) pdf.addPage();
      addImage(pdf, await capture(page), 0, 0, 210, 297);
    }
  } else await addFlowing(pdf, root.querySelector('.eco'));
  return pdf.output('blob');
}

const safeName = (name) => `${name.replace(/[\\/:*?"<>|]+/g, '-')}.pdf`;

async function save(fileName, build) {
  const name = safeName(fileName);
  // Il selettore di cartella va aperto subito, finché il tocco dell'utente è ancora valido.
  let handle = null;
  if (window.showSaveFilePicker) {
    try {
      handle = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: 'Documento PDF', accept: { 'application/pdf': ['.pdf'] } }] });
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const done = showBusy('Creo il PDF…');
  try {
    await build();
    const root = document.getElementById('print');
    root.classList.add('export');
    const blob = await renderPdf();
    root.innerHTML = '';
    if (handle) {
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      done(`Salvato: ${handle.name}`);
    } else {
      done();
      await askDestination(new File([blob], name, { type: 'application/pdf' }));
    }
  } catch (e) {
    done();
    alert(`Non sono riuscito a creare il PDF: ${e.message}`);
  }
}

export const savePdfSheet = (ch, style, name) => save(`${name} - scheda ${style}`, () => buildPrint(ch, style));
export const savePdfPowers = (list, style, name) => save(`${name} - poteri ${style}`, () => buildPowers(list, style, name));
