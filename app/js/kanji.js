// Scrittura in kanji dei nomi generati dall'app: resa per assonanza, modificabile nella scheda.
const FAMILY = {
  Hida: '飛騨', Hiruma: '比留間', Kaiu: '海宇', Kuni: '久邇', Yasuki: '安木', Asahina: '朝比奈', Daidoji: '大道寺', Doji: '堂寺', Kakita: '柿田',
  Agasha: '阿賀沙', Kitsuki: '杵築', Mirumoto: '見本', Akodo: '赤堂', Ikoma: '生駒', Kitsu: '木津', Matsu: '松', Asako: '朝子', Isawa: '伊沢',
  Kaito: '海斗', Shiba: '柴', Bayushi: '馬寄', Shosuro: '庄代', Soshi: '曽志', Yogo: '余呉', Ide: '井出', Iuchi: '井内', Moto: '本', Shinjo: '新城', Utaku: '宇多久',
};

const GIVEN = Object.fromEntries(('Aiko:愛子 Akemi:明美 Asami:麻美 Chiyo:千代 Emiko:恵美子 Fumiko:文子 Hanae:花枝 Haruka:遥 Hisako:久子 Izumi:泉 Kaede:楓 Kasumi:霞 Kiyomi:清美 '
  + 'Madoka:円 Masako:雅子 Michiko:美智子 Midori:緑 Naoko:直子 Natsuki:夏樹 Reiko:玲子 Sayuri:小百合 Setsuko:節子 Shizue:静江 Sumiko:澄子 Tamaki:環 Tomoe:巴 '
  + 'Yasuko:康子 Yoshino:吉野 Yukari:紫 Yumiko:弓子 Akihiro:明弘 Daisuke:大輔 Eiji:英二 Fumio:文雄 Genzo:源三 Haruto:春人 Hideaki:秀明 Hiroshi:浩 Isamu:勇 '
  + 'Jiro:次郎 Kazuo:一雄 Kenshin:謙信 Masaru:勝 Michio:道夫 Naoki:直樹 Noboru:昇 Osamu:修 Raizo:雷蔵 Ryoichi:良一 Satoshi:聡 Shigeru:茂 Susumu:進 '
  + 'Tadashi:忠 Takeshi:武 Tetsuo:哲夫 Tomio:富雄 Toshiro:敏郎 Yasuhiro:康弘 Yoshiro:義郎 Yuichi:雄一').split(' ').map((pair) => pair.split(':')));

/** Kanji proposti per il personaggio: famiglia e nome, quando l'app li conosce. */
export const suggestKanji = (ch) => [FAMILY[ch.family], GIVEN[ch.name?.trim()]].filter(Boolean).join(' ');
