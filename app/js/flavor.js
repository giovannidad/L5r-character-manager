// Spunti narrativi originali e nomi per la generazione casuale.
export const NAMES = {
  f: ['Aiko', 'Akemi', 'Asami', 'Chiyo', 'Emiko', 'Fumiko', 'Hanae', 'Haruka', 'Hisako', 'Izumi', 'Kaede', 'Kasumi', 'Kiyomi', 'Madoka', 'Masako', 'Michiko', 'Midori', 'Naoko', 'Natsuki', 'Reiko', 'Sayuri', 'Setsuko', 'Shizue', 'Sumiko', 'Tamaki', 'Tomoe', 'Yasuko', 'Yoshino', 'Yukari', 'Yumiko'],
  m: ['Akihiro', 'Daisuke', 'Eiji', 'Fumio', 'Genzo', 'Haruto', 'Hideaki', 'Hiroshi', 'Isamu', 'Jiro', 'Kazuo', 'Kenshin', 'Masaru', 'Michio', 'Naoki', 'Noboru', 'Osamu', 'Raizo', 'Ryoichi', 'Satoshi', 'Shigeru', 'Susumu', 'Tadashi', 'Takeshi', 'Tetsuo', 'Tomio', 'Toshiro', 'Yasuhiro', 'Yoshiro', 'Yuichi'],
};

export const PROMPTS = {
  lord: ['Un daimyō provinciale anziano e sospettoso', 'Una magistrata del clan inflessibile ma giusta', 'Il governatore di una città portuale, più mercante che guerriero', 'Una generale reduce da molte campagne', 'Un siniscalco ambizioso che vede lontano', 'La custode di un santuario influente a corte', 'Un giovane daimyō appena succeduto al padre'],
  giri: {
    Bushi: ['Proteggere con la vita l’erede del mio signore', 'Sorvegliare un valico conteso e riferire ogni movimento', 'Addestrare la nuova leva prima della prossima campagna', 'Dare la caccia a una banda che taglieggia i villaggi del mio signore'],
    Cortigiano: ['Ottenere un’alleanza matrimoniale vantaggiosa per la famiglia', 'Recuperare il favore di un clan offeso', 'Scoprire chi diffonde voci sul mio signore', 'Negoziare i diritti su una miniera contesa'],
    Artigiano: ['Creare un dono degno della corte Imperiale', 'Restaurare una reliquia di famiglia prima della festa del raccolto', 'Fortificare un avamposto trascurato'],
    Shugenja: ['Placare i kami inquieti di una valle del mio signore', 'Custodire una pergamena che nessuno deve leggere', 'Consigliare il mio signore sui presagi avversi'],
    Shinobi: ['Sorvegliare in segreto un alleato del clan sospettato di tradimento', 'Far sparire le prove di un errore del mio signore', 'Infiltrarmi sotto falso nome nella corte di un rivale'],
    Monaco: ['Accompagnare un pellegrinaggio e riportarlo a casa intatto', 'Custodire un piccolo tempio in una terra turbolenta', 'Portare un antico insegnamento a chi lo ha dimenticato'],
  },
  ninjo: ['Vendicare un fratello la cui morte è stata archiviata come incidente', 'Conquistare l’affetto di una persona promessa a un altro', 'Superare un rivale che ha sempre ricevuto ogni lode', 'Scoprire la verità sulle mie origini', 'Creare un’opera che sopravviva al mio nome', 'Proteggere la gente comune anche contro gli ordini', 'Trovare un’Illuminazione che il dovere non concede', 'Riscattare il disonore di un genitore', 'Vivere in pace lontano dalle corti', 'Ottenere il riconoscimento sincero del mio signore'],
  mentor: ['Un sensei severo che non mi ha mai fatto un complimento', 'Mia nonna, che mi insegnò a leggere gli animi', 'Un rōnin incontrato una sola estate', 'Un monaco anziano che rispondeva solo con domande', 'Il mio primo comandante, morto sotto i miei occhi', 'Una sorella maggiore brillante e spietata', 'Un rivale di dōjō diventato la mia unità di misura'],
  q14: ['Una cicatrice sottile sul sopracciglio; porta sempre un fermaglio di giada', 'Parla pochissimo e osserva tutto; ha una sciarpa sbiadita che non toglie mai', 'Sorride con facilità; il fodero è inciso con onde', 'Postura impeccabile e mani macchiate d’inchiostro', 'Si morde il labbro quando riflette; porta un netsuke a forma di volpe', 'Statura che riempie le porte; una benda da guerra annodata al polso'],
  q15: ['Diventa gelidamente cortese', 'Stringe l’elsa fino a sbiancare le nocche', 'Parla troppo e troppo in fretta', 'Si chiude nel silenzio e conta i respiri', 'Scoppia in una risata fuori luogo', 'La voce si abbassa a un sussurro tagliente'],
  q16: ['Un debito d’onore verso una famiglia di un clan rivale', 'Un’amicizia epistolare con qualcuno della Gru', 'Ricordi amari di una schermaglia di confine', 'Un fidanzamento combinato e mai celebrato', 'La stima di un ordine di monaci che mi ospitò'],
  q17: ['Orgogliosi ma esigenti: vorrebbero di più', 'La madre mi sostiene, il padre non approva le mie scelte', 'Di facciata siamo devoti; in realtà non ci parliamo', 'Mi considerano la speranza della famiglia', 'Sono morti; ne onoro il ricordo presso l’altare domestico'],
  q20: ['In battaglia, coprendo la ritirata dei compagni', 'Di vecchiaia, dopo aver formato un erede degno', 'Con un seppuku che ristabilisca l’onore del clan', 'In duello, contro l’unico avversario che rispetto', 'In silenzio, per un segreto che morirà con me'],
};
