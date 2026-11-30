import { genkiVocabulary, VocabWord } from './vocabularyData';

export type VerbGroup = 'ru' | 'u' | 'irr';

export interface ConjugatedForm {
  label: string;
  japanese: string;
  reading: string;
  spanish: string;
  minLesson?: number;
}

export interface VerbEntry {
  id: string;
  lesson?: number;
  dictionary: string;
  reading: string;
  romaji: string;
  spanish: string;
  group: VerbGroup;
  ruleNote: string;
  forms: {
    formal: ConjugatedForm[];
    short: ConjugatedForm[];
    advanced: ConjugatedForm[];
  };
}

export interface AdjEntry {
  id: string;
  lesson?: number;
  base: string;
  reading: string;
  romaji?: string;
  spanish: string;
  type: 'i' | 'na';
  forms: ConjugatedForm[];
}

interface RawVerbSpec {
  id: string;
  dict: string;
  reading: string;
  romaji: string;
  spanish: string;
  group: VerbGroup;
  stemJp: string;
  stemRd: string;
  masuStemJp: string;
  masuStemRd: string;
  naiStemJp: string;
  naiStemRd: string;
  teJp: string;
  teRd: string;
  taJp: string;
  taRd: string;
  potJp: string;
  potRd: string;
  volJp: string;
  volRd: string;
  pasJp: string;
  pasRd: string;
  cauJp: string;
  cauRd: string;
  ruleNote: string;
}

function buildVerb(s: RawVerbSpec): VerbEntry {
  const inf = s.spanish;
  return {
    id: s.id,
    dictionary: s.dict,
    reading: s.reading,
    romaji: s.romaji,
    spanish: s.spanish,
    group: s.group,
    ruleNote: s.ruleNote,
    forms: {
      formal: [
        { label: 'Presente / Futuro', japanese: `${s.masuStemJp}ます`, reading: `${s.masuStemRd}ます`, spanish: `${inf} (formal)`, minLesson: 3 },
        { label: 'Negativo', japanese: `${s.masuStemJp}ません`, reading: `${s.masuStemRd}ません`, spanish: `No ${inf.toLowerCase()}`, minLesson: 3 },
        { label: 'Pasado', japanese: `${s.masuStemJp}ました`, reading: `${s.masuStemRd}ました`, spanish: `${inf} (pasado)`, minLesson: 4 },
        { label: 'Pasado Negativo', japanese: `${s.masuStemJp}ませんでした`, reading: `${s.masuStemRd}ませんでした`, spanish: `No ${inf.toLowerCase()} (pasado)`, minLesson: 4 }
      ],
      short: [
        { label: 'Diccionario', japanese: s.dict, reading: s.reading, spanish: inf, minLesson: 8 },
        { label: 'Forma 〜ない (Neg.)', japanese: `${s.naiStemJp}ない`, reading: `${s.naiStemRd}ない`, spanish: `No ${inf.toLowerCase()} (casual)`, minLesson: 8 },
        { label: 'Forma 〜た (Pasado)', japanese: s.taJp, reading: s.taRd, spanish: `${inf} (pasado casual)`, minLesson: 9 },
        { label: 'Pasado Negativo', japanese: `${s.naiStemJp}なかった`, reading: `${s.naiStemRd}なかった`, spanish: `No ${inf.toLowerCase()} (pasado casual)`, minLesson: 9 },
        { label: 'Forma 〜て', japanese: s.teJp, reading: s.teRd, spanish: `Conector / petición (〜てください)`, minLesson: 6 }
      ],
      advanced: [
        { label: 'Potencial (poder)', japanese: s.potJp, reading: s.potRd, spanish: `Poder ${inf.toLowerCase()}`, minLesson: 13 },
        { label: 'Volitiva (hagamos)', japanese: s.volJp, reading: s.volRd, spanish: `¡Vamos a ${inf.toLowerCase()}!`, minLesson: 15 },
        { label: 'Pasiva', japanese: s.pasJp, reading: s.pasRd, spanish: `Ser ${inf.toLowerCase()} (pasiva)`, minLesson: 21 },
        { label: 'Causativa', japanese: s.cauJp, reading: s.cauRd, spanish: `Hacer/dejar ${inf.toLowerCase()}`, minLesson: 22 },
        { label: 'Condicional (〜たら)', japanese: `${s.taJp}ら`, reading: `${s.taRd}ら`, spanish: `Si / cuando ${inf.toLowerCase()}`, minLesson: 17 }
      ]
    }
  };
}

export const VERB_CONJUGATIONS: VerbEntry[] = [
  buildVerb({
    id: 'taberu', dict: '食べる', reading: 'たべる', romaji: 'taberu', spanish: 'Comer', group: 'ru',
    stemJp: '食べ', stemRd: 'たべ', masuStemJp: '食べ', masuStemRd: 'たべ',
    naiStemJp: '食べ', naiStemRd: 'たべ', teJp: '食べて', teRd: 'たべて', taJp: '食べた', taRd: 'たべた',
    potJp: '食べられる', potRd: 'たべられる', volJp: '食べよう', volRd: 'たべよう',
    pasJp: '食べられる', pasRd: 'たべられる', cauJp: '食べさせる', cauRd: 'たべさせる',
    ruleNote: 'Ru-verbo: solo se quita 「る」 y se añade la terminación.'
  }),
  buildVerb({
    id: 'miru', dict: '見る', reading: 'みる', romaji: 'miru', spanish: 'Ver / Mirar', group: 'ru',
    stemJp: '見', stemRd: 'み', masuStemJp: '見', masuStemRd: 'み',
    naiStemJp: '見', naiStemRd: 'み', teJp: '見て', teRd: 'みて', taJp: '見た', taRd: 'みた',
    potJp: '見られる', potRd: 'みられる', volJp: '見よう', volRd: 'みよう',
    pasJp: '見られる', pasRd: 'みられる', cauJp: '見させる', cauRd: 'みさせる',
    ruleNote: 'Ru-verbo: solo se quita 「る」 y se añade la terminación.'
  }),
  buildVerb({
    id: 'okiru', dict: '起きる', reading: 'おきる', romaji: 'okiru', spanish: 'Levantarse', group: 'ru',
    stemJp: '起き', stemRd: 'おき', masuStemJp: '起き', masuStemRd: 'おき',
    naiStemJp: '起き', naiStemRd: 'おき', teJp: '起きて', teRd: 'おきて', taJp: '起きた', taRd: 'おきた',
    potJp: '起きられる', potRd: 'おきられる', volJp: '起きよう', volRd: 'おきよう',
    pasJp: '起きられる', pasRd: 'おきられる', cauJp: '起きさせる', cauRd: 'おきさせる',
    ruleNote: 'Ru-verbo: solo se quita 「る」 y se añade la terminación.'
  }),
  buildVerb({
    id: 'nomu', dict: '飲む', reading: 'のむ', romaji: 'nomu', spanish: 'Beber', group: 'u',
    stemJp: '飲', stemRd: 'の', masuStemJp: '飲み', masuStemRd: 'のみ',
    naiStemJp: '飲ま', naiStemRd: 'のま', teJp: '飲んで', teRd: 'のんで', taJp: '飲んだ', taRd: 'のんだ',
    potJp: '飲める', potRd: 'のめる', volJp: '飲もう', volRd: 'のもう',
    pasJp: '飲まれる', pasRd: 'のまれる', cauJp: '飲ませる', cauRd: 'のませる',
    ruleNote: 'U-verbo en 「む」: み/ま/め/も, y forma て/た con 「んで・んだ」.'
  }),
  buildVerb({
    id: 'yomu', dict: '読む', reading: 'よむ', romaji: 'yomu', spanish: 'Leer', group: 'u',
    stemJp: '読', stemRd: 'よ', masuStemJp: '読み', masuStemRd: 'よみ',
    naiStemJp: '読ま', naiStemRd: 'よま', teJp: '読んで', teRd: 'よんで', taJp: '読んだ', taRd: 'よんだ',
    potJp: '読める', potRd: 'よめる', volJp: '読もう', volRd: 'よもう',
    pasJp: '読まれる', pasRd: 'よまれる', cauJp: '読ませる', cauRd: 'よませる',
    ruleNote: 'U-verbo en 「む」: み/ま/め/も, y forma て/た con 「んで・んだ」.'
  }),
  buildVerb({
    id: 'kaku', dict: '書く', reading: 'かく', romaji: 'kaku', spanish: 'Escribir', group: 'u',
    stemJp: '書', stemRd: 'か', masuStemJp: '書き', masuStemRd: 'かき',
    naiStemJp: '書か', naiStemRd: 'かか', teJp: '書いて', teRd: 'かいて', taJp: '書いた', taRd: 'かいた',
    potJp: '書ける', potRd: 'かける', volJp: '書こう', volRd: 'かこう',
    pasJp: '書かれる', pasRd: 'かかれる', cauJp: '書かせる', cauRd: 'かかせる',
    ruleNote: 'U-verbo en 「く」: き/か/け/こ, y forma て/た con 「いて・いた」.'
  }),
  buildVerb({
    id: 'hanasu', dict: '話す', reading: 'はなす', romaji: 'hanasu', spanish: 'Hablar', group: 'u',
    stemJp: '話', stemRd: 'はな', masuStemJp: '話し', masuStemRd: 'はなし',
    naiStemJp: '話さ', naiStemRd: 'はなさ', teJp: '話して', teRd: 'はなして', taJp: '話した', taRd: 'はなした',
    potJp: '話せる', potRd: 'はなせる', volJp: '話そう', volRd: 'はなそう',
    pasJp: '話される', pasRd: 'はなされる', cauJp: '話させる', cauRd: 'はなさせる',
    ruleNote: 'U-verbo en 「す」: し/さ/せ/そ, y forma て/た con 「して・した」.'
  }),
  buildVerb({
    id: 'matsu', dict: '待つ', reading: 'まつ', romaji: 'matsu', spanish: 'Esperar', group: 'u',
    stemJp: '待', stemRd: 'ま', masuStemJp: '待ち', masuStemRd: 'まち',
    naiStemJp: '待た', naiStemRd: 'また', teJp: '待って', teRd: 'まって', taJp: '待った', taRd: 'まった',
    potJp: '待てる', potRd: 'まてる', volJp: '待とう', volRd: 'まとう',
    pasJp: '待たれる', pasRd: 'またれる', cauJp: '待たせる', cauRd: 'またせる',
    ruleNote: 'U-verbo en 「つ」: ち/た/て/と, y forma て/た con 「って・った」.'
  }),
  buildVerb({
    id: 'kau', dict: '買う', reading: 'かう', romaji: 'kau', spanish: 'Comprar', group: 'u',
    stemJp: '買', stemRd: 'か', masuStemJp: '買い', masuStemRd: 'かい',
    naiStemJp: '買わ', naiStemRd: 'かわ', teJp: '買って', teRd: 'かって', taJp: '買った', taRd: 'かった',
    potJp: '買える', potRd: 'かえる', volJp: '買おう', volRd: 'かおう',
    pasJp: '買われる', pasRd: 'かわれる', cauJp: '買わせる', cauRd: 'かわせる',
    ruleNote: 'U-verbo en 「う」: en 〜ない usa 「わ」 (買わない), nunca 「あ」.'
  }),
  buildVerb({
    id: 'kaeru', dict: '帰る', reading: 'かえる', romaji: 'kaeru', spanish: 'Regresar a casa', group: 'u',
    stemJp: '帰', stemRd: 'かえ', masuStemJp: '帰り', masuStemRd: 'かえり',
    naiStemJp: '帰ら', naiStemRd: 'かえら', teJp: '帰って', teRd: 'かえって', taJp: '帰った', taRd: 'かえった',
    potJp: '帰れる', potRd: 'かえれる', volJp: '帰ろう', volRd: 'かえろう',
    pasJp: '帰られる', pasRd: 'かえられる', cauJp: '帰らせる', cauRd: 'かえらせる',
    ruleNote: 'U-verbo terminado en 「る」 (excepción): se conjuga como U-verbo (帰ります, 帰って).'
  }),
  buildVerb({
    id: 'iku', dict: '行く', reading: 'いく', romaji: 'iku', spanish: 'Ir', group: 'u',
    stemJp: '行', stemRd: 'い', masuStemJp: '行き', masuStemRd: 'いき',
    naiStemJp: '行か', naiStemRd: 'いか', teJp: '行って', teRd: 'いって', taJp: '行った', taRd: 'いった',
    potJp: '行ける', potRd: 'いける', volJp: '行こう', volRd: 'いこう',
    pasJp: '行かれる', pasRd: 'いかれる', cauJp: '行かせる', cauRd: 'いかせる',
    ruleNote: 'Excepción en forma て/た: 「行って・行った」 (en lugar de いいて).'
  }),
  buildVerb({
    id: 'suru', dict: 'する', reading: 'する', romaji: 'suru', spanish: 'Hacer', group: 'irr',
    stemJp: 'し', stemRd: 'し', masuStemJp: 'し', masuStemRd: 'し',
    naiStemJp: 'し', naiStemRd: 'し', teJp: 'して', teRd: 'して', taJp: 'した', taRd: 'した',
    potJp: 'できる', potRd: 'できる', volJp: 'しよう', volRd: 'しよう',
    pasJp: 'される', pasRd: 'される', cauJp: 'させる', cauRd: 'させる',
    ruleNote: 'Verbo irregular: potencial es 「できる」; pasiva 「される」; causativa 「させる」.'
  }),
  buildVerb({
    id: 'kuru', dict: '来る', reading: 'くる', romaji: 'kuru', spanish: 'Venir', group: 'irr',
    stemJp: '来', stemRd: 'き', masuStemJp: '来', masuStemRd: 'き',
    naiStemJp: '来', naiStemRd: 'こ', teJp: '来て', teRd: 'きて', taJp: '来た', taRd: 'きた',
    potJp: '来られる', potRd: 'こられる', volJp: '来よう', volRd: 'こよう',
    pasJp: '来られる', pasRd: 'こられる', cauJp: '来させる', cauRd: 'こさせる',
    ruleNote: 'Verbo irregular: cambia de lectura entre き (ます・て), く (くる) y こ (ない・よう).'
  })
];

export const ADJ_CONJUGATIONS: AdjEntry[] = [
  {
    id: 'takai',
    base: '高い',
    reading: 'たかい',
    spanish: 'Alto / Caro',
    type: 'i',
    forms: [
      { label: 'Presente', japanese: '高いです', reading: 'たかいです', spanish: 'Es caro / alto' },
      { label: 'Negativo', japanese: '高くないです', reading: 'たかくないです', spanish: 'No es caro' },
      { label: 'Pasado', japanese: '高かったです', reading: 'たかかったです', spanish: 'Era / fue caro' },
      { label: 'Pasado Negativo', japanese: '高くなかったです', reading: 'たかくなかったです', spanish: 'No era / fue caro' },
      { label: 'Forma 〜て', japanese: '高くて', reading: 'たかくて', spanish: 'Caro y... (conector)' }
    ]
  },
  {
    id: 'tanoshii',
    base: '楽しい',
    reading: 'たのしい',
    spanish: 'Divertido',
    type: 'i',
    forms: [
      { label: 'Presente', japanese: '楽しいです', reading: 'たのしいです', spanish: 'Es divertido' },
      { label: 'Negativo', japanese: '楽しくないです', reading: 'たのしくないです', spanish: 'No es divertido' },
      { label: 'Pasado', japanese: '楽しかったです', reading: 'たのしかったです', spanish: 'Fue divertido' },
      { label: 'Pasado Negativo', japanese: '楽しくなかったです', reading: 'たのしくなかったです', spanish: 'No fue divertido' },
      { label: 'Forma 〜て', japanese: '楽しくて', reading: 'たのしくて', spanish: 'Divertido y...' }
    ]
  },
  {
    id: 'ii',
    base: 'いい (良い)',
    reading: 'いい',
    spanish: 'Bueno (irregular)',
    type: 'i',
    forms: [
      { label: 'Presente', japanese: 'いいです', reading: 'いいです', spanish: 'Es bueno' },
      { label: 'Negativo', japanese: 'よくないです', reading: 'よくないです', spanish: 'No es bueno' },
      { label: 'Pasado', japanese: 'よかったです', reading: 'よかったです', spanish: 'Fue bueno / Qué bien' },
      { label: 'Pasado Negativo', japanese: 'よくなかったです', reading: 'よくなかったです', spanish: 'No fue bueno' },
      { label: 'Forma 〜て', japanese: 'よくて', reading: 'よくて', spanish: 'Bueno y...' }
    ]
  },
  {
    id: 'shizuka',
    base: '静か',
    reading: 'しずか',
    spanish: 'Tranquilo / Silencioso',
    type: 'na',
    forms: [
      { label: 'Presente', japanese: '静かです', reading: 'しずかです', spanish: 'Es tranquilo' },
      { label: 'Negativo', japanese: '静かじゃないです', reading: 'しずかじゃないです', spanish: 'No es tranquilo' },
      { label: 'Pasado', japanese: '静かでした', reading: 'しずかでした', spanish: 'Era tranquilo' },
      { label: 'Pasado Negativo', japanese: '静かじゃなかったです', reading: 'しずかじゃなかったです', spanish: 'No era tranquilo' },
      { label: 'Forma 〜て', japanese: '静かで', reading: 'しずかで', spanish: 'Tranquilo y...' }
    ]
  },
  {
    id: 'kirei',
    base: 'きれい',
    reading: 'きれい',
    spanish: 'Hermoso / Limpio',
    type: 'na',
    forms: [
      { label: 'Presente', japanese: 'きれいです', reading: 'きれいです', spanish: 'Es hermoso' },
      { label: 'Negativo', japanese: 'きれいじゃないです', reading: 'きれいじゃないです', spanish: 'No es hermoso' },
      { label: 'Pasado', japanese: 'きれいでした', reading: 'きれいでした', spanish: 'Era hermoso' },
      { label: 'Pasado Negativo', japanese: 'きれいじゃなかったです', reading: 'きれいじゃなかったです', spanish: 'No era hermoso' },
      { label: 'Forma 〜て', japanese: 'きれいで', reading: 'きれいで', spanish: 'Hermoso y...' }
    ]
  },
  {
    id: 'genki',
    base: '元気',
    reading: 'げんき',
    spanish: 'Saludable / Con energía',
    type: 'na',
    forms: [
      { label: 'Presente', japanese: '元気です', reading: 'げんきです', spanish: 'Está con energía' },
      { label: 'Negativo', japanese: '元気じゃないです', reading: 'げんきじゃないです', spanish: 'No está con energía' },
      { label: 'Pasado', japanese: '元気でした', reading: 'げんきでした', spanish: 'Estaba con energía' },
      { label: 'Pasado Negativo', japanese: '元気じゃなかったです', reading: 'げんきじゃなかったです', spanish: 'No estaba con energía' },
      { label: 'Forma 〜て', japanese: '元気で', reading: 'げんきで', spanish: 'Con energía y...' }
    ]
  }
];

const godanEndings: Record<
  string,
  { i: string; a: string; e: string; o: string; te: string; ta: string }
> = {
  う: { i: 'い', a: 'わ', e: 'え', o: 'お', te: 'って', ta: 'った' },
  つ: { i: 'ち', a: 'た', e: 'て', o: 'と', te: 'って', ta: 'った' },
  る: { i: 'り', a: 'ら', e: 'れ', o: 'ろ', te: 'って', ta: 'った' },
  む: { i: 'み', a: 'ま', e: 'め', o: 'も', te: 'んで', ta: 'んだ' },
  ぶ: { i: 'び', a: 'ば', e: 'べ', o: 'ぼ', te: 'んで', ta: 'んだ' },
  ぬ: { i: 'に', a: 'な', e: 'ね', o: 'の', te: 'んで', ta: 'んだ' },
  く: { i: 'き', a: 'か', e: 'け', o: 'こ', te: 'いて', ta: 'いた' },
  ぐ: { i: 'ぎ', a: 'が', e: 'げ', o: 'ご', te: 'いで', ta: 'いだ' },
  す: { i: 'し', a: 'さ', e: 'せ', o: 'そ', te: 'して', ta: 'した' }
};

function buildVerbFromVocab(w: VocabWord): VerbEntry {
  const jp = w.japanese;
  const rd = w.furigana;

  if (w.pos === 'verb-irr') {
    if (jp.endsWith('する') || rd.endsWith('する')) {
      const sJp = jp.slice(0, -2);
      const sRd = rd.slice(0, -2);
      return buildVerb({
        id: w.id, dict: jp, reading: rd, romaji: w.romaji, spanish: w.spanish, group: 'irr',
        stemJp: sJp, stemRd: sRd, masuStemJp: `${sJp}し`, masuStemRd: `${sRd}し`,
        naiStemJp: `${sJp}し`, naiStemRd: `${sRd}し`, teJp: `${sJp}して`, teRd: `${sRd}して`,
        taJp: `${sJp}した`, taRd: `${sRd}した`, potJp: `${sJp}できる`, potRd: `${sRd}できる`,
        volJp: `${sJp}しよう`, volRd: `${sRd}しよう`, pasJp: `${sJp}される`, pasRd: `${sRd}される`,
        cauJp: `${sJp}させる`, cauRd: `${sRd}させる`,
        ruleNote: 'Verbo irregular (〜する): cambia a し / できる / しよう / される / させる.'
      });
    }
    const pJp = jp.replace(/来る|くる$/, '');
    const pRd = rd.replace(/くる$/, '');
    return buildVerb({
      id: w.id, dict: jp, reading: rd, romaji: w.romaji, spanish: w.spanish, group: 'irr',
      stemJp: pJp, stemRd: pRd, masuStemJp: `${pJp}来`, masuStemRd: `${pRd}き`,
      naiStemJp: `${pJp}来`, naiStemRd: `${pRd}こ`, teJp: `${pJp}来て`, teRd: `${pRd}きて`,
      taJp: `${pJp}来た`, taRd: `${pRd}きた`, potJp: `${pJp}来られる`, potRd: `${pRd}こられる`,
      volJp: `${pJp}来よう`, volRd: `${pRd}こよう`, pasJp: `${pJp}来られる`, pasRd: `${pRd}こられる`,
      cauJp: `${pJp}来させる`, cauRd: `${pRd}こさせる`,
      ruleNote: 'Verbo irregular 「来る」: la lectura cambia entre き (ます/て), く (diccionario) y こ (ない/よう).'
    });
  }

  if (w.pos === 'verb-ru') {
    const sJp = jp.slice(0, -1);
    const sRd = rd.slice(0, -1);
    return buildVerb({
      id: w.id, dict: jp, reading: rd, romaji: w.romaji, spanish: w.spanish, group: 'ru',
      stemJp: sJp, stemRd: sRd, masuStemJp: sJp, masuStemRd: sRd,
      naiStemJp: sJp, naiStemRd: sRd, teJp: `${sJp}て`, teRd: `${sRd}て`,
      taJp: `${sJp}た`, taRd: `${sRd}た`, potJp: `${sJp}られる`, potRd: `${sRd}られる`,
      volJp: `${sJp}よう`, volRd: `${sRd}よう`, pasJp: `${sJp}られる`, pasRd: `${sRd}られる`,
      cauJp: `${sJp}させる`, cauRd: `${sRd}させる`,
      ruleNote: 'Ru-verbo (一段): solo se quita 「る」 y se añade la terminación.'
    });
  }

  // verb-u
  const lastChar = rd.slice(-1);
  const m = godanEndings[lastChar] || godanEndings['る'];
  const sJp = jp.slice(0, -1);
  const sRd = rd.slice(0, -1);
  const isIku = jp.endsWith('行く') || rd.endsWith('いく');
  const teSuf = isIku ? 'って' : m.te;
  const taSuf = isIku ? 'った' : m.ta;
  const isAru = jp === 'ある' || jp.endsWith('がある');

  return buildVerb({
    id: w.id, dict: jp, reading: rd, romaji: w.romaji, spanish: w.spanish, group: 'u',
    stemJp: sJp, stemRd: sRd,
    masuStemJp: `${sJp}${m.i}`, masuStemRd: `${sRd}${m.i}`,
    naiStemJp: isAru ? jp.replace(/ある$/, '') : `${sJp}${m.a}`,
    naiStemRd: isAru ? rd.replace(/ある$/, '') : `${sRd}${m.a}`,
    teJp: `${sJp}${teSuf}`, teRd: `${sRd}${teSuf}`,
    taJp: `${sJp}${taSuf}`, taRd: `${sRd}${taSuf}`,
    potJp: `${sJp}${m.e}る`, potRd: `${sRd}${m.e}る`,
    volJp: `${sJp}${m.o}う`, volRd: `${sRd}${m.o}う`,
    pasJp: `${sJp}${m.a}れる`, pasRd: `${sRd}${m.a}れる`,
    cauJp: `${sJp}${m.a}せる`, cauRd: `${sRd}${m.a}せる`,
    ruleNote: isIku
      ? 'U-verbo 「行く」 (excepción en て/た): usa 「行って・行った」 en lugar de 「いて」.'
      : isAru
      ? 'U-verbo 「ある」: su forma negativa corta es 「ない / なかった」.'
      : `U-verbo en 「${lastChar}」: raíz ${m.i}/${m.a}/${m.e}/${m.o} y forma て/た con 「${m.te}・${m.ta}」.`
  });
}

function buildAdjFromVocab(w: VocabWord): AdjEntry {
  const jp = w.japanese;
  const rd = w.furigana;
  if (w.pos === 'adj-i') {
    const sJp = jp.slice(0, -1);
    const sRd = rd.slice(0, -1);
    return {
      id: w.id,
      lesson: w.lesson,
      base: jp,
      reading: rd,
      romaji: w.romaji,
      spanish: w.spanish,
      type: 'i',
      forms: [
        { label: 'Presente', japanese: `${jp}です`, reading: `${rd}です`, spanish: `${w.spanish} (presente)`, minLesson: 5 },
        { label: 'Negativo', japanese: `${sJp}くないです`, reading: `${sRd}くないです`, spanish: `No ${w.spanish.toLowerCase()}`, minLesson: 5 },
        { label: 'Pasado', japanese: `${sJp}かったです`, reading: `${sRd}かったです`, spanish: `${w.spanish} (pasado)`, minLesson: 5 },
        { label: 'Pasado Negativo', japanese: `${sJp}くなかったです`, reading: `${sRd}くなかったです`, spanish: `No ${w.spanish.toLowerCase()} (pasado)`, minLesson: 5 },
        { label: 'Forma 〜て', japanese: `${sJp}くて`, reading: `${sRd}くて`, spanish: `${w.spanish} y...`, minLesson: 7 }
      ]
    };
  }
  return {
    id: w.id,
    lesson: w.lesson,
    base: jp,
    reading: rd,
    romaji: w.romaji,
    spanish: w.spanish,
    type: 'na',
    forms: [
      { label: 'Presente', japanese: `${jp}です`, reading: `${rd}です`, spanish: `${w.spanish} (presente)`, minLesson: 5 },
      { label: 'Negativo', japanese: `${jp}じゃないです`, reading: `${rd}じゃないです`, spanish: `No ${w.spanish.toLowerCase()}`, minLesson: 5 },
      { label: 'Pasado', japanese: `${jp}でした`, reading: `${rd}でした`, spanish: `${w.spanish} (pasado)`, minLesson: 5 },
      { label: 'Pasado Negativo', japanese: `${jp}じゃなかったです`, reading: `${rd}じゃなかったです`, spanish: `No ${w.spanish.toLowerCase()} (pasado)`, minLesson: 5 },
      { label: 'Forma 〜て', japanese: `${jp}で`, reading: `${rd}で`, spanish: `${w.spanish} y...`, minLesson: 7 }
    ]
  };
}

const vocabByReadingOrJp = new Map<string, VocabWord>();
for (const w of genkiVocabulary) {
  vocabByReadingOrJp.set(w.japanese, w);
  vocabByReadingOrJp.set(w.furigana, w);
}

const curatedVerbsEnriched: VerbEntry[] = VERB_CONJUGATIONS.map(v => {
  const match = vocabByReadingOrJp.get(v.dictionary) || vocabByReadingOrJp.get(v.reading);
  return match ? { ...v, lesson: match.lesson } : v;
});

const seenVerbKeys = new Set(curatedVerbsEnriched.flatMap(v => [v.dictionary, v.reading]));

export const ALL_VERB_CONJUGATIONS: VerbEntry[] = [
  ...curatedVerbsEnriched,
  ...genkiVocabulary
    .filter(w => w.pos.startsWith('verb') && !seenVerbKeys.has(w.japanese) && !seenVerbKeys.has(w.furigana))
    .map(w => ({ ...buildVerbFromVocab(w), lesson: w.lesson }))
];

const curatedAdjsEnriched: AdjEntry[] = ADJ_CONJUGATIONS.map(a => {
  const match = vocabByReadingOrJp.get(a.base) || vocabByReadingOrJp.get(a.reading);
  return match ? { ...a, lesson: match.lesson, romaji: match.romaji } : a;
});

const seenAdjKeys = new Set(curatedAdjsEnriched.flatMap(a => [a.base, a.reading]));

export const ALL_ADJ_CONJUGATIONS: AdjEntry[] = [
  ...curatedAdjsEnriched,
  ...genkiVocabulary
    .filter(w => w.pos.startsWith('adj') && !seenAdjKeys.has(w.japanese) && !seenAdjKeys.has(w.furigana))
    .map(buildAdjFromVocab)
];
