// Dati meccanici di creazione del personaggio (L5A GdR, manuale base, cap. 2 e 5).
// Le descrizioni sono riassunti originali: per il testo completo vale il manuale.

export const RINGS = ['Aria', 'Terra', 'Fuoco', 'Acqua', 'Vuoto'];

export const SKILL_GROUPS = {
  Artigiane: ['Composizione', 'Estetica', 'Forgia', 'Moda'],
  Sociali: ['Comando', 'Cortesia', 'Esibizione', 'Giochi'],
  Intellettuali: ['Cultura', 'Governo', 'Medicina', 'Sensibilità', 'Teologia'],
  Marziali: ['Arti Marziali [Mischia]', 'Arti Marziali [a Distanza]', 'Arti Marziali [Senza Armi]', 'Allenamento', 'Meditazione', 'Tattica'],
  Mestierali: ['Commercio', 'Criminalità', 'Lavori Pesanti', 'Navigazione', 'Sopravvivenza'],
};
export const SKILLS = Object.values(SKILL_GROUPS).flat();

const MI = 'Arti Marziali [Mischia]';
const AD = 'Arti Marziali [a Distanza]';
const SA = 'Arti Marziali [Senza Armi]';

export const CLANS = {
  Granchio: { ring: 'Terra', skill: 'Allenamento', status: 30, virtue: 'Coraggio', blurb: 'Difensori della Muraglia: pragmatici, schietti, temprati dalla guerra contro le Terre dell’Ombra.' },
  Gru: { ring: 'Aria', skill: 'Cultura', status: 35, virtue: 'Cortesia', blurb: 'Maestri di corte, arte e duelli: eleganza come arma.' },
  Drago: { ring: 'Fuoco', skill: 'Meditazione', status: 30, virtue: 'Sincerità', blurb: 'Enigmatici montanari in cerca dell’Illuminazione.' },
  Leone: { ring: 'Acqua', skill: 'Tattica', status: 35, virtue: 'Onore', blurb: 'La più grande potenza militare dell’Impero, devota agli antenati.' },
  Fenice: { ring: 'Vuoto', skill: 'Teologia', status: 30, virtue: 'Rettitudine', blurb: 'Custodi del Tao e degli spiriti, sospesi tra potere e moderazione.' },
  Scorpione: { ring: 'Aria', skill: 'Criminalità', status: 35, virtue: 'Dovere e Lealtà', blurb: 'La Mano Nascosta dell’Imperatore: inganno al servizio della fedeltà.' },
  Unicorno: { ring: 'Acqua', skill: 'Sopravvivenza', status: 30, virtue: 'Compassione', blurb: 'Cavalieri tornati dopo secoli di viaggio oltre i confini.' },
};

const fam = (name, rings, skills, glory, koku) => ({ name, rings, skills, glory, koku });
export const FAMILIES = {
  Granchio: [
    fam('Hida', ['Fuoco', 'Terra'], ['Comando', 'Tattica'], 44, 4),
    fam('Hiruma', ['Acqua', 'Aria'], ['Criminalità', 'Sopravvivenza'], 39, 3),
    fam('Kaiu', ['Fuoco', 'Terra'], ['Forgia', 'Lavori Pesanti'], 40, 5),
    fam('Kuni', ['Terra', 'Vuoto'], ['Medicina', 'Teologia'], 40, 4),
    fam('Yasuki', ['Acqua', 'Aria'], ['Commercio', 'Moda'], 39, 10),
  ],
  Gru: [
    fam('Asahina', ['Acqua', 'Vuoto'], ['Estetica', 'Teologia'], 40, 6),
    fam('Daidoji', ['Acqua', 'Terra'], ['Allenamento', 'Tattica'], 40, 7),
    fam('Doji', ['Acqua', 'Aria'], ['Cortesia', 'Moda'], 44, 8),
    fam('Kakita', ['Aria', 'Fuoco'], ['Estetica', 'Meditazione'], 44, 7),
  ],
  Drago: [
    fam('Agasha', ['Fuoco', 'Vuoto'], ['Forgia', 'Medicina'], 40, 4),
    fam('Kitsuki', ['Acqua', 'Aria'], ['Governo', 'Sensibilità'], 44, 6),
    fam('Mirumoto', ['Acqua', 'Terra'], ['Allenamento', 'Tattica'], 44, 5),
    fam('Ordine Togashi', ['Terra', 'Vuoto'], ['Allenamento', 'Teologia'], 45, 3),
  ],
  Leone: [
    fam('Akodo', ['Aria', 'Terra'], ['Comando', 'Governo'], 44, 5),
    fam('Ikoma', ['Acqua', 'Aria'], ['Composizione', 'Esibizione'], 40, 5),
    fam('Kitsu', ['Acqua', 'Vuoto'], ['Meditazione', 'Teologia'], 40, 4),
    fam('Matsu', ['Fuoco', 'Terra'], ['Allenamento', 'Comando'], 44, 5),
  ],
  Fenice: [
    fam('Asako', ['Aria', 'Fuoco'], ['Cultura', 'Sensibilità'], 40, 5),
    fam('Isawa', ['Fuoco', 'Vuoto'], ['Meditazione', 'Teologia'], 44, 5),
    fam('Kaito', ['Aria', 'Vuoto'], ['Allenamento', 'Teologia'], 40, 4),
    fam('Shiba', ['Acqua', 'Terra'], ['Meditazione', 'Tattica'], 40, 5),
  ],
  Scorpione: [
    fam('Bayushi', ['Aria', 'Fuoco'], ['Cortesia', 'Moda'], 44, 8),
    fam('Shosuro', ['Acqua', 'Aria'], ['Cortesia', 'Esibizione'], 40, 6),
    fam('Soshi', ['Aria', 'Vuoto'], ['Moda', 'Teologia'], 40, 6),
    fam('Yogo', ['Terra', 'Vuoto'], ['Composizione', 'Teologia'], 39, 4),
  ],
  Unicorno: [
    fam('Ide', ['Acqua', 'Terra'], ['Commercio', 'Cortesia'], 40, 9),
    fam('Iuchi', ['Aria', 'Vuoto'], ['Meditazione', 'Teologia'], 40, 5),
    fam('Moto', ['Fuoco', 'Terra'], ['Comando', 'Sopravvivenza'], 40, 6),
    fam('Shinjo', ['Acqua', 'Fuoco'], ['Sensibilità', 'Sopravvivenza'], 44, 8),
    fam('Utaku', ['Fuoco', 'Terra'], ['Sopravvivenza', 'Tattica'], 44, 6),
  ],
};

// Tecniche di partenza: { pick: n, from: [...] }; se pick manca si ottengono tutte.
const all = (category, ...from) => ({ category, from, pick: from.length });
const pick = (category, n, ...from) => ({ category, from, pick: n });

// Dotazione: stringa | { choose: [opzioni] } | { anyWeapon: rarità, n } | { anyItem: rarità, n }
// Ogni opzione è una stringa o un array di stringhe.
const or = (...opts) => ({ choose: opts });
const anyWeapon = (max, n = 1) => ({ anyWeapon: max, n });
const anyItem = (max, n = 1) => ({ anyItem: max, n });
const DAISHO = ['Katana', 'Wakizashi'];
const FRECCE = 'Faretra con frecce';
const SACCA = 'Sacca da viaggio';
const CALLI = 'Attrezzi da calligrafo';
const PERG = 'Custodia per pergamene';

const school = (o) => o;
export const SCHOOLS = [
  // Granchio
  school({ name: 'Scuola del Difensore Hida', clan: 'Granchio', roles: ['Bushi'], page: 57, rings: ['Acqua', 'Terra'], n: 5,
    skills: [AD, MI, SA, 'Allenamento', 'Meditazione', 'Sopravvivenza', 'Tattica'], honor: 40, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Kata', 'Presa di Lord Hida'), pick('Kata', 1, 'Colpire come la Terra', 'Colpire come l’Acqua')],
    ability: ['Via del Granchio', 'Ignora la qualità Ingombrante dell’armatura; una volta per round può ridurre la letalità di un colpo critico subìto in base a grado e armatura.'],
    outfit: ['Armatura Laccata', 'Abito da Viaggio', ...DAISHO, or('Tetsubō', 'Ōtsuchi'), 'Randello', 'Coltello', SACCA] }),
  school({ name: 'Scuola del Ricognitore Hiruma', clan: 'Granchio', roles: ['Bushi', 'Shinobi'], page: 58, rings: ['Acqua', 'Aria'], n: 5,
    skills: [AD, MI, 'Allenamento', 'Criminalità', 'Sopravvivenza', 'Tattica', 'Teologia'], honor: 35, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Kata', 1, 'Stile della Grandine Battente', 'Stile della Valanga Travolgente'), pick('Kata', 1, 'Colpire come l’Aria', 'Colpire come l’Acqua')],
    ability: ['Schermagliatore dalla Fiamma Tremula', 'Dopo un attacco può cambiare forma, rendendosi più difficile da colpire per le creature di grossa taglia.'],
    outfit: ['Abito da Viaggio', 'Armatura Ashigaru', ...DAISHO, or('Yari', ['Yumi', FRECCE]), 'Coltello', SACCA, 'Dito di giada'] }),
  school({ name: 'Scuola dell’Ingegnere Kaiu', clan: 'Granchio', roles: ['Artigiano', 'Bushi'], page: 59, rings: ['Fuoco', 'Terra'], n: 5,
    skills: [AD, 'Comando', 'Forgia', 'Lavori Pesanti', 'Medicina', 'Moda', 'Teologia'], honor: 40, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Kata', 'Valutazione Tattica'), all('Shūji', 'Ravvivare le Braci', 'Tattiche di Ostruzione')],
    ability: ['Costruttore Magistrale', 'Una volta per scena, usando un oggetto creato da sé, aggiunge dadi tenuti pari al grado.'],
    outfit: ['Abito da Viaggio', 'Abito da Cerimonia', 'Armatura Ashigaru', ...DAISHO, 'Randello', 'Oyumi', 'Faretra con quadrelli', SACCA] }),
  school({ name: 'Scuola del Purificatore Kuni', clan: 'Granchio', roles: ['Shugenja', 'Bushi'], page: 60, rings: ['Fuoco', 'Terra'], n: 3,
    skills: [MI, 'Criminalità', 'Medicina', 'Sensibilità', 'Sopravvivenza', 'Teologia'], honor: 35, types: ['Invocazioni', 'Kata', 'Rituali'],
    tech: [pick('Kata', 1, 'Colpire come la Terra', 'Colpire come il Fuoco'), all('Invocazioni', 'Armatura della Terra', 'Saetta di Giada'), all('Rituali', 'Comunione con gli Spiriti', 'Barriera sulla Soglia')],
    ability: ['Sguardo nell’Ombra', 'Contro esseri che sa essere Contaminati può potenziare dadi tenuti, fino al proprio grado.'],
    outfit: ['Veste Consacrata', 'Wakizashi', 'Coltello', 'Attrezzatura per truccarsi', PERG, SACCA] }),
  school({ name: 'Scuola del Mercante Yasuki', clan: 'Granchio', roles: ['Cortigiano'], page: 61, rings: ['Aria', 'Terra'], n: 5,
    skills: [AD, 'Commercio', 'Composizione', 'Cortesia', 'Cultura', 'Governo', 'Moda'], honor: 40, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Shūji', 'Valutazione dell’Artigiano'), pick('Shūji', 1, 'Fruscio di Foglie', 'Pozzo del Desiderio')],
    ability: ['Via della Carpa', 'Negli interludi, con accesso a un mercato, procura oggetti anche rari o proibiti senza pagarli.'],
    outfit: ['Abito da Viaggio', 'Abito da Cerimonia', 'Wakizashi', 'Coltello', 'Yumi', FRECCE, CALLI, SACCA] }),
  // Gru
  school({ name: 'Scuola dell’Artefice Asahina', clan: 'Gru', roles: ['Shugenja', 'Artigiano'], page: 62, rings: ['Aria', 'Fuoco'], n: 3,
    skills: ['Cultura', 'Cortesia', 'Estetica', 'Giochi', 'Moda', 'Teologia'], honor: 50, types: ['Invocazioni', 'Rituali', 'Shūji'],
    tech: [pick('Invocazioni', 3, 'Vento Benedetto', 'Armatura Radiosa', 'Benedizione di Inari', 'Riflessi di P’an Ku', 'Dono della Memoria'), all('Rituali', 'Comunione con gli Spiriti', 'Rito di Purificazione')],
    ability: ['Artefice Spirituale', 'Aggiunge dadi tenuti pari al grado quando evoca illusioni o risveglia e rafforza oggetti.'],
    outfit: ['Veste Consacrata', 'Wakizashi', 'Coltello', 'Yumi', FRECCE, PERG, SACCA] }),
  school({ name: 'Scuola del Guerriero di Ferro Daidoji', clan: 'Gru', roles: ['Bushi'], page: 63, rings: ['Acqua', 'Terra'], n: 5,
    skills: [MI, 'Allenamento', 'Comando', 'Cortesia', 'Cultura', 'Governo', 'Tattica'], honor: 55, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Kata', 'Stile della Foresta di Ferro'), pick('Kata', 1, 'Colpire come la Terra', 'Colpire come l’Acqua')],
    ability: ['Mente Vigile', 'Una volta per round intercetta un attacco diretto a un altro, assorbendo danni in cambio di fatica.'],
    outfit: ['Armatura Laccata', 'Abito da Cerimonia', ...DAISHO, or('Yari', 'Naginata'), 'Yumi', FRECCE, 'Coltello', CALLI, SACCA] }),
  school({ name: 'Scuola del Diplomatico Doji', clan: 'Gru', roles: ['Cortigiano'], page: 64, rings: ['Acqua', 'Aria'], n: 5,
    skills: [AD, 'Composizione', 'Cultura', 'Cortesia', 'Estetica', 'Governo', 'Moda'], honor: 50, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Shūji', 1, 'Cadenza', 'Acque Poco Profonde', 'Sussurri di Corte'), all('Shūji', 'Decreto di Lady Doji')],
    ability: ['Parlare in Silenzio', 'Una volta per scena aggiunge dadi tenuti pari al grado per persuadere o influenzare.'],
    outfit: ['Abito da Cerimonia', 'Wakizashi', or('Yumi', 'Yari'), CALLI, SACCA, or('Un accompagnatore', 'Pony del Rokugan')] }),
  school({ name: 'Scuola del Duellista Kakita', clan: 'Gru', roles: ['Bushi', 'Artigiano'], page: 65, rings: ['Aria', 'Terra'], n: 5,
    skills: [MI, 'Allenamento', 'Cortesia', 'Forgia', 'Meditazione', 'Moda', 'Sensibilità'], honor: 50, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Kata', 'Colpo di Iaijutsu: Lama Crescente'), pick('Shūji', 1, 'Acque Poco Profonde', 'Peso del Dovere')],
    ability: ['Via della Gru', 'Una volta per round modifica, in base al grado, la gravità di un colpo critico inflitto.'],
    outfit: ['Abito da Viaggio', 'Abito da Cerimonia', ...DAISHO, or('Yari', 'Yumi'), FRECCE, SACCA, or('Un assistente', 'Pony del Rokugan')] }),
  // Drago
  school({ name: 'Scuola del Mistico Agasha', clan: 'Drago', roles: ['Shugenja'], page: 66, rings: ['Acqua', 'Terra'], n: 3,
    skills: [SA, 'Allenamento', 'Forgia', 'Medicina', 'Meditazione', 'Teologia'], honor: 40, types: ['Invocazioni', 'Rituali', 'Shūji'],
    tech: [pick('Invocazioni', 1, 'Emanare le Fiamme Interiori', 'Tetsubō della Terra'), all('Invocazioni', 'Cammino per la Pace Interiore', 'Balsamo di Jurōjin'), all('Rituali', 'Rito di Purificazione', 'Comunione con gli Spiriti')],
    ability: ['Trasmutazione Elementale', 'Un numero di volte per sessione pari al grado, effettua un’invocazione con un anello diverso.'],
    outfit: ['Veste Consacrata', 'Wakizashi', 'Bō', 'Coltello', SACCA, PERG, 'Custodia per fiale di vetro', 'Diario'] }),
  school({ name: 'Scuola dell’Investigatore Kitsuki', clan: 'Drago', roles: ['Cortigiano', 'Bushi'], page: 67, rings: ['Aria', 'Terra'], n: 5,
    skills: [MI, 'Criminalità', 'Cultura', 'Governo', 'Medicina', 'Sensibilità', 'Sopravvivenza'], honor: 45, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Kata', 1, 'Colpire come l’Aria', 'Valutazione Tattica'), all('Shūji', 'Acque Poco Profonde')],
    ability: ['Metodo Kitsuki', 'Nelle indagini può usare il grado di scuola al posto dei gradi dell’abilità.'],
    outfit: ['Abito da Viaggio', 'Wakizashi', 'Coltello', CALLI, or('Bō', 'Jian'), SACCA, 'Diario'] }),
  school({ name: 'Scuola dell’Adepto dei Due-Cieli Mirumoto', clan: 'Drago', roles: ['Bushi'], page: 68, rings: ['Fuoco', 'Terra'], n: 5,
    skills: [MI, 'Allenamento', 'Comando', 'Composizione', 'Meditazione', 'Tattica', 'Teologia'], honor: 50, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Kata', 1, 'Colpire come il Fuoco', 'Colpire come l’Acqua', 'Colpire come la Terra'), all('Shūji', 'Esibizione Splendente')],
    ability: ['Via del Drago', 'Una volta per round usa la seconda arma (o la mano libera) per proteggersi o intrappolare.'],
    outfit: ['Abito da Viaggio', 'Abito da Cerimonia', 'Armatura Ashigaru', 'Wakizashi', or('Katana', [anyWeapon(6, 2)]), SACCA] }),
  school({ name: 'Ordine del Tatuato Togashi', clan: 'Drago', roles: ['Monaco'], page: 69, rings: ['Terra', 'Vuoto'], n: 4,
    skills: [SA, MI, 'Allenamento', 'Meditazione', 'Sopravvivenza', 'Teologia'], honor: 40, types: ['Kihō', 'Shūji', 'Rituali'],
    tech: [pick('Kihō', 1, 'Pugno della Terra', 'La Terra non ha Occhi', 'Pugno della Fiamma', 'Protezione del Ki', 'Pugno dell’Acqua'), all('Shūji', 'Intuito di Lord Togashi')],
    ability: ['Sangue del Kami', 'Possiede tatuaggi mistici che potenziano i kihō collegati; ne ottiene uno a ogni grado.'],
    tattoo: true,
    outfit: ['Abito Comune', 'Bō', SACCA] }),
  // Leone
  school({ name: 'Scuola del Comandante Akodo', clan: 'Leone', roles: ['Bushi'], page: 70, rings: ['Acqua', 'Terra'], n: 5,
    skills: [AD, MI, 'Allenamento', 'Comando', 'Governo', 'Meditazione', 'Tattica'], honor: 50, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Kata', 1, 'Colpire come la Terra', 'Colpire come l’Acqua'), all('Shūji', 'Ruggito di Lord Akodo')],
    ability: ['Via del Leone', 'Con un attacco o un supporto riuscito trasforma turbamento in successi bonus, al prezzo di fatica.'],
    outfit: ['Armatura Ashigaru', 'Abito da Viaggio', ...DAISHO, 'Yari', anyWeapon(6), 'Coltello', 'Coltello', 'Yumi', FRECCE, SACCA] }),
  school({ name: 'Scuola del Bardo Ikoma', clan: 'Leone', roles: ['Cortigiano'], page: 71, rings: ['Acqua', 'Fuoco'], n: 5,
    skills: [AD, 'Composizione', 'Cultura', 'Cortesia', 'Esibizione', 'Sensibilità', 'Tattica'], honor: 45, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Kata', 'Risolutezza del Guerriero'), all('Shūji', 'Alimentare le Fiamme', 'Tributari del Commercio')],
    ability: ['Cuore del Leone', 'Una volta per scena, dopo una prova sociale, sposta turbamento verso o dai bersagli.'],
    outfit: ['Abito da Viaggio', 'Wakizashi', or('Yari', 'Tessen'), 'Yumi', FRECCE, SACCA, 'Strumento musicale', 'Diario'] }),
  school({ name: 'Scuola del Medium Kitsu', clan: 'Leone', roles: ['Shugenja'], page: 72, rings: ['Acqua', 'Vuoto'], n: 3,
    skills: ['Cortesia', 'Governo', 'Meditazione', 'Esibizione', 'Sopravvivenza', 'Teologia'], honor: 50, types: ['Invocazioni', 'Rituali', 'Shūji'],
    tech: [pick('Invocazioni', 2, 'L’Onda Impetuosa', 'Cammino per la Pace Interiore', 'Acciaio Mordente'), all('Rituali', 'Comunione con gli Spiriti', 'Rito di Purificazione'), all('Shūji', 'Discendenza Rivelata')],
    ability: ['Favore degli Antenati', 'Una volta per scena importuna un’invocazione senza sacrifici né aumento del TN.'],
    outfit: ['Veste Consacrata', 'Abito da Viaggio', 'Wakizashi', 'Coltello', 'Bō', PERG, SACCA] }),
  school({ name: 'Scuola del Furioso Matsu', clan: 'Leone', roles: ['Bushi'], page: 73, rings: ['Fuoco', 'Terra'], n: 5,
    skills: [AD, MI, SA, 'Allenamento', 'Comando', 'Lavori Pesanti', 'Sopravvivenza'], honor: 55, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Kata', 1, 'Stile della Valanga Travolgente', 'Stile delle Lame Turbinanti'), all('Shūji', 'Ravvivare le Braci')],
    ability: ['Furia di Matsu', 'Dopo un critico subìto o essersi smascherato può diventare Infuriato per rimuovere fatica.'],
    outfit: ['Armatura Ashigaru', 'Abito da Viaggio', ...DAISHO, or('Nodachi', 'Tessen'), 'Coltello', 'Yumi', FRECCE, SACCA] }),
  // Fenice
  school({ name: 'Scuola del Maestro del Sapere Asako', clan: 'Fenice', roles: ['Cortigiano'], page: 74, rings: ['Aria', 'Terra'], n: 5,
    skills: [SA, 'Cultura', 'Governo', 'Medicina', 'Esibizione', 'Sensibilità', 'Teologia'], honor: 45, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Shūji', 'Prima il Decoro'), pick('Shūji', 1, 'Discendenza Rivelata', 'Cadenza')],
    ability: ['Saggezza Secolare', 'Nelle abilità Intellettuali può usare il grado di scuola al posto dei gradi.'],
    outfit: ['Abito da Cerimonia', 'Veste Consacrata', 'Abito da Viaggio', 'Wakizashi', 'Coltello', PERG, CALLI, SACCA] }),
  school({ name: 'Scuola dell’Elementalista Isawa', clan: 'Fenice', roles: ['Shugenja'], page: 75, rings: 'any2', n: 3,
    skills: ['Composizione', 'Cortesia', 'Medicina', 'Meditazione', 'Esibizione', 'Teologia'], honor: 40, types: ['Invocazioni', 'Rituali', 'Shūji'],
    tech: [pick('Invocazioni', 3, 'Estinguere', 'Presa della Terra', 'Cammino per la Pace Interiore', 'Tempesta dell’Aria'), all('Rituali', 'Comunione con gli Spiriti', 'Divinazione')],
    ability: ['Tutt’uno con gli Elementi', 'Una volta per scena riduce del proprio grado il TN di un’invocazione.'],
    outfit: ['Veste Consacrata', 'Wakizashi', 'Coltello', PERG, SACCA] }),
  school({ name: 'Scuola del Guardiano Shiba', clan: 'Fenice', roles: ['Bushi', 'Cortigiano'], page: 76, rings: ['Acqua', 'Terra'], n: 5,
    skills: [MI, 'Allenamento', 'Cortesia', 'Meditazione', 'Sopravvivenza', 'Tattica', 'Teologia'], honor: 45, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Kata', 'Valore di Lord Shiba'), pick('Kata', 1, 'Colpire come la Terra', 'Colpire come l’Acqua')],
    ability: ['Via della Fenice', 'Una volta per scena annulla il turbamento generato dai dadi di un vicino e ne riduce turbamento e fatica.'],
    outfit: ['Armatura Ashigaru', 'Abito da Viaggio', ...DAISHO, or('Naginata', 'Yari'), SACCA] }),
  school({ name: 'Scuola del Custode dei Santuari Kaito', clan: 'Fenice', roles: ['Monaco'], page: 77, rings: ['Acqua', 'Aria'], n: 4,
    skills: [AD, 'Allenamento', 'Forgia', 'Meditazione', 'Esibizione', 'Teologia'], honor: 45, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Kata', 'Precisione del Falco'), all('Invocazioni', 'Tempesta dell’Aria'), pick('Rituali', 2, 'Rito di Purificazione', 'Comunione con gli Spiriti', 'Barriera sulla Soglia')],
    ability: ['Frecce Sacre', 'Può infondere un’invocazione in una freccia e risolverne gli effetti dove questa arriva.'],
    outfit: ['Veste Consacrata', 'Wakizashi', 'Yumi', FRECCE, or('Bō', 'Coltello'), PERG, SACCA] }),
  // Scorpione
  school({ name: 'Scuola del Manipolatore Bayushi', clan: 'Scorpione', roles: ['Cortigiano'], page: 78, rings: ['Aria', 'Fuoco'], n: 5,
    skills: [SA, 'Comando', 'Cortesia', 'Criminalità', 'Moda', 'Esibizione', 'Sensibilità'], honor: 35, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Shūji', 'Sussurri di Lord Bayushi'), pick('Shūji', 1, 'Cadenza', 'Fruscio di Foglie')],
    ability: ['La Debolezza è la mia Forza', 'Sfrutta gli svantaggi altrui nei complotti senza spendere Vuoto, ripetendo dadi extra.'],
    outfit: ['Abito da Cerimonia', 'Abito Comune', 'Abito da Viaggio', 'Wakizashi', anyWeapon(6), CALLI, SACCA] }),
  school({ name: 'Scuola dell’Infiltratore Shosuro', clan: 'Scorpione', roles: ['Shinobi', 'Cortigiano'], page: 79, rings: ['Aria', 'Fuoco'], n: 5,
    skills: [MI, SA, 'Allenamento', 'Cortesia', 'Giochi', 'Criminalità', 'Esibizione'], honor: 30, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Ninjutsu', 'Pungiglione Mortale'), pick('Shūji', 1, 'Sussurri di Corte', 'Distrazione Sensazionale')],
    ability: ['Il Cammino delle Ombre', 'Contro bersagli vulnerabili o ignari aumenta danno e letalità del proprio grado.'],
    outfit: ['Abito da Cerimonia', 'Abito Comune', 'Abito da Viaggio', ...DAISHO, 'Coltello', 'Yumi', FRECCE, SACCA] }),
  school({ name: 'Scuola dell’Illusionista Soshi', clan: 'Scorpione', roles: ['Shugenja', 'Cortigiano', 'Shinobi'], page: 80, rings: ['Acqua', 'Aria'], n: 3,
    skills: ['Allenamento', 'Cortesia', 'Giochi', 'Criminalità', 'Esibizione', 'Teologia'], honor: 30, types: ['Invocazioni', 'Rituali', 'Shūji'],
    tech: [pick('Invocazioni', 3, 'Bō dell’Acqua', 'Mantello Notturno', 'Tocco della Natura', 'Dono della Memoria'), all('Rituali', 'Comunione con gli Spiriti'), all('Shūji', 'Tutto in Burla')],
    ability: ['Sussurro dei Kami', 'Le sue invocazioni non lasciano segni fisici evidenti a chi ha bassa vigilanza.'],
    outfit: ['Veste Consacrata', 'Indumenti anonimi', 'Wakizashi', 'Coltello', PERG, SACCA] }),
  school({ name: 'Scuola del Maestro dei Sigilli Yogo', clan: 'Scorpione', roles: ['Shugenja'], page: 81, rings: ['Acqua', 'Terra'], n: 3,
    skills: [MI, SA, 'Allenamento', 'Composizione', 'Meditazione', 'Teologia'], honor: 40, types: ['Invocazioni', 'Rituali', 'Shūji'],
    tech: [pick('Invocazioni', 2, 'Saetta di Giada', 'Presa della Terra', 'L’Onda Impetuosa'), all('Shūji', 'Acque Poco Profonde'), all('Rituali', 'Comunione con gli Spiriti', 'Barriera sulla Soglia')],
    ability: ['Calligrafia Mistica', 'Può tenere sigilli con invocazioni preparate in numero aggiuntivo pari al grado.'],
    outfit: ['Veste Consacrata', 'Armatura Nascosta', 'Wakizashi', or('Bō', 'Coltello'), 'Shuriken (tre)', CALLI, PERG, SACCA] }),
  // Unicorno
  school({ name: 'Scuola del Commerciante Ide', clan: 'Unicorno', roles: ['Cortigiano'], page: 82, rings: ['Acqua', 'Aria'], n: 5,
    skills: [AD, 'Commercio', 'Cortesia', 'Giochi', 'Lavori Pesanti', 'Medicina', 'Sopravvivenza'], honor: 45, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [all('Shūji', 'Tributari del Commercio'), pick('Shūji', 1, 'Cadenza', 'Acque Poco Profonde')],
    ability: ['Venditore di Strane Merci', 'Ignora la qualità Proibito e può alzare o abbassare la rarità degli oggetti che tratta.'],
    outfit: ['Abito da Viaggio', 'Wakizashi', 'Yumi', FRECCE, CALLI, SACCA, 'Cavallo da guerra dell’Unicorno', 'Diario'] }),
  school({ name: 'Scuola del Maestro del Meishōdō Iuchi', clan: 'Unicorno', roles: ['Shugenja', 'Artigiano'], page: 83, rings: ['Acqua', 'Terra'], n: 3,
    skills: [MI, 'Estetica', 'Meditazione', 'Moda', 'Sopravvivenza', 'Teologia'], honor: 40, types: ['Invocazioni', 'Rituali', 'Shūji'],
    tech: [pick('Invocazioni', 2, 'Presa della Terra', 'Balsamo di Jurōjin', 'L’Onda Impetuosa'), all('Rituali', 'Comunione con gli Spiriti'), pick('Shūji', 1, 'Discendenza Rivelata', 'Pozzo del Desiderio')],
    ability: ['La Via dei Nomi', 'Negli interludi vincola spiriti in talismani che facilitano le invocazioni, anche per altri.'],
    outfit: ['Abito da Viaggio', 'Abito da Cerimonia', 'Wakizashi', anyWeapon(6), CALLI, SACCA, 'Cavallo da guerra dell’Unicorno'] }),
  school({ name: 'Scuola del Conquistatore Moto', clan: 'Unicorno', roles: ['Bushi'], page: 84, rings: ['Acqua', 'Fuoco'], n: 5,
    skills: [MI, SA, 'Allenamento', 'Comando', 'Esibizione', 'Sopravvivenza', 'Tattica'], honor: 35, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Shūji', 1, 'Assalto Fulmineo', 'Manovra Sfuggente'), all('Shūji', 'Tutto in Burla')],
    ability: ['Vorticoso Vento del Deserto', 'Attaccando in schermaglia può rendersi più difficile da colpire per un altro nemico.'],
    outfit: ['Abito da Viaggio', 'Armatura Nascosta', 'Scimitarra', 'Wakizashi', 'Yumi', FRECCE, 'Coltello', 'Coltello', SACCA, 'Cavallo da guerra dell’Unicorno'] }),
  school({ name: 'Scuola del Pioniere Shinjo', clan: 'Unicorno', roles: ['Bushi', 'Cortigiano'], page: 85, rings: ['Fuoco', 'Terra'], n: 5,
    skills: [AD, MI, 'Commercio', 'Criminalità', 'Medicina', 'Sopravvivenza', 'Tattica'], honor: 40, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Kata', 1, 'Colpire come il Fuoco', 'Colpire come l’Acqua'), all('Shūji', 'Velocità di Lady Shinjo')],
    ability: ['Nato in Sella', 'Una volta per scena, con l’aiuto del cavallo, riduce il TN del proprio grado.'],
    outfit: ['Armatura Ashigaru', 'Abito da Viaggio', or('Katana', 'Scimitarra'), 'Wakizashi', 'Yumi', FRECCE, 'Coltello', SACCA, 'Cavallo da guerra dell’Unicorno'] }),
  school({ name: 'Scuola della Vergine Guerriera Utaku', clan: 'Unicorno', roles: ['Bushi'], page: 86, rings: ['Aria', 'Terra'], n: 5, femaleOnly: true,
    skills: [MI, 'Allenamento', 'Comando', 'Forgia', 'Governo', 'Meditazione', 'Sopravvivenza'], honor: 50, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Kata', 1, 'Stile della Luna Crescente', 'Stile della Foresta di Ferro'), all('Kata', 'Risolutezza del Guerriero')],
    ability: ['Carica Eroica', 'Un attacco riuscito ottiene successi bonus per le lunghezze percorse, fino al grado.'],
    outfit: ['Armatura Laccata', 'Abito da Cerimonia', or('Katana', 'Scimitarra'), 'Wakizashi', 'Yari', 'Yumi', FRECCE, 'Coltello', SACCA, 'Destriero Utaku'] }),
  // Rōnin
  school({ name: 'Sentiero del Rōnin Navigato', clan: null, roles: ['Bushi', 'Cortigiano'], page: 87, rings: 'any2', n: 5,
    skills: [AD, SA, MI, 'Allenamento', 'Comando', 'Criminalità', 'Lavori Pesanti'], honor: 30, types: ['Kata', 'Rituali', 'Shūji'],
    tech: [pick('Kata', 1, 'Stile della Grandine Battente', 'Stile della Luna Crescente'), pick('Shūji', 1, 'Tutto in Burla', 'Onesta Valutazione', 'Ravvivare le Braci', 'Fruscio di Foglie')],
    ability: ['Scuola delle Onde', 'Sceglie un’abilità bonus del curriculum (una in più a ogni grado) e nelle relative prove può negare 1 turbamento.'],
    bonusSkill: ['Allenamento', AD, MI, SA, 'Esibizione', 'Comando', 'Lavori Pesanti', 'Medicina', 'Sensibilità', 'Criminalità', 'Sopravvivenza', 'Composizione', 'Meditazione'],
    outfit: ['Abito da Viaggio', anyWeapon(6), or('Katana', 'Yumi'), 'Wakizashi', anyItem(4, 2)] }),
];

export const Q4 = [
  { ring: 'Fuoco', label: 'Creatività, passione o ambizione' },
  { ring: 'Aria', label: 'Grazia, eloquenza o empatia' },
  { ring: 'Acqua', label: 'Adattabilità, cordialità o consapevolezza' },
  { ring: 'Terra', label: 'Completezza, pazienza o calma' },
  { ring: 'Vuoto', label: 'Auto-consapevolezza, intuizione o misticismo' },
];

export const Q8_SKILLS = ['Commercio', 'Criminalità', 'Medicina', 'Lavori Pesanti', 'Navigazione', 'Sopravvivenza'];

export const HERITAGE_ITEM_TYPES = [[3, 'Un’arma'], [6, 'Un’armatura'], [8, 'Un altro oggetto'], [9, 'Un cavallo o un altro animale'], [10, 'Una barca o una tenuta']];
const sub = (...rows) => rows; // [fino a, risultato]
export const HERITAGE = [
  { n: 1, name: 'Impresa Celebre', text: 'Un antenato conseguì una grande vittoria e fu premiato con un oggetto straordinario.', glory: 3, honor: 0, kind: 'heirloom' },
  { n: 2, name: 'Sacrificio Glorioso', text: 'Cadde nobilmente in battaglia e un suo oggetto personale andò perduto.', glory: 5, honor: 5, kind: 'lost' },
  { n: 3, name: 'Opera Meravigliosa', text: 'Creò un oggetto di rara bellezza: ci si aspetta lo stesso da te.', glory: 5, honor: 0, kind: 'skill',
    table: sub([3, 'Estetica'], [6, 'Composizione'], [8, 'Moda'], [10, 'Forgia']) },
  { n: 4, name: 'Fondatore di una Dinastia', text: 'Con astuzia determinò l’ascesa di un potente signore.', glory: -3, honor: 0, kind: 'skill',
    table: sub([3, 'Comando'], [6, 'Cortesia'], [8, 'Giochi'], [10, 'Esibizione']) },
  { n: 5, name: 'Scoperta', text: 'Fece una scoperta incredibile o svelò un antico segreto.', glory: 3, honor: 0, kind: 'skill',
    table: sub([3, 'Cultura'], [5, 'Sensibilità'], [7, 'Governo'], [9, 'Medicina'], [10, 'Teologia']) },
  { n: 6, name: 'Vincitore Spietato', text: 'Schiacciò un rivale in modo sanguinoso: hai imparato il peso della forza.', glory: 0, honor: -5, kind: 'skill',
    table: sub([3, 'Allenamento'], [5, MI], [7, AD], [8, SA], [9, 'Tattica'], [10, 'Meditazione']) },
  { n: 7, name: 'Promosso per il Servizio Reso', text: 'Fu elevato a samurai per il suo servizio eccezionale.', glory: 3, honor: 3, kind: 'skill',
    table: sub([3, 'Commercio'], [5, 'Lavori Pesanti'], [7, 'Navigazione'], [8, 'Criminalità'], [10, 'Sopravvivenza']) },
  { n: 8, name: 'Conoscenze Rubate', text: 'Apprese il segreto di un’altra scuola, tramandato fino a te.', glory: 0, honor: -5, kind: 'technique',
    table: sub([3, 'Kata'], [6, 'Shūji'], [7, 'Rituali'], [8, 'Invocazioni'], [9, 'Kihō'], [10, 'Mahō/Ninjutsu']) },
  { n: 9, name: 'Retaggio Imperiale', text: 'La tua stirpe risale alla dinastia Imperiale: status +10 e Lignaggio benedetto.', glory: 0, honor: 0, status: 10, kind: 'blessed' },
  { n: 10, name: 'Nome di Origine Inusuale', text: 'Il tuo nome non viene da un antenato.', glory: -3, honor: 0, kind: 'unusual' },
];

export const tableLookup = (table, roll) => table.find(([max]) => roll <= max)[1];
