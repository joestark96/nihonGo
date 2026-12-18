import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Volume2 } from 'lucide-react';
import { genkiVocabulary } from '../../data/vocabularyData';
import { kanjiList } from '../../data/kanjiData';
import { ALL_VERB_CONJUGATIONS, ALL_ADJ_CONJUGATIONS } from '../../data/conjugationData';
import { sound } from '../../services/sound';

interface DictEntry {
  surface: string;
  reading: string;
  romaji?: string;
  spanish: string;
  tag?: string;
}

const CORE_GRAMMAR_DICT: DictEntry[] = [
  // Multi-word & grammar expressions
  { surface: 'じゃありません', reading: 'じゃありません', romaji: 'ja arimasen', spanish: 'no es / no son (formal)', tag: 'Gramática' },
  { surface: 'ではありません', reading: 'ではありません', romaji: 'dewa arimasen', spanish: 'no es (formal)', tag: 'Gramática' },
  { surface: 'じゃなかったです', reading: 'じゃなかったです', romaji: 'ja nakatta desu', spanish: 'no era / no fue', tag: 'Gramática' },
  { surface: 'おねがいします', reading: 'おねがいします', romaji: 'onegaishimasu', spanish: 'por favor', tag: 'Expresión' },
  { surface: 'お願いします', reading: 'おねがいします', romaji: 'onegaishimasu', spanish: 'por favor', tag: 'Expresión' },
  { surface: 'ありがとうございます', reading: 'ありがとうございます', romaji: 'arigatou gozaimasu', spanish: 'muchas gracias', tag: 'Expresión' },
  { surface: 'すみません', reading: 'すみません', romaji: 'sumimasen', spanish: 'disculpe / perdón', tag: 'Expresión' },
  { surface: 'ください', reading: 'ください', romaji: 'kudasai', spanish: 'por favor (deme / haga)', tag: 'Gramática' },
  { surface: 'ませんか', reading: 'ませんか', romaji: 'masen ka', spanish: '¿no quieres / te gustaría...?', tag: 'Gramática' },
  { surface: 'ましょう', reading: 'ましょう', romaji: 'mashou', spanish: '¡hagamos...! / vamos a...', tag: 'Gramática' },
  { surface: 'ませんでした', reading: 'ませんでした', romaji: 'masen deshita', spanish: 'pasado negativo formal', tag: 'Verbo' },
  { surface: 'ました', reading: 'ました', romaji: 'mashita', spanish: 'pasado formal', tag: 'Verbo' },
  { surface: 'ません', reading: 'ません', romaji: 'masen', spanish: 'negativo formal', tag: 'Verbo' },
  { surface: 'ます', reading: 'ます', romaji: 'masu', spanish: 'presente/futuro formal', tag: 'Verbo' },
  { surface: 'でした', reading: 'でした', romaji: 'deshita', spanish: 'era / fue (formal)', tag: 'Cópula' },
  { surface: 'です', reading: 'です', romaji: 'desu', spanish: 'ser / estar (formal)', tag: 'Cópula' },
  { surface: 'ています', reading: 'ています', romaji: 'te imasu', spanish: 'estar haciendo / estado continuo', tag: 'Gramática' },
  { surface: 'ていました', reading: 'ていました', romaji: 'te imashita', spanish: 'estaba haciendo', tag: 'Gramática' },
  { surface: 'てもいいです', reading: 'てもいいです', romaji: 'te mo ii desu', spanish: 'se puede / está permitido', tag: 'Gramática' },
  { surface: 'てはいけません', reading: 'てはいけません', romaji: 'te wa ikemasen', spanish: 'no se debe / está prohibido', tag: 'Gramática' },
  { surface: 'と思います', reading: 'とおもいます', romaji: 'to omoimasu', spanish: 'creo que / pienso que', tag: 'Gramática' },
  { surface: 'つもりです', reading: 'つもりです', romaji: 'tsumori desu', spanish: 'tener la intención de', tag: 'Gramática' },
  { surface: 'ことがあります', reading: 'ことがあります', romaji: 'koto ga arimasu', spanish: 'haber tenido la experiencia de', tag: 'Gramática' },
  { surface: 'ことができます', reading: 'ことができます', romaji: 'koto ga dekimasu', spanish: 'poder / ser capaz de', tag: 'Gramática' },
  { surface: 'かもしれません', reading: 'かもしれません', romaji: 'kamoshiremasen', spanish: 'tal vez / puede que', tag: 'Gramática' },
  { surface: 'でしょう', reading: 'でしょう', romaji: 'deshou', spanish: 'probablemente / ¿verdad?', tag: 'Gramática' },
  { surface: 'たいです', reading: 'たいです', romaji: 'tai desu', spanish: 'querer (hacer algo)', tag: 'Gramática' },
  { surface: 'ほしい', reading: 'ほしい', romaji: 'hoshii', spanish: 'querer (un objeto)', tag: 'Adjetivo' },
  { surface: 'ほうがいい', reading: 'ほうがいい', romaji: 'hou ga ii', spanish: 'es mejor / conviene', tag: 'Gramática' },
  { surface: 'から', reading: 'から', romaji: 'kara', spanish: 'desde / porque', tag: 'Partícula' },
  { surface: 'まで', reading: 'まで', romaji: 'made', spanish: 'hasta', tag: 'Partícula' },
  { surface: 'より', reading: 'より', romaji: 'yori', spanish: 'que (comparación)', tag: 'Partícula' },
  { surface: 'ので', reading: 'ので', romaji: 'node', spanish: 'porque / ya que', tag: 'Conector' },
  { surface: 'のに', reading: 'のに', romaji: 'noni', spanish: 'a pesar de que', tag: 'Conector' },
  { surface: 'けど', reading: 'けど', romaji: 'kedo', spanish: 'pero / aunque', tag: 'Conector' },
  { surface: 'でも', reading: 'でも', romaji: 'demo', spanish: 'pero / sin embargo', tag: 'Conector' },
  { surface: 'そして', reading: 'そして', romaji: 'soshite', spanish: 'y entonces / además', tag: 'Conector' },
  { surface: 'それから', reading: 'それから', romaji: 'sorekara', spanish: 'después de eso', tag: 'Conector' },
  { surface: 'だから', reading: 'だから', romaji: 'dakara', spanish: 'por eso / por lo tanto', tag: 'Conector' },
  { surface: 'ながら', reading: 'ながら', romaji: 'nagara', spanish: 'mientras (dos acciones)', tag: 'Conector' },
  { surface: 'とき', reading: 'とき', romaji: 'toki', spanish: 'cuando / momento', tag: 'Gramática' },
  { surface: 'まえ', reading: 'まえ', romaji: 'mae', spanish: 'antes / delante', tag: 'Sustantivo' },
  { surface: 'あと', reading: 'あと', romaji: 'ato', spanish: 'después', tag: 'Sustantivo' },
  { surface: 'こと', reading: 'こと', romaji: 'koto', spanish: 'cosa / hecho (nominalizador)', tag: 'Gramática' },
  { surface: 'もの', reading: 'もの', romaji: 'mono', spanish: 'cosa / objeto', tag: 'Sustantivo' },

  // Pronouns, demonstratives & question words
  { surface: 'わたし', reading: 'わたし', romaji: 'watashi', spanish: 'yo', tag: 'Pronombre' },
  { surface: '私', reading: 'わたし', romaji: 'watashi', spanish: 'yo', tag: 'Pronombre' },
  { surface: 'ぼく', reading: 'ぼく', romaji: 'boku', spanish: 'yo (masculino casual)', tag: 'Pronombre' },
  { surface: 'あなた', reading: 'あなた', romaji: 'anata', spanish: 'tú / usted', tag: 'Pronombre' },
  { surface: 'かれ', reading: 'かれ', romaji: 'kare', spanish: 'él / novio', tag: 'Pronombre' },
  { surface: 'かのじょ', reading: 'かのじょ', romaji: 'kanojo', spanish: 'ella / novia', tag: 'Pronombre' },
  { surface: 'みんな', reading: 'みんな', romaji: 'minna', spanish: 'todos', tag: 'Pronombre' },
  { surface: 'これ', reading: 'これ', romaji: 'kore', spanish: 'esto', tag: 'Demostrativo' },
  { surface: 'それ', reading: 'それ', romaji: 'sore', spanish: 'eso', tag: 'Demostrativo' },
  { surface: 'あれ', reading: 'あれ', romaji: 'are', spanish: 'aquello', tag: 'Demostrativo' },
  { surface: 'どれ', reading: 'どれ', romaji: 'dore', spanish: 'cuál', tag: 'Interrogativo' },
  { surface: 'この', reading: 'この', romaji: 'kono', spanish: 'este / esta', tag: 'Demostrativo' },
  { surface: 'その', reading: 'その', romaji: 'sono', spanish: 'ese / esa', tag: 'Demostrativo' },
  { surface: 'あの', reading: 'あの', romaji: 'ano', spanish: 'aquel / aquella', tag: 'Demostrativo' },
  { surface: 'どの', reading: 'どの', romaji: 'dono', spanish: 'cuál (+ sustantivo)', tag: 'Interrogativo' },
  { surface: 'ここ', reading: 'ここ', romaji: 'koko', spanish: 'aquí', tag: 'Lugar' },
  { surface: 'そこ', reading: 'そこ', romaji: 'soko', spanish: 'ahí', tag: 'Lugar' },
  { surface: 'あそこ', reading: 'あそこ', romaji: 'asoko', spanish: 'allá', tag: 'Lugar' },
  { surface: 'どこ', reading: 'どこ', romaji: 'doko', spanish: 'dónde', tag: 'Interrogativo' },
  { surface: 'だれ', reading: 'だれ', romaji: 'dare', spanish: 'quién', tag: 'Interrogativo' },
  { surface: 'いつ', reading: 'いつ', romaji: 'itsu', spanish: 'cuándo', tag: 'Interrogativo' },
  { surface: 'いくら', reading: 'いくら', romaji: 'ikura', spanish: 'cuánto cuesta', tag: 'Interrogativo' },
  { surface: 'どうして', reading: 'どうして', romaji: 'doushite', spanish: 'por qué', tag: 'Interrogativo' },
  { surface: 'どんな', reading: 'どんな', romaji: 'donna', spanish: 'qué tipo de', tag: 'Interrogativo' },
  { surface: 'どう', reading: 'どう', romaji: 'dou', spanish: 'cómo / qué tal', tag: 'Interrogativo' },
  { surface: 'なんじ', reading: 'なんじ', romaji: 'nanji', spanish: 'qué hora', tag: 'Interrogativo' },
  { surface: 'なんさい', reading: 'なんさい', romaji: 'nansai', spanish: 'cuántos años', tag: 'Interrogativo' },
  { surface: 'なん', reading: 'なん', romaji: 'nan', spanish: 'qué', tag: 'Interrogativo' },
  { surface: 'なに', reading: 'なに', romaji: 'nani', spanish: 'qué', tag: 'Interrogativo' },
  { surface: '何', reading: 'なに', romaji: 'nani / nan', spanish: 'qué', tag: 'Interrogativo' },

  // Genki names, places & common katakana
  { surface: 'メアリー', reading: 'メアリー', romaji: 'Mearii', spanish: 'Mary (nombre)', tag: 'Nombre' },
  { surface: 'たけし', reading: 'たけし', romaji: 'Takeshi', spanish: 'Takeshi (nombre)', tag: 'Nombre' },
  { surface: 'ロバート', reading: 'ロバート', romaji: 'Robaato', spanish: 'Robert (nombre)', tag: 'Nombre' },
  { surface: 'やました', reading: 'やました', romaji: 'Yamashita', spanish: 'Yamashita (apellido)', tag: 'Nombre' },
  { surface: 'ジョン', reading: 'ジョン', romaji: 'Jon', spanish: 'John (nombre)', tag: 'Nombre' },
  { surface: 'けん', reading: 'けん', romaji: 'Ken', spanish: 'Ken (nombre)', tag: 'Nombre' },
  { surface: 'スー', reading: 'スー', romaji: 'Suu', spanish: 'Sue (nombre)', tag: 'Nombre' },
  { surface: 'みちこ', reading: 'みちこ', romaji: 'Michiko', spanish: 'Michiko (nombre)', tag: 'Nombre' },
  { surface: 'アメリカ', reading: 'アメリカ', romaji: 'Amerika', spanish: 'Estados Unidos', tag: 'País' },
  { surface: 'イギリス', reading: 'イギリス', romaji: 'Igirisu', spanish: 'Reino Unido', tag: 'País' },
  { surface: 'オーストラリア', reading: 'オーストラリア', romaji: 'Oosutoraria', spanish: 'Australia', tag: 'País' },
  { surface: 'アリゾナ', reading: 'アリゾナ', romaji: 'Arizona', spanish: 'Arizona', tag: 'Lugar' },
  { surface: 'にほん', reading: 'にほん', romaji: 'Nihon', spanish: 'Japón', tag: 'País' },
  { surface: 'とうきょう', reading: 'とうきょう', romaji: 'Toukyou', spanish: 'Tokio', tag: 'Lugar' },
  { surface: 'きょうと', reading: 'きょうと', romaji: 'Kyouto', spanish: 'Kioto', tag: 'Lugar' },
  { surface: 'おおさか', reading: 'おおさか', romaji: 'Oosaka', spanish: 'Osaka', tag: 'Lugar' },
  { surface: 'おきなわ', reading: 'おきなわ', romaji: 'Okinawa', spanish: 'Okinawa', tag: 'Lugar' },
  { surface: 'コーヒー', reading: 'コーヒー', romaji: 'koohii', spanish: 'café', tag: 'Sustantivo' },
  { surface: 'テレビ', reading: 'テレビ', romaji: 'terebi', spanish: 'televisión', tag: 'Sustantivo' },
  { surface: 'テニス', reading: 'テニス', romaji: 'tenisu', spanish: 'tenis', tag: 'Sustantivo' },
  { surface: 'サッカー', reading: 'サッカー', romaji: 'sakkaa', spanish: 'fútbol', tag: 'Sustantivo' },
  { surface: 'バス', reading: 'バス', romaji: 'basu', spanish: 'autobús', tag: 'Sustantivo' },
  { surface: 'パン', reading: 'パン', romaji: 'pan', spanish: 'pan', tag: 'Sustantivo' },
  { surface: 'ビール', reading: 'ビール', romaji: 'biiru', spanish: 'cerveza', tag: 'Sustantivo' },
  { surface: 'カメラ', reading: 'カメラ', romaji: 'kamera', spanish: 'cámara', tag: 'Sustantivo' },
  { surface: 'ペン', reading: 'ペン', romaji: 'pen', spanish: 'pluma / bolígrafo', tag: 'Sustantivo' },
  { surface: 'ノート', reading: 'ノート', romaji: 'nooto', spanish: 'cuaderno', tag: 'Sustantivo' },
  { surface: 'クラス', reading: 'クラス', romaji: 'kurasu', spanish: 'clase', tag: 'Sustantivo' },
  { surface: 'テスト', reading: 'テスト', romaji: 'tesuto', spanish: 'examen / prueba', tag: 'Sustantivo' },
  { surface: 'パーティー', reading: 'パーティー', romaji: 'paatii', spanish: 'fiesta', tag: 'Sustantivo' },
  { surface: 'アルバイト', reading: 'アルバイト', romaji: 'arubaito', spanish: 'trabajo de medio tiempo', tag: 'Sustantivo' },
  { surface: 'パソコン', reading: 'パソコン', romaji: 'pasokon', spanish: 'computadora', tag: 'Sustantivo' },
  { surface: 'スマホ', reading: 'スマホ', romaji: 'sumaho', spanish: 'teléfono inteligente', tag: 'Sustantivo' },
  { surface: 'プレゼント', reading: 'プレゼント', romaji: 'purezento', spanish: 'regalo', tag: 'Sustantivo' },
  { surface: 'レストラン', reading: 'レストラン', romaji: 'resutoran', spanish: 'restaurante', tag: 'Sustantivo' },
  { surface: 'スーパー', reading: 'スーパー', romaji: 'suupaa', spanish: 'supermercado', tag: 'Sustantivo' },
  { surface: 'デパート', reading: 'デパート', romaji: 'depaato', spanish: 'tienda departamental', tag: 'Sustantivo' },
  { surface: 'ホテル', reading: 'ホテル', romaji: 'hoteru', spanish: 'hotel', tag: 'Sustantivo' },
  { surface: 'トイレ', reading: 'トイレ', romaji: 'toire', spanish: 'baño', tag: 'Sustantivo' },

  // Adverbs & common words
  { surface: 'とても', reading: 'とても', romaji: 'totemo', spanish: 'muy', tag: 'Adverbio' },
  { surface: 'すこし', reading: 'すこし', romaji: 'sukoshi', spanish: 'un poco', tag: 'Adverbio' },
  { surface: 'ちょっと', reading: 'ちょっと', romaji: 'chotto', spanish: 'un poco / un momento', tag: 'Adverbio' },
  { surface: 'たくさん', reading: 'たくさん', romaji: 'takusan', spanish: 'mucho / muchos', tag: 'Adverbio' },
  { surface: 'ぜんぜん', reading: 'ぜんぜん', romaji: 'zenzen', spanish: 'nada / en absoluto', tag: 'Adverbio' },
  { surface: 'あまり', reading: 'あまり', romaji: 'amari', spanish: 'no mucho (+ neg.)', tag: 'Adverbio' },
  { surface: 'よく', reading: 'よく', romaji: 'yoku', spanish: 'bien / a menudo', tag: 'Adverbio' },
  { surface: 'いつも', reading: 'いつも', romaji: 'itsumo', spanish: 'siempre', tag: 'Adverbio' },
  { surface: 'ときどき', reading: 'ときどき', romaji: 'tokidoki', spanish: 'a veces', tag: 'Adverbio' },
  { surface: 'たいてい', reading: 'たいてい', romaji: 'taitei', spanish: 'generalmente', tag: 'Adverbio' },
  { surface: 'もう', reading: 'もう', romaji: 'mou', spanish: 'ya', tag: 'Adverbio' },
  { surface: 'まだ', reading: 'まだ', romaji: 'mada', spanish: 'todavía / aún', tag: 'Adverbio' },
  { surface: 'いっしょに', reading: 'いっしょに', romaji: 'issho ni', spanish: 'juntos', tag: 'Adverbio' },
  { surface: 'ゆっくり', reading: 'ゆっくり', romaji: 'yukkuri', spanish: 'despacio / con calma', tag: 'Adverbio' },
  { surface: 'いい', reading: 'いい', romaji: 'ii', spanish: 'bueno / bien', tag: 'Adjetivo' },
  { surface: 'ええ', reading: 'ええ', romaji: 'ee', spanish: 'sí (conversacional)', tag: 'Expresión' },
  { surface: 'はい', reading: 'はい', romaji: 'hai', spanish: 'sí', tag: 'Expresión' },
  { surface: 'いいえ', reading: 'いいえ', romaji: 'iie', spanish: 'no', tag: 'Expresión' },
  { surface: 'うん', reading: 'うん', romaji: 'un', spanish: 'sí (informal)', tag: 'Expresión' },
  { surface: 'ううん', reading: 'ううん', romaji: 'uun', spanish: 'no (informal)', tag: 'Expresión' },
  { surface: 'そうですね', reading: 'そうですね', romaji: 'sou desu ne', spanish: 'así es / veamos', tag: 'Expresión' },
  { surface: 'そうですか', reading: 'そうですか', romaji: 'sou desu ka', spanish: '¿en serio? / ya veo', tag: 'Expresión' },
  { surface: 'そう', reading: 'そう', romaji: 'sou', spanish: 'así / eso es', tag: 'Expresión' },
  { surface: 'じゃあ', reading: 'じゃあ', romaji: 'jaa', spanish: 'entonces / bueno', tag: 'Conector' },
  { surface: 'あのう', reading: 'あのう', romaji: 'anou', spanish: 'disculpe / este...', tag: 'Expresión' },
  { surface: 'ええと', reading: 'ええと', romaji: 'eeto', spanish: 'eh... / veamos...', tag: 'Expresión' },
  { surface: '本当に', reading: 'ほんとうに', romaji: 'hontou ni', spanish: 'de verdad / realmente', tag: 'Adverbio' },
  { surface: 'ほんとうに', reading: 'ほんとうに', romaji: 'hontou ni', spanish: 'de verdad / realmente', tag: 'Adverbio' },
  { surface: 'たぶん', reading: 'たぶん', romaji: 'tabun', spanish: 'probablemente / tal vez', tag: 'Adverbio' },
  { surface: 'もちろん', reading: 'もちろん', romaji: 'mochiron', spanish: 'por supuesto', tag: 'Adverbio' },
  { surface: 'また', reading: 'また', romaji: 'mata', spanish: 'de nuevo / otra vez', tag: 'Adverbio' },
  { surface: 'あとで', reading: 'あとで', romaji: 'ato de', spanish: 'más tarde / después', tag: 'Adverbio' },
  { surface: 'これから', reading: 'これから', romaji: 'kore kara', spanish: 'a partir de ahora', tag: 'Adverbio' },
  { surface: 'いろいろ', reading: 'いろいろ', romaji: 'iroiro', spanish: 'varios / diversos', tag: 'Adjetivo' },
  { surface: 'ともだち', reading: 'ともだち', romaji: 'tomodachi', spanish: 'amigo / amiga', tag: 'Sustantivo' },
  { surface: 'どうぞ', reading: 'どうぞ', romaji: 'douzo', spanish: 'por favor / adelante', tag: 'Expresión' },
  { surface: 'うち', reading: 'うち', romaji: 'uchi', spanish: 'casa / hogar', tag: 'Sustantivo' },
  { surface: 'こんばん', reading: 'こんばん', romaji: 'konban', spanish: 'esta noche', tag: 'Tiempo' },
  { surface: '沖縄', reading: 'おきなわ', romaji: 'Okinawa', spanish: 'Okinawa', tag: 'Lugar' },
  { surface: 'メキシコ', reading: 'メキシコ', romaji: 'Mekishiko', spanish: 'México', tag: 'País' },
  { surface: 'マリア', reading: 'マリア', romaji: 'Maria', spanish: 'María (nombre)', tag: 'Nombre' },
  { surface: 'どちら', reading: 'どちら', romaji: 'dochira', spanish: 'cuál (de dos) / dónde (cortés)', tag: 'Interrogativo' },
  { surface: 'ほう', reading: 'ほう', romaji: 'hou', spanish: 'lado / opción (comparación)', tag: 'Gramática' },
  { surface: '納豆', reading: 'なっとう', romaji: 'nattou', spanish: 'nattō (soya fermentada)', tag: 'Comida' },
  { surface: 'ケーキ', reading: 'ケーキ', romaji: 'keeki', spanish: 'pastel', tag: 'Comida' },
  { surface: 'すし', reading: 'すし', romaji: 'sushi', spanish: 'sushi', tag: 'Comida' },
  { surface: 'おいしそう', reading: 'おいしそう', romaji: 'oishisou', spanish: 'parece delicioso', tag: 'Adjetivo' },
  { surface: 'ニュース', reading: 'ニュース', romaji: 'nyuusu', spanish: 'noticias', tag: 'Sustantivo' },
  { surface: 'エアコン', reading: 'エアコン', romaji: 'eakon', spanish: 'aire acondicionado', tag: 'Sustantivo' },
  { surface: 'もっと', reading: 'もっと', romaji: 'motto', spanish: 'más', tag: 'Adverbio' },
  { surface: '降る', reading: 'ふる', romaji: 'furu', spanish: 'llover / nevar (caer)', tag: 'Verbo' },
  { surface: 'なければいけません', reading: 'なければいけません', romaji: 'nakereba ikemasen', spanish: 'tener que / deber', tag: 'Gramática' },
  { surface: 'いらっしゃいます', reading: 'いらっしゃいます', romaji: 'irasshaimasu', spanish: 'estar / ir / venir (honorífico)', tag: 'Keigo' },
  { surface: 'ごろ', reading: 'ごろ', romaji: 'goro', spanish: 'alrededor de (hora)', tag: 'Tiempo' },
  { surface: 'だ', reading: 'だ', romaji: 'da', spanish: 'ser / estar (informal)', tag: 'Cópula' },
  { surface: 'すれば', reading: 'すれば', romaji: 'sureba', spanish: 'si haces (condicional)', tag: 'Verbo' },
  { surface: 'なります', reading: 'なります', romaji: 'narimasu', spanish: 'volverse / convertirse en', tag: 'Verbo' },
  { surface: '食べすぎました', reading: 'たべすぎました', romaji: 'tabesugimashita', spanish: 'comí demasiado', tag: 'Verbo' },
  { surface: 'たべすぎました', reading: 'たべすぎました', romaji: 'tabesugimashita', spanish: 'comí demasiado', tag: 'Verbo' },
  { surface: 'しまいました', reading: 'しまいました', romaji: 'shimaimashita', spanish: 'terminar haciendo (con pesar/completado)', tag: 'Gramática' },
  { surface: 'ちがいます', reading: 'ちがいます', romaji: 'chigaimasu', spanish: 'ser diferente / no es así', tag: 'Verbo' },
  { surface: 'さくら', reading: 'さくら', romaji: 'sakura', spanish: 'cerezo / Sakura', tag: 'Sustantivo' },
  { surface: 'さんぜんごひゃくえん', reading: 'さんぜんごひゃくえん', romaji: 'sanzengohyaku-en', spanish: '3,500 yenes', tag: 'Precio' },
  { surface: 'ごひゃく', reading: 'ごひゃく', romaji: 'gohyaku', spanish: '500', tag: 'Número' },
  { surface: 'つかれました', reading: 'つかれました', romaji: 'tsukaremashita', spanish: 'me cansé / estoy cansado', tag: 'Verbo' },
  { surface: 'なりたいです', reading: 'なりたいです', romaji: 'naritai desu', spanish: 'quiero convertirme en', tag: 'Verbo' },
  { surface: '行きたいです', reading: 'いきたいです', romaji: 'ikitai desu', spanish: 'quiero ir', tag: 'Verbo' },
  { surface: 'んです', reading: 'んです', romaji: 'n desu', spanish: 'explicación / énfasis (〜んです)', tag: 'Gramática' },
  { surface: '話せます', reading: 'はなせます', romaji: 'hanasemasu', spanish: 'puedo hablar (potencial)', tag: 'Verbo' },
  { surface: '読めます', reading: 'よめます', romaji: 'yomemasu', spanish: 'puedo leer (potencial)', tag: 'Verbo' },
  { surface: '友だち', reading: 'ともだち', romaji: 'tomodachi', spanish: 'amigo / amiga', tag: 'Sustantivo' },
  { surface: 'しなくて', reading: 'しなくて', romaji: 'shinakute', spanish: 'por no hacer / sin hacer', tag: 'Verbo' },
  { surface: 'ついています', reading: 'ついています', romaji: 'tsuite imasu', spanish: 'está encendido', tag: 'Verbo' },
  { surface: 'もうすぐ', reading: 'もうすぐ', romaji: 'mousugu', spanish: 'pronto / ya casi', tag: 'Adverbio' },
  { surface: 'はずです', reading: 'はずです', romaji: 'hazu desu', spanish: 'se supone que / debería', tag: 'Gramática' },
  { surface: '行かせて', reading: 'いかせて', romaji: 'ikasete', spanish: 'dejar ir / hacer ir (causativo)', tag: 'Verbo' },
  { surface: 'させて', reading: 'させて', romaji: 'sasete', spanish: 'dejar hacer / permitir hacer', tag: 'Verbo' },
  { surface: '作り方', reading: 'つくりかた', romaji: 'tsukurikata', spanish: 'cómo hacer / forma de preparar', tag: 'Sustantivo' },
  { surface: '待たされました', reading: 'またされました', romaji: 'matasaremashita', spanish: 'me hicieron esperar (causativo-pasivo)', tag: 'Verbo' },

  // Hours, numbers & days of the week
  { surface: 'いちじ', reading: 'いちじ', romaji: 'ichiji', spanish: 'la 1:00 (una en punto)', tag: 'Hora' },
  { surface: '一時', reading: 'いちじ', romaji: 'ichiji', spanish: 'la 1:00', tag: 'Hora' },
  { surface: 'にじ', reading: 'にじ', romaji: 'niji', spanish: 'las 2:00', tag: 'Hora' },
  { surface: '二時', reading: 'にじ', romaji: 'niji', spanish: 'las 2:00', tag: 'Hora' },
  { surface: 'さんじ', reading: 'さんじ', romaji: 'sanji', spanish: 'las 3:00', tag: 'Hora' },
  { surface: '三時', reading: 'さんじ', romaji: 'sanji', spanish: 'las 3:00', tag: 'Hora' },
  { surface: 'よじ', reading: 'よじ', romaji: 'yoji', spanish: 'las 4:00', tag: 'Hora' },
  { surface: '四時', reading: 'よじ', romaji: 'yoji', spanish: 'las 4:00', tag: 'Hora' },
  { surface: 'ごじ', reading: 'ごじ', romaji: 'goji', spanish: 'las 5:00', tag: 'Hora' },
  { surface: '五時', reading: 'ごじ', romaji: 'goji', spanish: 'las 5:00', tag: 'Hora' },
  { surface: 'ろくじ', reading: 'ろくじ', romaji: 'rokuji', spanish: 'las 6:00', tag: 'Hora' },
  { surface: '六時', reading: 'ろくじ', romaji: 'rokuji', spanish: 'las 6:00', tag: 'Hora' },
  { surface: 'しちじ', reading: 'しちじ', romaji: 'shichiji', spanish: 'las 7:00', tag: 'Hora' },
  { surface: '七時', reading: 'しちじ', romaji: 'shichiji', spanish: 'las 7:00', tag: 'Hora' },
  { surface: 'はちじ', reading: 'はちじ', romaji: 'hachiji', spanish: 'las 8:00', tag: 'Hora' },
  { surface: '八時', reading: 'はちじ', romaji: 'hachiji', spanish: 'las 8:00', tag: 'Hora' },
  { surface: 'くじ', reading: 'くじ', romaji: 'kuji', spanish: 'las 9:00', tag: 'Hora' },
  { surface: '九時', reading: 'くじ', romaji: 'kuji', spanish: 'las 9:00', tag: 'Hora' },
  { surface: 'じゅうじ', reading: 'じゅうじ', romaji: 'juuji', spanish: 'las 10:00', tag: 'Hora' },
  { surface: '十時', reading: 'じゅうじ', romaji: 'juuji', spanish: 'las 10:00', tag: 'Hora' },
  { surface: 'じゅういちじ', reading: 'じゅういちじ', romaji: 'juuichiji', spanish: 'las 11:00', tag: 'Hora' },
  { surface: '十一時', reading: 'じゅういちじ', romaji: 'juuichiji', spanish: 'las 11:00', tag: 'Hora' },
  { surface: 'じゅうにじ', reading: 'じゅうにじ', romaji: 'juuniji', spanish: 'las 12:00', tag: 'Hora' },
  { surface: '十二時', reading: 'じゅうにじ', romaji: 'juuniji', spanish: 'las 12:00', tag: 'Hora' },
  { surface: 'げつようび', reading: 'げつようび', romaji: 'getsuyoubi', spanish: 'lunes', tag: 'Día' },
  { surface: 'かようび', reading: 'かようび', romaji: 'kayoubi', spanish: 'martes', tag: 'Día' },
  { surface: 'すいようび', reading: 'すいようび', romaji: 'suiyoubi', spanish: 'miércoles', tag: 'Día' },
  { surface: 'もくようび', reading: 'もくようび', romaji: 'mokuyoubi', spanish: 'jueves', tag: 'Día' },
  { surface: 'きんようび', reading: 'きんようび', romaji: 'kinyoubi', spanish: 'viernes', tag: 'Día' },
  { surface: 'どようび', reading: 'どようび', romaji: 'doyoubi', spanish: 'sábado', tag: 'Día' },
  { surface: 'にちようび', reading: 'にちようび', romaji: 'nichiyoubi', spanish: 'domingo', tag: 'Día' },

  // Suffixes, counters & particles
  { surface: 'さん', reading: 'さん', romaji: 'san', spanish: 'Sr. / Sra. (sufijo cortés)', tag: 'Sufijo' },
  { surface: 'じん', reading: 'じん', romaji: 'jin', spanish: 'persona de (nacionalidad)', tag: 'Sufijo' },
  { surface: 'ねんせい', reading: 'ねんせい', romaji: 'nensei', spanish: 'estudiante de año...', tag: 'Sufijo' },
  { surface: 'えん', reading: 'えん', romaji: 'en', spanish: 'yenes (¥)', tag: 'Contador' },
  { surface: 'はん', reading: 'はん', romaji: 'han', spanish: 'y media (:30)', tag: 'Tiempo' },
  { surface: 'は', reading: 'わ', romaji: 'wa', spanish: 'partícula de tema (en cuanto a)', tag: 'Partícula' },
  { surface: 'が', reading: 'が', romaji: 'ga', spanish: 'partícula de sujeto / pero', tag: 'Partícula' },
  { surface: 'を', reading: 'お', romaji: 'o', spanish: 'partícula de objeto directo', tag: 'Partícula' },
  { surface: 'に', reading: 'に', romaji: 'ni', spanish: 'a / en (destino, ubicación o tiempo)', tag: 'Partícula' },
  { surface: 'へ', reading: 'え', romaji: 'e', spanish: 'hacia (dirección)', tag: 'Partícula' },
  { surface: 'で', reading: 'で', romaji: 'de', spanish: 'en (lugar de acción) / con (medio)', tag: 'Partícula' },
  { surface: 'と', reading: 'と', romaji: 'to', spanish: 'y / con (compañía)', tag: 'Partícula' },
  { surface: 'の', reading: 'の', romaji: 'no', spanish: 'de (posesión o conexión)', tag: 'Partícula' },
  { surface: 'も', reading: 'も', romaji: 'mo', spanish: 'también', tag: 'Partícula' },
  { surface: 'か', reading: 'か', romaji: 'ka', spanish: 'partícula de pregunta (¿?)', tag: 'Partícula' },
  { surface: 'よ', reading: 'よ', romaji: 'yo', spanish: 'énfasis / te informo', tag: 'Partícula' },
  { surface: 'ね', reading: 'ね', romaji: 'ne', spanish: '¿verdad? / ¿no?', tag: 'Partícula' }
];

let cachedDictMap: Map<string, DictEntry> | null = null;
let cachedMaxLen = 14;

function getDictMap(): { map: Map<string, DictEntry>; maxLen: number } {
  if (cachedDictMap) return { map: cachedDictMap, maxLen: cachedMaxLen };
  const map = new Map<string, DictEntry>();

  const add = (entry: DictEntry) => {
    if (!entry.surface || map.has(entry.surface)) return;
    map.set(entry.surface, entry);
    if (entry.surface.length > cachedMaxLen) cachedMaxLen = entry.surface.length;
  };

  for (const w of genkiVocabulary) {
    add({ surface: w.japanese, reading: w.furigana, romaji: w.romaji, spanish: w.spanish });
    if (w.furigana && w.furigana !== w.japanese) {
      add({ surface: w.furigana, reading: w.furigana, romaji: w.romaji, spanish: w.spanish });
    }
  }

  for (const v of ALL_VERB_CONJUGATIONS) {
    const allForms = [...v.forms.formal, ...v.forms.short, ...v.forms.advanced];
    for (const f of allForms) {
      add({ surface: f.japanese, reading: f.reading, spanish: `${v.spanish} (${f.label})`, tag: 'Verbo' });
      if (f.reading !== f.japanese) {
        add({ surface: f.reading, reading: f.reading, spanish: `${v.spanish} (${f.label})`, tag: 'Verbo' });
      }
    }
  }

  for (const a of ALL_ADJ_CONJUGATIONS) {
    for (const f of a.forms) {
      add({ surface: f.japanese, reading: f.reading, spanish: `${a.spanish} (${f.label})`, tag: 'Adjetivo' });
      if (f.reading !== f.japanese) {
        add({ surface: f.reading, reading: f.reading, spanish: `${a.spanish} (${f.label})`, tag: 'Adjetivo' });
      }
    }
  }

  for (const k of kanjiList) {
    if (k.compounds) {
      for (const c of k.compounds) {
        add({ surface: c.word, reading: c.furigana, romaji: c.romaji, spanish: c.meaning });
        if (c.furigana && c.furigana !== c.word) {
          add({ surface: c.furigana, reading: c.furigana, romaji: c.romaji, spanish: c.meaning });
        }
      }
    }
  }

  for (const g of CORE_GRAMMAR_DICT) {
    add(g);
  }

  // Fallback single kanji meanings from kanjiList
  for (const k of kanjiList) {
    add({
      surface: k.kanji,
      reading: k.kunyomi?.split(/[、,/\s]/)[0] || k.onyomi?.split(/[、,/\s]/)[0] || k.kanji,
      spanish: k.spanish,
      tag: 'Kanji'
    });
  }

  cachedDictMap = map;
  return { map, maxLen: cachedMaxLen };
}

interface TokenSegment {
  text: string;
  entry?: DictEntry;
}

const SENTENCE_START_ONLY = new Set(['はい', 'ええ', 'いいえ', 'うん', 'ううん']);

export function tokenizeJapanese(sentence: string): TokenSegment[] {
  const { map, maxLen } = getDictMap();
  const n = sentence.length;

  // Dynamic programming to maximize matched characters, then minimize segment count
  // This prevents greedy traps like matching "はい" across "は" + "いくら"
  const bestMatched = new Array<number>(n + 1).fill(0);
  const bestTokens = new Array<number>(n + 1).fill(0);
  const choiceLen = new Array<number>(n).fill(1);
  const choiceEntry = new Array<DictEntry | undefined>(n).fill(undefined);

  for (let i = n - 1; i >= 0; i--) {
    // Option A: leave sentence[i] unmatched
    let maxM = bestMatched[i + 1];
    let minT = bestTokens[i + 1] + 1;
    let bestL = 1;
    let bestE: DictEntry | undefined = undefined;

    const prevChar = i > 0 ? sentence[i - 1] : '';
    const isStartBoundary = i === 0 || /[\s、。！？「『（(]/.test(prevChar);

    const limit = Math.min(maxLen, n - i);
    for (let len = limit; len >= 1; len--) {
      const sub = sentence.slice(i, i + len);
      const nextChar = sentence[i + len] || '';
      // Never split a kana right before a small combining kana (ゃ, ゅ, ょ, っ, etc.)
      if (len === 1 && /[ゃゅょっぁぃぅぇぉャュョッァィゥェォー]/.test(nextChar)) {
        continue;
      }
      // Interjections like はい / ええ only match at sentence/clause boundaries
      if (SENTENCE_START_ONLY.has(sub) && !isStartBoundary) {
        continue;
      }
      const found = map.get(sub);
      if (found) {
        const candM = len + bestMatched[i + len];
        const candT = 1 + bestTokens[i + len];
        if (candM > maxM || (candM === maxM && candT < minT)) {
          maxM = candM;
          minT = candT;
          bestL = len;
          bestE = found;
        }
      }
    }

    bestMatched[i] = maxM;
    bestTokens[i] = minT;
    choiceLen[i] = bestL;
    choiceEntry[i] = bestE;
  }

  const segments: TokenSegment[] = [];
  let i = 0;
  while (i < n) {
    const len = choiceLen[i];
    const entry = choiceEntry[i];
    if (entry) {
      segments.push({ text: sentence.slice(i, i + len), entry });
    } else {
      const ch = sentence[i];
      if (segments.length > 0 && !segments[segments.length - 1].entry) {
        segments[segments.length - 1].text += ch;
      } else {
        segments.push({ text: ch });
      }
    }
    i += len;
  }

  return segments;
}

interface TappableJapaneseSentenceProps {
  text: string;
  showRomaji?: boolean;
  onPlaySentence?: () => void;
}

export const TappableJapaneseSentence: React.FC<TappableJapaneseSentenceProps> = ({
  text,
  showRomaji = true,
  onPlaySentence
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [anchorRect, setAnchorRect] = useState<{ centerX: number; top: number; bottom: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const segments = useMemo(() => tokenizeJapanese(text), [text]);
  const activeEntry = selectedIdx !== null ? segments[selectedIdx]?.entry : undefined;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setSelectedIdx(null);
        setAnchorRect(null);
      }
    };
    const handleScrollOrResize = () => {
      setSelectedIdx(null);
      setAnchorRect(null);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, []);

  const handleWordClick = (idx: number, entry: DictEntry, el: HTMLButtonElement) => {
    sound.speakJapanese(entry.reading, 0.9);
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      setAnchorRect(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    setSelectedIdx(idx);
    setAnchorRect({
      centerX: rect.left + rect.width / 2,
      top: rect.top,
      bottom: rect.bottom
    });
  };

  const popoverPortal =
    activeEntry && anchorRect && typeof document !== 'undefined'
      ? (() => {
          const popWidth = 216;
          const half = popWidth / 2;
          const margin = 12;
          const clampedLeft = Math.min(
            window.innerWidth - half - margin,
            Math.max(half + margin, anchorRect.centerX)
          );
          const arrowOffsetPx = Math.max(-half + 16, Math.min(half - 16, anchorRect.centerX - clampedLeft));
          const showBelow = anchorRect.top < 120;

          return createPortal(
            <div
              ref={popoverRef}
              style={{
                position: 'fixed',
                left: `${clampedLeft}px`,
                top: showBelow ? `${anchorRect.bottom + 10}px` : `${anchorRect.top - 10}px`,
                transform: showBelow ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
                width: `${popWidth}px`,
                zIndex: 9999
              }}
              className="p-3 rounded-2xl bg-white dark:bg-[#1f313a] border-2 border-duo-blue shadow-2xl text-left"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-black font-['Noto_Sans_JP'] text-gray-900 dark:text-white">
                      {activeEntry.surface}
                    </span>
                    {activeEntry.reading !== activeEntry.surface && (
                      <span className="text-[11px] font-bold font-['Noto_Sans_JP'] text-duo-blue">
                        ({activeEntry.reading})
                      </span>
                    )}
                  </div>
                  {showRomaji && activeEntry.romaji && (
                    <div className="text-[10px] font-bold text-gray-400">
                      {activeEntry.romaji}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => sound.speakJapanese(activeEntry.reading, 0.88)}
                  className="p-1.5 rounded-lg bg-duo-blue/15 text-duo-blue shrink-0 cursor-pointer"
                  title="Escuchar palabra"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-xs font-black text-duo-green mt-1 leading-snug">
                {activeEntry.spanish}
              </div>
              {/* Pointer arrow aligned directly to the tapped word */}
              <div
                style={{
                  left: `calc(50% + ${arrowOffsetPx}px)`
                }}
                className={`absolute -translate-x-1/2 w-3 h-3 bg-white dark:bg-[#1f313a] border-duo-blue rotate-45 ${
                  showBelow ? '-top-2 border-l-2 border-t-2' : '-bottom-2 border-r-2 border-b-2'
                }`}
              />
            </div>,
            document.body
          );
        })()
      : null;

  return (
    <div ref={containerRef} className="mt-2 relative">
      <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-gray-100/90 dark:bg-[#18272e] border-2 border-duo-gray-200 dark:border-[#283842]">
        {onPlaySentence && (
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              onPlaySentence();
            }}
            className="p-2.5 bg-duo-blue text-white rounded-xl shadow-duo-btn-sm active:translate-y-0.5 hover:bg-duo-blue-dark transition-all shrink-0 cursor-pointer"
            title="Escuchar oración completa"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline gap-y-2 text-xl md:text-2xl font-bold font-['Noto_Sans_JP'] text-gray-900 dark:text-gray-100 leading-relaxed">
            {segments.map((seg, idx) =>
              seg.entry ? (
                <button
                  key={`${idx}-${seg.text}`}
                  type="button"
                  onClick={e => handleWordClick(idx, seg.entry!, e.currentTarget)}
                  className={`px-0.5 rounded-md border-b-2 border-dotted transition-colors cursor-pointer ${
                    selectedIdx === idx
                      ? 'bg-duo-blue/20 border-duo-blue text-duo-blue'
                      : 'border-duo-blue/60 hover:bg-duo-blue/10'
                  }`}
                >
                  {seg.text}
                </button>
              ) : (
                <span key={`${idx}-${seg.text}`}>{seg.text}</span>
              )
            )}
          </div>
        </div>
      </div>

      {popoverPortal}
    </div>
  );
};
