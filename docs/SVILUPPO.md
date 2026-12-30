# Sviluppo

JavaScript senza build; uniche librerie incluse, jsPDF e html2canvas. Servono Node 18+ e Python 3.

| Comando | Cosa fa |
| --- | --- |
| `npm start` | aggiorna la versione e serve l'app su http://localhost:4173 |
| `npm test` | test di regole, generazione casuale, JSON e versione |
| `npm run release` | rigenera `js/version.js` e l'elenco offline in `sw.js` |
| `npm run testi` | estrae le descrizioni dal proprio manuale (macOS) |

## Struttura

| File | Contenuto |
| --- | --- |
| `app/js/data.js` | clan, famiglie, scuole, eredità |
| `app/js/data-lists.js` | vantaggi, svantaggi, tecniche (con pagina) |
| `app/js/gear.js` | armi, armature, effetti personali |
| `app/js/engine.js` | calcolo della scheda e controllo delle regole |
| `app/js/random.js` | generazione casuale |
| `app/js/flavor.js` | nomi e spunti narrativi originali |
| `app/js/ui.js` | interfaccia |
| `app/js/print.js`, `app/print.css` | schede PDF e schede dei poteri |
| `app/js/dice.js`, `dice3d.js`, `dice-view.js` | regole del tiro, dadi 3D, schermata |
| `app/js/powers-view.js` | scelta dei poteri da stampare |
| `app/js/header.js` | barra in alto e menu |
| `app/js/pdf-export.js`, `pdf-choice.js` | creazione e salvataggio del file PDF |
| `app/vendor/` | jsPDF e html2canvas (MIT) |
| `app/js/dice-gl.js` | geometria e disegno dei dadi 3D |
| `app/js/whats-new.js`, `changes.js` | finestra delle novità (`changes.js` è generato da CHANGELOG.md) |
| `app/js/booklet.js`, `portrait.js` | fascicolo del personaggio e ritratto |
| `app/js/texts.js` | descrizioni importate dall'utente |
| `app/js/logo.js`, `app/js/splash.js` | logo, avvio e ricerca aggiornamenti |
| `tools/` | versione ed estrazione dei testi |

## Rilascio

1. Aggiorna `version` in `package.json` e `CHANGELOG.md`.
2. `npm run release && npm test`
3. Commit e push su `main`: GitHub Actions esegue i test e pubblica `app/` su GitHub Pages.

## Limiti noti

- Solo grado 1: avanzamento con PE e curriculum non sono inclusi.
- La generazione casuale non assegna mai la Contaminazione delle Terre dell'Ombra.
- Il rōnin prende lo status del clan di nascita: concordalo col GM.
- La resa dei PDF è verificata con Chrome, non con Safari.
