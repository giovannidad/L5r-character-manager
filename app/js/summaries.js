// Promemoria di gioco scritti per l'app, con parole proprie: non sono il testo del manuale.
// Servono quando sul dispositivo non sono state importate le descrizioni complete.
// Sigle: TN = difficoltà; "opp." = opportunità.
import { SCHOOLS } from './data.js';

// Tecniche di ogni grado.
const TECHNIQUE = {
  // Kata
  'Colpire come l’Acqua': 'Attacco (Acqua): le opp. abbassano la resistenza fisica del bersaglio, 1 ciascuna, fino a fine del tuo turno successivo.',
  'Colpire come l’Aria': 'Prova marziale (Aria): con le opp. metti da parte dei dadi già tirati e li riusi, con lo stesso risultato, in una prova con la stessa abilità entro il turno dopo, tirandone altrettanti in meno.',
  'Colpire come il Fuoco': 'Attacco (Fuoco): ogni opp. rende più grave di 1 il prossimo critico subito dal bersaglio, se arriva entro il tuo turno successivo.',
  'Colpire come la Terra': 'Prova marziale (Terra): ogni opp. ti dà 1 punto di resistenza fisica fino al tuo prossimo turno.',
  'Risolutezza del Guerriero': 'Supporto, 1 volta per scena, costa 1 Vuoto: togli stanchezza quanto il tuo Onore (in gradi).',
  'Taglio Volante': 'Attacco TN 2 lanciando un’arma a una mano contro un bersaglio a raggio 2–3: il danno è quello base più i successi extra. Le opp. allungano il tiro o agevolano il colpo seguente.',
  'Precisione del Falco': 'Tiro a distanza: ogni opp. aumenta di 1 la gittata dell’arma, al massimo fino a 6.',
  // Kihō
  'Il Grande Silenzio': 'Teologia (Aria) TN 1: zona di quiete attorno a te che rende più difficile tramare contro di te. Con 2 successi extra, chi è vicino ammutolisce e non sente nulla per un turno.',
  'Pugno dell’Aria': 'Arti marziali senz’armi (Aria) TN 1: pugni e calci arrivano più lontano, secondo il tuo Anello dell’Aria. Con 2 successi extra danneggi un bersaglio vicino e puoi respingerlo.',
  'Pugno della Terra': 'Senz’armi (Terra) TN 1: aggiungi l’Anello della Terra al danno e 1 alla resistenza. Con 2 successi extra ferisci un bersaglio, che può finire Prono.',
  'Spirito Purificatore': 'Teologia (Terra) TN 1: ti è più facile resistere a veleni, malattie, mahō, luoghi profanati ed effetti di esseri Ultraterreni o Contaminati. Con 2 successi extra togli a un altro, vicino, una delle condizioni ammesse.',
  'La Terra non ha Occhi': 'Meditazione (Terra) TN 1: percepisci attraverso il suolo tutto intorno a te e la vigilanza sale. Con 3 successi extra senti anche creature più lontane.',
  'Colpo Frantumante': 'Senz’armi (Fuoco) TN 1: chi colpisci sceglie tra subire 2 stanchezza o vedere danneggiati arma o armatura. Con molti successi extra spezzi oggetti, anche robusti.',
  'Il Corpo è un’Incudine': 'Meditazione (Fuoco) TN 3: quando ti difendi dai danni di un attacco, l’attaccante resta Frastornato e subisce danni pari al tuo Anello del Fuoco. Con 2 successi extra si riduce anche il danno da cui difendersi.',
  'Pugno della Fiamma': 'Senz’armi (Fuoco) TN 1: pugni e calci diventano più letali e il loro danno è soprannaturale. Con 2 successi extra ferisci un bersaglio vicino, che può restare Frastornato.',
  'Protezione del Ki': 'Meditazione (Acqua) TN 1: il Respiro Rasserenante toglie 2 stanchezza e, spendendo Vuoto, alleggerisci anche un compagno. Con 2 successi extra curi la fatica di un altro.',
  'Pugno dell’Acqua': 'Senz’armi (Acqua) TN 1: pugni e calci ignorano resistenza fisica fino al doppio dell’Anello dell’Acqua; con 1 Vuoto colpisci anche attraverso una superficie che toccate entrambi. Con 2 successi extra danneggi un altro bersaglio su quella superficie.',
  'Via della Spuma di Mare': 'Meditazione (Acqua) TN 1: cammini sull’acqua. Con 2 successi extra ti liberi da Immobilizzato e Prono e ti sposti.',
  // Invocazioni dell'Aria
  'Dono della Memoria': 'Teologia (Aria) TN 2: crei l’immagine di un oggetto, che dura per la scena ed è solo apparenza. Con le opp. puoi moltiplicarla, darle forma di persona o renderla solida.',
  'Mantello Notturno': 'Teologia (Aria), TN pari alla taglia: rendi invisibile una persona o un oggetto vicino per 1 round più 1 per successo extra.',
  'Per la Luce del Dio Luna': 'Teologia (Aria) TN 2: vedi persone e cose nascoste nei dintorni; con le opp. anche quelle celate dalla magia.',
  'Tempesta dell’Aria': 'Attacco, Teologia (Aria) TN 3 su tutti a raggio 2–3: danni pari all’Anello dell’Aria e, per chi non resiste, Disorientato; con le opp. lo spingi anche via.',
  'Tocco della Natura': 'Teologia (Aria) TN 1: parli con gli animali per il resto della scena; non sono tenuti a ubbidirti.',
  'Vento Benedetto': 'Teologia (Aria) TN 2: un turbine rende difficile colpire chi vi sta vicino (terreno Oscurante) per 1 round più 1 per successo extra.',
  'Yari dell’Aria': 'Teologia (Aria) TN 1: impugni una lancia di vento, poco visibile, che ti aggiunge una opp. quando la usi. Con le opp. cambia forma o raddoppia.',
  // Invocazioni della Terra
  'Armatura della Terra': 'Teologia (Terra) TN 2: ti copri di un’armatura con resistenza pari all’Anello della Terra più i successi extra, per alcuni round.',
  'Balsamo di Jurōjin': 'Teologia (Terra) TN 1: per la scena un bersaglio vicino resiste a veleni e malattie con TN ridotto di 2 e non si ubriaca.',
  'Carezza della Terra': 'Teologia (Terra) TN 3: ripari un oggetto Danneggiato o Distrutto.',
  'Coraggio dei Sette Tuoni': 'Teologia (Terra) TN 2: alcuni compagni (quanti il tuo Anello) guadagnano compostezza per la scena.',
  'Muro di Terra': 'Teologia (Terra) TN 2: alzi un muro tra due punti, che può travolgere chi vi si trova. Con molte opp. diventa una fortificazione.',
  'Presa della Terra': 'Attacco, Teologia (Terra) TN 2: il suolo si spacca sotto un bersaglio, che subisce danni e rischia di cadere Prono.',
  'Saetta di Giada': 'Attacco, Teologia (Terra) TN 2: critico contro esseri Ultraterreni o Contaminati, con gravità pari ad Anello della Terra più successi extra. Sugli altri non fa nulla.',
  'Tetsubō della Terra': 'Teologia (Terra) TN 1: ti formi un tetsubō di pietra, più dannoso contro chi è a terra.',
  // Invocazioni del Fuoco
  'Acciaio Mordente': 'Teologia (Fuoco) TN 2: un’arma vicina aggiunge l’Anello del Fuoco al danno per 1 round più 1 per successo extra.',
  'Estinguere': 'Teologia (Fuoco) TN 3: spegni fino a tre fuochi comuni e recuperi 1 stanchezza per ciascuno.',
  'Emanare le Fiamme Interiori': 'Attacco, Teologia (Fuoco) TN 3: getti di fiamma su più bersagli (quanti l’Anello del Fuoco), danni pari all’Anello più i successi extra.',
  'Il Fuoco Purificatore': 'Attacco, Teologia (Fuoco) TN 1: un’esplosione lascia il bersaglio Frastornato; se non regge, prende anche danni e va In Fiamme.',
  'Grido di Battaglia di Matsu': 'Teologia (Fuoco), TN pari alla vigilanza più alta: una visione terribile aumenta il turbamento dei bersagli e può renderli Infuriati.',
  'Katana del Fuoco': 'Teologia (Fuoco) TN 1: impugni una lama di fiamma che infligge danni soprannaturali, fino a fine scena.',
  'Saggezza di Fukurokujin': 'Teologia (Fuoco) TN 1: aggiungi alle prove un dado Anello già girato su opp. e turbamento, per 1 round più 1 per successo extra.',
  // Invocazioni dell'Acqua
  'Benedizione di Inari': 'Teologia (Acqua) TN 2: fai comparire cibo per un numero di persone pari ad Anello dell’Acqua più successi extra.',
  'Bō dell’Acqua': 'Teologia (Acqua) TN 1: formi un bastone d’acqua che intrappola e che a ogni round può diventare un’altra arma da mischia.',
  'Cammino per la Pace Interiore': 'Teologia (Acqua) TN 2: togli stanchezza (Anello dell’Acqua più successi extra) a te o a un altro, una volta per scena a testa.',
  'Dominio di Suijin': 'Teologia (Acqua) TN 2: in uno specchio d’acqua vedi i dintorni di un altro che conosci. Con molte opp. puoi anche attraversarlo.',
  'L’Onda Impetuosa': 'Teologia (Acqua) TN 2, con acqua vicina: in combattimento sposti un bersaglio; fuori, raddoppi la sua velocità in acqua.',
  'Riflessi di P’an Ku': 'Teologia (Acqua) TN 2: scopri nome, origine, qualità e poteri nascosti di un oggetto.',
  // Rituali
  'Barriera sulla Soglia': 'Interludio, Teologia TN 2: proteggi un ingresso da un tipo di creatura, secondo l’anello usato, per un’ora più una per successo extra. Chi prova a passare deve superare una prova o viene respinto.',
  'Comunione con gli Spiriti': 'Teologia TN 1: chiedi agli spiriti di rilevare presenze, svelarti un fatto sul luogo o donarti un poco del loro elemento.',
  'Divinazione': 'Interludio, Teologia (Vuoto) TN 2: scegli un presagio che dà al bersaglio un dado Anello in più alla prossima prova di un gruppo di abilità. Se fallisci, il presagio lo sceglie il GM.',
  'Rito di Purificazione': 'Interludio, Teologia (Vuoto) TN 3: togli la condizione Afflitto a un massimo di cinque persone. Non cancella una Contaminazione già radicata.',
  // Shūji
  'Cadenza': 'Prova sociale (Aria): con le opp. nascondi nelle tue parole un messaggio segreto; costa meno se chi ascolta conosce la tecnica.',
  'Fruscio di Foglie': 'Quando spargi una voce (Aria), ogni opp. rende molto più difficile risalire a te (+2 al TN).',
  'Sussurri di Corte': 'Cortesia (Aria): metti in giro una diceria tra tutti i presenti; in un intrigo può darti Slancio.',
  'Discendenza Rivelata': 'Prova (Terra): con le opp. ricordi giuramenti, segreti e fatti sugli antenati della famiglia di chi hai davanti.',
  'Onesta Valutazione': 'Cortesia (Terra) TN 2: un bersaglio ignora uno svantaggio noto fino a fine scena.',
  'Peso del Dovere': 'Prova sociale (Terra): con le opp. capisci quale fallimento teme l’altro, o qual è il suo giri.',
  'Tattiche di Ostruzione': 'Prova sociale o marziale (Terra): fino al tuo prossimo turno, ogni opp. alza di 1 il TN delle prove del bersaglio che non sono rivolte a te.',
  'Distrazione Sensazionale': 'Prova sociale (Fuoco): attiri l’attenzione, così i bersagli sono meno attenti agli altri e più a te.',
  'Ravvivare le Braci': 'Prova sociale (Fuoco): incoraggi qualcuno, che con una sua distinzione potrà ritirare tre dadi anziché due.',
  'La Verità Corrode la Menzogna': 'Valutando un racconto (Fuoco), con 1 opp. stabilisci tu quale affermazione lo regge e che cosa fare per verificarla.',
  'Acque Poco Profonde': 'Prova sociale (Acqua): con le opp. scopri cosa desidera l’altro, o il suo ninjō.',
  'Pozzo del Desiderio': 'Offrendo un dono (Acqua), con 1 opp. rifiutarlo costa Gloria; accettarlo ti agevola nella prossima prova sociale con quella persona.',
  'Tutto in Burla': 'Commercio, Cortesia o Esibizione (Acqua): se hai perso Onore per una scortesia o per aver fatto leva su bassi istinti, ne recuperi 1 per opp.',
  'Risolutezza del Cortigiano': 'Supporto, 1 volta per scena, costa 1 Vuoto: riduci il turbamento quanto la tua Gloria (in gradi).',
  // Mahō e ninjutsu
  'Empio Fervore': 'Teologia (Fuoco), TN pari alla vigilanza: il bersaglio diventa Infuriato e può volgere a proprio favore la sua Contaminazione.',
  'Fomentare Infestazione': 'Teologia, TN pari alla vigilanza: la vittima diventa Afflitta. Un fallimento netto le fa capire il tentativo.',
  'Marchio della Profanazione': 'Teologia (Terra) TN 2: rianimi cadaveri come zombi e il terreno intorno diventa Profanato.',
  'Morsa dell’Angoscia': 'Attacco, Teologia (Acqua), TN pari alla vigilanza: danni soprannaturali che crescono con la tua Contaminazione.',
  'Sussurri Peccaminosi': 'Teologia (Aria) contro un bersaglio Afflitto: per alcuni round risponde con sincerità alle tue domande.',
  'Agguato': 'Iniziativa o attacco (Aria): se non sei in vista (copertura, folla), con 1 opp. ti perde chi ha vigilanza pari o inferiore ai tuoi gradi in Criminalità.',
  // Grado 2–5: Kata
  'Battaglia nella Mente': 'Iniziativa di un duello (Vuoto): 2 opp. impediscono all’avversario di aprire con una forma legata a un anello; altre opp. svelano sue tecniche.',
  'Colpire come il Vuoto': 'Prova marziale (Vuoto): 1 opp. cambia subito forma; 1 opp., se fallisci, concede un’altra azione non ancora usata nel turno (una volta per round).',
  'Colpo dell’Acqua che Scorre': 'Attacco e movimento TN 3 (Acqua) fino a raggio 2: danni pari all’Anello dell’Acqua e Sanguinante; chi non resiste subisce anche il danno base dell’arma.',
  'Colpo delle Foglie Cremisi': 'Attacco TN 4 (Terra): danni pari ad Anello della Terra più successi extra; l’avversario rischia di perdere un’arma a tua scelta.',
  'Colpo Trapassacuore': 'Attacco e movimento TN 4 (Fuoco): critico con gravità pari a letalità più successi extra, più duro da resistere. Se fallisci, resti tu Disorientato.',
  'Presa di Lord Hida': 'Allenamento (Vuoto), TN pari alla taglia: immobilizzi una creatura di taglia 3 o più e aiuti chi la attacca, fino al tuo prossimo turno.',
  'Scissione dell’Anima': 'Meditazione (Vuoto) TN 4: un’arma diventa Sacra e più letale contro gli esseri Ultraterreni, fino a fine del turno successivo.',
  'Stile della Luna Crescente': 'In Guardia, con 1 opp. prepari un contrattacco contro chi, a raggio 1–2, assale te o chi proteggi.',
  'Stile del Mondo che Scompare': 'Prova marziale (Fuoco): con le opp. il bersaglio resiste o resta Frastornato e accumula stanchezza.',
  'Stile della Montagna di Ferro': 'Prova marziale (Terra): con le opp. il bersaglio resiste o finisce Prono e accumula stanchezza.',
  'Stile dell’Onda che s’Infrange': 'Prova marziale (Acqua): con le opp. il bersaglio resiste o resta Sanguinante e accumula stanchezza.',
  'Stile del Respiro del Vento': 'Prova marziale (Aria): con le opp. il bersaglio resiste o resta Disorientato e accumula stanchezza.',
  'Valore di Lord Shiba': 'Una volta per sessione, Tattica (Vuoto) TN 2: i nemici devono mirare a te prima che ai compagni che proteggi, per tanti round quanto il grado di scuola.',
  'Valutazione Tattica': 'All’iniziativa, 1 opp. a scelta dell’anello: scopri un vantaggio e la resistenza di un nemico, sospendi gli svantaggi o forzi un vantaggio di qualcuno, oppure sfrutti il terreno.',
  'Colpo di Iaijutsu: Lama Crescente': 'Estrai un’arma Affilata e colpisci fino a raggio 1, TN pari alla vigilanza: danni pari alla letalità; chi è Compromesso non può difendersi.',
  'Colpo di Iaijutsu: Lama Incrociata': 'Attacco e movimento TN 2 estraendo un’arma Affilata, raggio 1–2: danni pari a letalità più successi extra.',
  'Colpo Tonante': 'Attacco (Aria) TN 3 su tutti nel raggio dell’arma: danno base, e chi non resiste viene spinto via di 2 lunghezze.',
  'Stile della Foresta di Ferro': 'Con un’arma ad asta, le opp. rendono pericoloso avvicinarsi: un bersaglio deve superare una prova per avanzare.',
  'Stile delle Lame Turbinanti': 'Attaccando con una seconda arma pronta, spendi opp. pari alla vigilanza del bersaglio per colpirlo anche con quella.',
  'Stile della Mano Aperta': 'Senz’armi con arma Intrappolante: ogni 2 opp. costringi un bersaglio a cambiare forma (i grandi possono resistere).',
  'Stile della Spira del Serpente': 'Con arma Intrappolante, le opp. bloccano le armi di un bersaglio (1 ciascuna) o lo immobilizzano (2).',
  'Stile della Valanga Travolgente': 'Con arma contundente, 1 opp.: fai danno anche fallendo di poco, oppure più danno a chi è Prono, in base ad Allenamento.',
  'Stile della Velata Minaccia': 'Con arma a una mano o senz’armi, le opp. infliggono un critico a un bersaglio ignaro o Disorientato.',
  'Trafiggere il Ventaglio': 'Tiro con TN pari a vigilanza più distanza: danni pari al doppio del danno base più successi extra.',
  'Stile della Grandine Battente': 'Tiro: le opp. spargono turbamento tra chi sta vicino al bersaglio; se questi resta Incapacitato, può subire anche un pesante critico.',
  // Kihō
  'Cavalcare le Nuvole': 'Meditazione (Aria) TN 2: ti muovi di una lunghezza in più, anche in verticale, ignorando il terreno e attutendo le cadute.',
  'Via del Salice': 'Meditazione (Aria) TN 3: i danni che subisci calano di 2 per ogni successo esplosivo tenuto dall’attaccante. Con 2 successi extra è anche più difficile colpirti.',
  'Afferrare il Drago della Terra': 'Meditazione (Terra) TN 2: attenui i critici fisici e, con 1 Vuoto, affatichi chi ti attacca. Con 3 successi extra i danni fisici subiti scendono a 1.',
  'Via del Terremoto': 'Senz’armi (Terra) TN 2: dopo le tue azioni o difese puoi far tremare il suolo sotto un bersaglio, che rischia danni e di cadere Prono.',
  'Incanalare il Drago del Fuoco': 'Meditazione (Fuoco) TN 2: resisti al clima estremo e, con 1 Vuoto, trasformi i danni da fuoco in sollievo dalla stanchezza. Con 2 successi extra incendi chi è vicino.',
  'Via della Stella Cadente': 'Senz’armi (Fuoco) TN 3: pugni e calci fanno più danno ai Frastornati. Con 3 successi extra travolgi un bersaglio con danni e fiamme.',
  'Cavalcare il Drago dell’Acqua': 'Meditazione (Acqua) TN 3: è più difficile bersagliarti con poteri soprannaturali. Con molti successi extra dissolvi gli effetti già in atto.',
  'Congelare la Linfa Vitale': 'Senz’armi (Acqua) TN 2: chi si difende dai tuoi colpi resta Immobilizzato, salvo subire 3 stanchezza. Con successi extra infliggi danni o un critico.',
  'Fermare gli Elementi': 'Meditazione (Vuoto) TN 4, scegli un elemento: puoi annullare dadi di chi lo usa contro di te (più dadi spendendo Vuoto).',
  'Sfiorare il Drago del Vuoto': 'Meditazione (Vuoto) TN 4: spendi le opp. come se Vuoto ed elementi fossero intercambiabili. Con 2 successi extra guadagni 1 Vuoto (una volta per scena).',
  'Tocco Mortale': 'Senz’armi (Vuoto) TN 3: senza spendere Vuoto, chi colpisci non può difendersi dal danno. Con molti successi extra stordisci, fai svenire o abbatti un gregario.',
  'Via della Spada Smussata': 'Meditazione TN 3: colpi senz’armi e armi improvvisate diventano potenti, durevoli e affilati. Con 2 successi extra infliggi critici ai vicini.',
  // Invocazioni dell'Aria
  'Appellarsi al Vento': 'Teologia (Aria) TN 4: voli fino a fine scena; con le opp. porti altri con te.',
  'Evoca Nebbia': 'Teologia (Aria) TN 2: crei un banco di nebbia che oscura; con le opp. segue qualcuno, si allarga o diventa gelo pericoloso.',
  'Falso Reame degli Spiriti Volpe': 'Teologia (Aria) TN 5: un paesaggio illusorio, smascherabile con una prova o toccandolo, per alcuni round.',
  'Maschera del Vento': 'Teologia (Aria) TN 3: assumi l’aspetto di un altro fino a fine scena; con 1 opp. anche la voce.',
  'Presa del Drago dell’Aria': 'Teologia (Aria) TN 4, raggio 3–5: il vento sposta un bersaglio; usata come attacco, lo può far schiantare.',
  'Rabbia di Kaze-no-Kami': 'Attacco, Teologia (Aria) TN 5: una tromba d’aria che a ogni tuo turno ferisce e disorienta chi non resiste.',
  'Segreti nel Vento': 'Teologia (Aria) TN 3: ascolti a distanza ciò che si dice in un luogo scelto, per 24 ore.',
  'Sorgi, Aria': 'Teologia (Aria) TN 6: evochi un Kami dell’Aria che combatte per te per alcuni round.',
  'Vapore degli Incubi': 'Attacco, Teologia (Aria) TN 4: il bersaglio vede la sua peggiore paura; se non la riconosce accumula molto turbamento.',
  // Invocazioni della Terra
  'Abbraccio di Kenro-Ji-Jin': 'Teologia (Terra) TN 2: aderisci a pareti di terra e pietra per 1 round più 1 per successo extra.',
  'Epicentro': 'Attacco, Teologia (Terra) TN 5: un terremoto attorno a te che a ogni tuo turno ferisce e atterra chi non resiste.',
  'Potere del Drago della Terra': 'Teologia (Terra) TN 4: aumenti la tenacia di un altro, per alcuni round.',
  'Simbolo della Terra': 'Teologia (Terra) TN 3: un sigillo che ferisce e respinge gli esseri Ultraterreni che si avvicinano.',
  'Sorgi, Terra': 'Teologia (Terra) TN 6: evochi un Kami della Terra che combatte per te per alcuni round.',
  'La Terra Diviene Cielo': 'Attacco, Teologia (Terra) TN 3: scagli un masso; il danno raddoppia se il bersaglio è già Prono.',
  'Tomba di Giada': 'Attacco, Teologia (Terra) TN 6: un essere Contaminato perde 1 punto in ogni anello a ogni suo turno; se uno arriva a 0 diventa giada.',
  'Vincolare l’Ombra': 'Attacco, Teologia (Terra) TN 3: un essere Ultraterreno che non resiste resta Immobilizzato e Ammutolito per alcuni round.',
  // Invocazioni del Fuoco
  'Ali della Fenice': 'Teologia (Fuoco) TN 4: voli con ali di fiamma; il terreno che sorvoli brucia, e chi vi si trova rischia danni.',
  'Armatura Radiosa': 'Teologia (Fuoco) TN 2: un’armatura avvampa; chi inizia il turno vicino a chi la porta va In Fiamme e resta Frastornato.',
  'Furia di Osano-wo': 'Attacco, Teologia (Fuoco) TN 5, solo all’aperto: un fulmine con danni pari ad Anello del Fuoco più il triplo dei successi extra.',
  'La Lama dell’Anima': 'Teologia (Fuoco) TN 4: impugni una katana o naginata di energia, i cui colpi ignorano ogni resistenza.',
  'Muro di Fuoco': 'Teologia (Fuoco) TN 4: un muro di fiamme tra due punti, che brucia chi si trova dove nasce.',
  'Sciame Famelico': 'Teologia (Fuoco) TN 3, consumando un oggetto: globi di fuoco ti seguono; spendili per aggiungere successi agli attacchi.',
  'Soffio del Drago del Fuoco': 'Attacco, Teologia (Fuoco) TN 4: una fiammata colpisce forte un bersaglio e, meno, chi gli sta accanto.',
  'Sorgi, Fiamma': 'Teologia (Fuoco) TN 6: evochi un Kami del Fuoco che combatte per te per alcuni round.',
  // Invocazioni dell'Acqua
  'Abbraccio di Suijin': 'Attacco, Teologia (Acqua) TN 4: l’acqua riempie i polmoni del bersaglio; se supera la tenacia, comincia a soffocare.',
  'Andatura delle Onde': 'Teologia (Acqua) TN 2: un bersaglio si muove liberamente in acqua senza affogare, fino a fine scena.',
  'Condanna dello Tsunami': 'Attacco, Teologia (Acqua) TN 4, con acqua: un’ondata ferisce più bersagli e può trascinare chi non resiste.',
  'Cuore del Drago dell’Acqua': 'Teologia (Acqua) TN 3: un bersaglio ottiene resistenza soprannaturale e recupera 1 stanchezza a round.',
  'Danza delle Stagioni': 'Teologia (Acqua) TN 3: congeli, sciogli o fai evaporare dell’acqua, creando ghiaccio, nebbia o fango.',
  'Energie Simpatetiche': 'Teologia (Acqua) TN 2: estendi a più bersagli un’invocazione persistente già attiva su uno di loro.',
  'Mani delle Maree': 'Teologia (Acqua) TN 5: scambi di posto te e altri; ciascuno accumula 2 turbamento.',
  'Onde Mutevoli': 'Teologia (Acqua) TN 4: ti trasformi in un animale di taglia 2 finché vuoi o finché resti cosciente.',
  'Sorgi, Acqua': 'Teologia (Acqua) TN 6, con molta acqua: evochi un Kami dell’Acqua che combatte per te per alcuni round.',
  // Rituali
  'Cerimonia del Tè': 'Una volta per sessione, in interludio, Esibizione (Vuoto) TN 2: tu e i partecipanti togliete 3 turbamento più i successi extra.',
  // Shūji
  'Falsa Apertura': 'In combattimento, Esibizione (Aria): con una finta rendi più facili i prossimi attacchi contro un bersaglio.',
  'Flettersi con la Tempesta': 'Prova sociale (Aria): con 1 opp. fai credere a qualcuno che tu abbia un certo vantaggio o svantaggio.',
  'Offerta del Lupo': 'Cortesia o Esibizione (Aria): per la scena gli altri ti attribuiscono un Onore più alto o più basso.',
  'Predare i Deboli': 'Cortesia (Aria) TN 1 su un Compromesso: deve smascherarsi, oppure perdere Gloria e uscire di scena.',
  'Valutazione dell’Artigiano': 'Osservando un’opera o un’esibizione (Aria), con 1 opp. intuisci anelli e tratti dell’autore o il suo atteggiamento.',
  'Il Vento Soffia in Due Versi': 'Cortesia o Esibizione (Aria): con le opp. aumenti la prossima Gloria guadagnata da qualcuno, o quella che dovrà rischiare.',
  'Esempio di Coraggio': 'Comando (Terra) TN 4: alzi la compostezza dei compagni, o la disciplina dell’armata in battaglia.',
  'L’Inamovibile Mano della Pace': 'Una volta per sessione, Comando (Terra) TN 5: un duello o una schermaglia diventa per qualche round un intrigo.',
  'Pilastro della Calma': 'Comando (Terra): coinvolgendo i condottieri, riduci di un livello l’intensità di un conflitto.',
  'Prima il Decoro': 'Comando o Cortesia (Terra): metti qualcuno sotto protezione; per aggredirlo il bersaglio deve pagare in Onore e turbamento.',
  'Alimentare le Fiamme': 'Prova sociale (Fuoco): con le opp. rendi Frastornati, o Infuriati, uno o più bersagli.',
  'Assalto Fulmineo': 'Una volta per scena, Comando (Fuoco) TN 3: alzi l’iniziativa dei presenti scelti, o in battaglia il panico di un drappello nemico.',
  'Esibizione Splendente': 'Arte, Giochi o Esibizione (Fuoco): con le opp. aumenti la prossima Gloria che ricevi nella scena.',
  'Rigirare il Coltello nella Piaga': 'Prova sociale (Fuoco): con le opp. fai pesare uno svantaggio noto su tutte le prove del bersaglio per la scena.',
  'Spavalderia': 'Giochi o Esibizione (Fuoco): per la scena gli altri ti attribuiscono una Gloria più alta o più bassa.',
  'Urlo di Battaglia': 'Comando o Esibizione (Fuoco) TN 2: i compagni aggiungono alle prove un dado Anello con opp. e turbamento, fino al turno dopo.',
  'Approccio Galleggiante': 'Cortesia (Acqua): entri o esci da una conversazione senza perdere Onore o Gloria.',
  'Flusso e Riflusso': 'Cortesia, Comando o Giochi (Acqua): per la scena puoi ribaltare un vantaggio noto del bersaglio (Complotto) o un suo svantaggio (Supporto).',
  'Manovra Sfuggente': 'Comando (Acqua) TN 2, in schermaglia o battaglia: guidi i tuoi in un terreno che li rende più difficili da colpire.',
  'Portamento Regale': 'Comando o Esibizione (Acqua): per la scena gli altri ti attribuiscono uno Status più alto o più basso.',
  'Tributari del Commercio': 'Una volta per scena, Commercio (Acqua) TN 1: scopri di avere già comprato un oggetto (rarità fino a 1 più successi extra), che paghi comunque.',
  'Decreto di Lady Doji': 'Una volta per sessione, Cortesia (Vuoto): alcuni bersagli non possono attaccarti per qualche round, finché non attacchi tu.',
  'Esaltare l’Anima': 'Prova sociale o di Teologia (Vuoto): con le opp. togli ad altri condizioni come Afflitto, Infuriato o Svenuto.',
  'Il Fato di un Samurai': 'Comando (Vuoto) TN 5: i compagni ignorano i critici minori fino a fine scena; in battaglia l’armata si rianima.',
  'Intuito di Lord Togashi': 'Una volta per sessione, Meditazione (Vuoto) TN 2: il GM ti dà un suggerimento su un dilemma.',
  'Ruggito di Lord Akodo': 'Una volta per sessione, Comando (Vuoto) TN 1: Frastornati tutti i nemici vicini.',
  'Sussurri di Lord Bayushi': 'Una volta per sessione, fuori dal combattimento, Criminalità (Vuoto) TN 2: trovi un informatore.',
  'Tutte le Arti Sono Una': 'Abilità marziale, Giochi o Esibizione (Vuoto) TN 4: padroneggi subito un’attività nuova, senza penalità.',
  'Velocità di Lady Shinjo': 'In interludio, a cavallo, Sopravvivenza (Vuoto) TN 2: arrivi in metà tempo.',
  // Ninjutsu
  'Colpo che Riduce al Silenzio': 'Attacco (Aria) TN 4: danno base e Ammutolito; chi è lontano non se ne accorge subito.',
  'Nube Nauseante': 'Medicina (Aria) TN 2, con due dosi di veleno: 3 danni avvelenati a tutti nei dintorni, senza resistenza.',
  'Pungiglione Mortale': 'Attacco (Aria) TN 3 con arma Occultabile e una dose di veleno: danni pari a letalità più successi extra, avvelenati.',
};

// Vantaggi e svantaggi: la regola è comune a tutti quelli dello stesso tipo.
const TRAIT = {
  distinzione: 'Quando questo tratto ti aiuta in una prova, puoi ritirare fino a due dadi a tua scelta.',
  passione: 'Dopo una prova legata a questa passione, togli 3 turbamento.',
  avversita: 'Quando questo tratto ti ostacola, devi ritirare due dadi con un successo; se poi la prova fallisce, guadagni 1 punto Vuoto.',
  ansieta: 'Dopo una prova che tocca questa ansietà prendi 3 turbamento; la prima volta in ogni scena guadagni 1 punto Vuoto.',
};

/** Promemoria di un potere, o null se non ancora scritto. */
// Regole in più rispetto a quelle del tipo.
const EXTRA = {
  'Trauma da battaglia': ' Vale per le prove legate alla battaglia; il GM può risparmiarti il turbamento se ti sei preso un momento per superare il trauma.',
};

/** Promemoria di un potere, o null se non ancora scritto. */
// Voci di cui non è stato possibile controllare la regola: meglio nessun promemoria che uno sbagliato.
const UNCHECKED = new Set(['Alleato [nome]', 'Trauma da battaglia']);

export const summaryOf = (p) => (TRAIT[p.kind] ? TRAIT[p.kind] + (EXTRA[p.name] || '') : TECHNIQUE[p.name] || null);

/** Potere pronto per le schede: testo completo se importato, altrimenti il promemoria. */
export function withText(p) {
  if (p.paras) return p;
  if (p.key.startsWith('s:')) {
    const school = SCHOOLS.find((x) => x.ability[0] === p.name);
    return school ? { ...p, paras: [school.ability[1]] } : p;
  }
  const brief = summaryOf(p);
  return brief ? { ...p, paras: ['## In breve', brief] } : p;
}
