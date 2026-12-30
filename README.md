# L5R Character Manager

![Logo](app/icons/icon-192.png)

PWA per creare samurai di grado 1 per **La Leggenda dei Cinque Anelli** (5ª edizione), guidata o totalmente casuale.

**App:** https://giovannidad.github.io/L5r-character-manager/ · **Guida:** [guida](https://giovannidad.github.io/L5r-character-manager/guida.html) · **Autore:** [giovannidaddabbo.com](https://www.giovannidaddabbo.com)

Progetto amatoriale non ufficiale. La Leggenda dei Cinque Anelli e i relativi contenuti appartengono ai rispettivi titolari. Il repository non include il manuale né i suoi testi: serve una copia del gioco.

## Funzioni

- Creazione guidata con le Venti Domande, oppure casuale con filtri per clan, ruolo, genere e rōnin.
- Tiro dei dadi con dadi 3D: per approccio e abilità, o libero.
- "Salva PDF": scheda illustrata, fascicolo con ritratto in copertina o scheda da stampa, con scelta di dove salvare il file.
- Schede dei poteri selezionabili, con descrizioni complete se importate dal proprio manuale.
- Esportazione e importazione JSON.
- Installabile, funziona offline, si aggiorna all'avvio.

![Scheda illustrata](docs/img/scheda-illustrata.png)

## Schede dei poteri

1. Metti il PDF del manuale in `assets/`.
2. `npm run testi` crea `testi-manuale.json` (richiede macOS con `swiftc`).
3. Nell'app, "Importa testi" e scegli quel file (una volta per dispositivo).

`testi-manuale.json` contiene il testo del manuale: è per uso personale, non va pubblicato.

## Sviluppo

Struttura, comandi e rilascio: [docs/SVILUPPO.md](docs/SVILUPPO.md). Modifiche: [CHANGELOG.md](CHANGELOG.md).

```bash
npm start
```

## Licenza

Il codice è rilasciato con licenza **GNU GPL v3** (vedi [LICENSE](LICENSE)): chiunque può usarlo, studiarlo,
modificarlo e ridistribuirlo, a patto che le versioni derivate restino con la stessa licenza.
Nome, regolamento e contenuti di gioco **non** sono coperti dalla licenza: vedi [NOTICE](NOTICE).
