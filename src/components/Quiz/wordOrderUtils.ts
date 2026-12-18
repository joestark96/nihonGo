import { Exercise, LessonNode } from '../../types';
import { genkiVocabulary } from '../../data/vocabularyData';
import { unitTheories } from '../../data/theoryData';

const KNOWN_JP_WORDS = new Set<string>([
  ...genkiVocabulary.flatMap(w => [w.japanese, w.furigana]),
  'おねがいします',
  'お願いします',
  'ありがとうございます',
  'ありがとう',
  'こんにちは',
  'こんばんは',
  'おはよう',
  'すみません',
  'よろしく',
  'どうぞ',
  'はじめまして',
  'わたし',
  'あなた',
  'これ',
  'それ',
  'あれ',
  'どれ',
  'ここ',
  'そこ',
  'あそこ',
  'どこ',
  'だれ',
  'いつ',
  'いくら',
  'なん',
  'なに',
  'なんじ',
  'なんさい',
  'なんばん',
  'いま',
  'きょう',
  'あした',
  'きのう',
  'まいにち',
  'らいしゅう',
  'せんしゅう',
  'いっしょ',
  'ちょっと',
  'とても',
  'たくさん',
  'すこし',
  'いつも',
  'ときどき',
  'ぜんぜん',
  'くだもの',
  'ともだち',
  'せんせい',
  'がくせい',
  'だいがく',
  'にほん',
  'にほんご',
  'えいご',
  'アメリカじん',
  'にほんじん',
  'かいしゃいん',
  'にねんせい',
  'いちねんせい',
  'でんわばんごう',
  'きょうと',
  'とうきょう',
  'おおさか',
  'おきなわ',
  'しぶや',
  'しんじゅく',
  'マクドナルド'
]);

const STEM_SUFFIX_REGEX =
  /(?:さん|ちゃん|くん|先生|せんせい|大学|だいがく|学校|がっこう|駅|えき|屋|や|店|みせ|人|じん|語|ご|時|じ|分|ふん|ぷん|円|えん|日|にち|月|がつ|年|ねん|曜日|ようび)$/;

function isSafeStem(stem: string): boolean {
  if (stem.length < 2) return false;
  if (KNOWN_JP_WORDS.has(stem)) return true;
  if (STEM_SUFFIX_REGEX.test(stem)) return true;
  // Contains Kanji or Katakana (e.g., メアリー, アリゾナ, 友達, 映画)
  if (/[\u30a0-\u30ff\u4e00-\u9faf]/.test(stem)) return true;
  return false;
}

/**
 * Splits glued Japanese particles and copulas off word-order tokens
 * (e.g. "やましたさんは" -> ["やましたさん", "は"], "せんせいです" -> ["せんせい", "です"]).
 */
export function splitJapaneseWordOrderToken(rawToken: string): string[] {
  const token = rawToken.trim();
  if (!token) return [];
  // Ignore non-Japanese tokens (e.g. Spanish chips) or short tokens (<= 2 chars)
  if (!/[\u3040-\u30ff\u4e00-\u9faf]/.test(token) || token.length <= 2) {
    return [token];
  }

  // Strip trailing Japanese punctuation temporarily to inspect cleanly
  const punctMatch = token.match(/[。！？?!]+$/);
  const punct = punctMatch ? punctMatch[0] : '';
  const body = punct ? token.slice(0, -punct.length) : token;

  if (body.length <= 2 || KNOWN_JP_WORDS.has(body)) {
    return [token];
  }

  // 0. Split leading demonstratives (この / その / あの / どの) when glued to a noun
  for (const dem of ['この', 'その', 'あの', 'どの']) {
    if (body.startsWith(dem) && body.length >= 4) {
      const rest = body.slice(dem.length);
      if (KNOWN_JP_WORDS.has(rest) || rest.length >= 3 || /[\u30a0-\u30ff\u4e00-\u9faf]/.test(rest)) {
        return [dem, ...splitJapaneseWordOrderToken(`${rest}${punct}`)];
      }
    }
  }

  // 1. Split glued copulas at the end (ですか / ですね / ですよ / でした / です)
  const copulaPatterns: [RegExp, string[]][] = [
    [/^(.{2,})ですか$/, ['です', 'か']],
    [/^(.{2,})ですね$/, ['です', 'ね']],
    [/^(.{2,})ですよ$/, ['です', 'よ']],
    [/^(.{2,})でした$/, ['でした']],
    [/^(.{2,})です$/, ['です']]
  ];

  for (const [regex, tail] of copulaPatterns) {
    const m = body.match(regex);
    if (m && isSafeStem(m[1])) {
      const headParts = splitJapaneseWordOrderToken(m[1]);
      const finalTail = [...tail];
      if (punct) finalTail[finalTail.length - 1] += punct;
      return [...headParts, ...finalTail];
    }
  }

  // 2. Split glued 2-char particles (から / まで)
  for (const p2 of ['から', 'まで']) {
    if (body.endsWith(p2) && body.length > p2.length + 1) {
      const stem = body.slice(0, -p2.length);
      if (isSafeStem(stem)) {
        return [...splitJapaneseWordOrderToken(stem), `${p2}${punct}`];
      }
    }
  }

  // 3. Split glued 1-char particles (は / が / を / に / へ / で / と / の / も)
  const singleParticles = ['は', 'が', 'を', 'に', 'へ', 'で', 'と', 'の', 'も'];
  const lastChar = body.slice(-1);
  if (singleParticles.includes(lastChar) && body.length >= 3) {
    const stem = body.slice(0, -1);
    if (isSafeStem(stem)) {
      return [...splitJapaneseWordOrderToken(stem), `${lastChar}${punct}`];
    }
  }

  return [token];
}

export function normalizeWordOrderExercise(ex: Exercise): Exercise {
  if (ex.type !== 'word-order' || !ex.correctSentence || !ex.wordBank) return ex;

  const isJapaneseAnswer = ex.correctSentence.some(w => /[\u3040-\u30ff\u4e00-\u9faf]/.test(w));
  if (!isJapaneseAnswer) return ex;

  // Don't touch single-kana spelling exercises (Unit 0)
  if (ex.correctSentence.every(w => w.length === 1)) return ex;

  const splitCorrect = ex.correctSentence.flatMap(splitJapaneseWordOrderToken);

  // Split bank tokens and preserve at least the exact counts needed for splitCorrect,
  // while keeping distractor tokens separated too
  const splitBankRaw = ex.wordBank.flatMap(splitJapaneseWordOrderToken);

  const requiredCounts = new Map<string, number>();
  for (const w of splitCorrect) {
    requiredCounts.set(w, (requiredCounts.get(w) || 0) + 1);
  }

  const finalBank: string[] = [];
  const usedCounts = new Map<string, number>();

  // First guarantee every required token from splitCorrect is present
  for (const w of splitCorrect) {
    finalBank.push(w);
    usedCounts.set(w, (usedCounts.get(w) || 0) + 1);
  }

  // Then add distractors from splitBankRaw that aren't already over-represented
  for (const w of splitBankRaw) {
    const req = requiredCounts.get(w) || 0;
    const cur = usedCounts.get(w) || 0;
    if (req === 0 && cur === 0) {
      finalBank.push(w);
      usedCounts.set(w, 1);
    }
  }

  return {
    ...ex,
    correctSentence: splitCorrect,
    wordBank: finalBank
  };
}

const SPANISH_DISTRACTORS = [
  'mañana',
  'ayer',
  'siempre',
  'nunca',
  'pero',
  'también',
  'mucho',
  'poco',
  'ahora',
  'aquí',
  'escuela',
  'amigo',
  'agua',
  'libro',
  'casa',
  'no'
];

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Normalizes all word-order exercises in a lesson (separating glued particles)
 * and enriches lessons L1–L23 with a Duolingo-style JP→ES sentence translation exercise
 * (with tappable Japanese words) when none is present.
 */
export function enrichLessonWithTranslations(lesson: LessonNode): Exercise[] {
  const normalized = lesson.exercises.map(normalizeWordOrderExercise);

  if (!lesson.lessonNumber || lesson.lessonNumber < 1) {
    return normalized;
  }

  // Avoid duplicating if lesson already has a JP→ES translation exercise
  const hasJpToEs = normalized.some(
    ex => ex.type === 'word-order' && /al español/i.test(ex.prompt)
  );
  if (hasJpToEs) return normalized;

  const theory = unitTheories.find(t => t.unitId === lesson.lessonNumber);
  const candidateExamples = (theory?.sections || [])
    .flatMap(sec => sec.examples || [])
    .filter(ex => {
      const jp = (ex.japanese || '').trim();
      const es = (ex.spanish || '').trim();
      if (!jp || !es) return false;
      const esWords = es
        .replace(/[¡¿.,!?"«»()]/g, '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      return esWords.length >= 3 && esWords.length <= 8 && jp.length >= 4 && jp.length <= 36;
    });

  if (candidateExamples.length === 0) return normalized;

  const picked = candidateExamples[hashString(lesson.id) % candidateExamples.length];
  const cleanSpanishWords = picked.spanish
    .replace(/[¡¿.,!?"«»()]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const lowerSet = new Set(cleanSpanishWords.map(w => w.toLowerCase()));
  const distractors = SPANISH_DISTRACTORS.filter(d => !lowerSet.has(d.toLowerCase())).slice(0, 3);

  const jpToEsExercise: Exercise = {
    id: `ex-auto-jp2es-${lesson.id}`,
    type: 'word-order',
    prompt: 'Traduce esta oración al español:',
    promptSub: picked.japanese,
    japaneseVoiceText: picked.audioText || picked.japanese,
    wordBank: [...cleanSpanishWords, ...distractors],
    correctSentence: cleanSpanishWords,
    explanation: `${picked.japanese}${picked.romaji ? ` (${picked.romaji})` : ''} = «${picked.spanish}».`
  };

  return [...normalized, jpToEsExercise];
}
