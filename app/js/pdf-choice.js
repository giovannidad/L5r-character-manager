// Chiede quale PDF salvare: risponde 'illustrata', 'fascicolo', 'stampa' oppure null se si annulla.
export function choosePdfStyle(title = 'Quale PDF vuoi salvare?', { booklet = false } = {}) {
  return new Promise((resolve) => {
    document.getElementById('pdf-choice')?.remove();
    const dialog = document.createElement('dialog');
    dialog.id = 'pdf-choice';
    dialog.setAttribute('aria-labelledby', 'pdf-choice-title');
    dialog.innerHTML = `<form method="dialog">
      <h2 id="pdf-choice-title">${title}</h2>
      <button value="illustrata" class="primary"><b>Illustrato</b><small>A colori, su pergamena</small></button>
      ${booklet ? '<button value="fascicolo"><b>Fascicolo</b><small>Copertina col ritratto, storia e scheda</small></button>' : ''}
      <button value="stampa"><b>Per la stampa</b><small>Bianco e nero, con spazi da compilare</small></button>
      <button value="">Annulla</button>
    </form>`;
    // un tocco sullo sfondo annulla
    dialog.addEventListener('click', (ev) => { if (ev.target === dialog) dialog.close(''); });
    dialog.addEventListener('close', () => {
      const style = dialog.returnValue;
      dialog.remove();
      resolve(style || null);
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}

/** Avviso di lavoro in corso; la funzione restituita lo chiude, con un eventuale messaggio finale. */
export function showBusy(text) {
  const el = document.createElement('div');
  el.id = 'pdf-busy';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.append(el);
  return (message) => {
    if (!message) { el.remove(); return; }
    el.textContent = message;
    el.classList.add('done');
    setTimeout(() => el.remove(), 2500);
  };
}

/** Per i browser senza selettore di cartella: condivisione di sistema (telefoni) o scaricamento. */
export function askDestination(file) {
  return new Promise((resolve) => {
    const canShare = !!navigator.canShare?.({ files: [file] });
    const dialog = document.createElement('dialog');
    dialog.id = 'pdf-choice';
    dialog.setAttribute('aria-labelledby', 'pdf-ready-title');
    dialog.innerHTML = `<form method="dialog">
      <h2 id="pdf-ready-title">PDF pronto</h2>
      ${canShare ? '<button type="button" class="primary" data-do="share"><b>Scegli dove salvare</b><small>“Salva su File”, Drive e altro</small></button>' : ''}
      <button type="button" class="${canShare ? '' : 'primary'}" data-do="download"><b>Scarica</b><small>Nella cartella dei download</small></button>
      <button value="">Chiudi</button>
    </form>`;
    dialog.addEventListener('click', async (ev) => {
      const action = ev.target.closest('[data-do]')?.dataset.do;
      if (action === 'share') {
        try { await navigator.share({ files: [file] }); dialog.close(); } catch { /* annullato: si può riprovare */ }
      } else if (action === 'download') {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        dialog.close();
      }
    });
    dialog.addEventListener('close', () => { dialog.remove(); resolve(); });
    document.body.append(dialog);
    dialog.showModal();
  });
}
