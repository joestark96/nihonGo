import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Timer, Sparkles, RotateCcw, Volume2, Trophy, GitBranch } from 'lucide-react';
import { ALL_VERB_CONJUGATIONS, ALL_ADJ_CONJUGATIONS, ConjugatedForm } from '../../../data/conjugationData';
import { sound } from '../../../services/sound';
import { recordMinigameScore } from '../../../utils/gameRecords';

interface ConjugationBlitzGameProps {
  onAwardReward: (xp: number, gems: number) => void;
  onExit: () => void;
  maxUnlockedLesson?: number;
}

type ConjGameMode = 'mixed' | 'verbs' | 'adjs';

interface ConjQuestion {
  baseWord: string;
  baseReading: string;
  spanish: string;
  groupLabel: string;
  targetLabel: string;
  correct: string;
  correctReading: string;
  options: string[];
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ConjugationBlitzGame: React.FC<ConjugationBlitzGameProps> = ({
  onAwardReward,
  onExit,
  maxUnlockedLesson = 23
}) => {
  const [mode, setMode] = useState<ConjGameMode>('mixed');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [question, setQuestion] = useState<ConjQuestion | null>(null);
  const [rewarded, setRewarded] = useState(false);

  const unlockedVerbs = useMemo(
    () => ALL_VERB_CONJUGATIONS.filter(v => (v.lesson ?? 3) <= maxUnlockedLesson),
    [maxUnlockedLesson]
  );

  const unlockedAdjs = useMemo(
    () => ALL_ADJ_CONJUGATIONS.filter(a => (a.lesson ?? 5) <= maxUnlockedLesson),
    [maxUnlockedLesson]
  );

  const hasVerbs = unlockedVerbs.length > 0 && maxUnlockedLesson >= 3;
  const hasAdjs = unlockedAdjs.length > 0 && maxUnlockedLesson >= 5;

  const buildQuestion = useCallback((gameMode: ConjGameMode): ConjQuestion => {
    const useVerb =
      gameMode === 'verbs' ||
      !hasAdjs ||
      (gameMode === 'mixed' && hasVerbs && Math.random() > 0.3);

    if (useVerb && unlockedVerbs.length > 0) {
      const v = pickRandom(unlockedVerbs);
      const allForms: ConjugatedForm[] = [...v.forms.formal, ...v.forms.short, ...v.forms.advanced];
      const unlockedForms = allForms.filter(f => (f.minLesson ?? 3) <= maxUnlockedLesson);
      const target = pickRandom(unlockedForms.length > 0 ? unlockedForms : allForms);
      const distractors = shuffle(
        Array.from(new Set(allForms.filter(f => f.japanese !== target.japanese).map(f => f.japanese)))
      ).slice(0, 3);

      return {
        baseWord: v.dictionary,
        baseReading: v.reading,
        spanish: v.spanish,
        groupLabel: v.group === 'ru' ? 'Ru-verbo' : v.group === 'u' ? 'U-verbo' : 'Irregular',
        targetLabel: target.label,
        correct: target.japanese,
        correctReading: target.reading,
        options: shuffle([target.japanese, ...distractors])
      };
    }

    const a = pickRandom(unlockedAdjs.length > 0 ? unlockedAdjs : ALL_ADJ_CONJUGATIONS);
    const unlockedAdjForms = a.forms.filter((f, idx) => (f.minLesson ?? (idx === 4 ? 7 : 5)) <= maxUnlockedLesson);
    const target = pickRandom(unlockedAdjForms.length > 0 ? unlockedAdjForms : a.forms);
    const distractors = shuffle(
      Array.from(new Set(a.forms.filter(f => f.japanese !== target.japanese).map(f => f.japanese)))
    ).slice(0, 3);

    return {
      baseWord: a.base,
      baseReading: a.reading,
      spanish: a.spanish,
      groupLabel: a.type === 'i' ? 'い-Adjetivo' : 'な-Adjetivo',
      targetLabel: target.label,
      correct: target.japanese,
      correctReading: target.reading,
      options: shuffle([target.japanese, ...distractors])
    };
  }, [hasAdjs, hasVerbs, maxUnlockedLesson, unlockedVerbs, unlockedAdjs]);

  const startGame = () => {
    sound.playTap();
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setTimeLeft(60);
    setFeedback(null);
    setSelectedOpt(null);
    setRewarded(false);
    setQuestion(buildQuestion(mode));
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      setPhase('finished');
      sound.playLessonComplete();
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [phase, timeLeft]);

  const earnedXp = useMemo(() => Math.min(60, Math.max(5, Math.round(score / 10))), [score]);
  const earnedGems = useMemo(() => (correctCount >= 10 ? 5 : correctCount >= 5 ? 2 : 0), [correctCount]);

  useEffect(() => {
    if (phase === 'finished' && !rewarded) {
      setRewarded(true);
      recordMinigameScore('conjugation-blitz', score);
      if (score > 0) {
        onAwardReward(earnedXp, earnedGems);
      }
    }
  }, [phase, rewarded, score, earnedXp, earnedGems, onAwardReward]);

  const handleAnswer = (opt: string) => {
    if (!question || feedback !== null) return;
    setSelectedOpt(opt);
    const isRight = opt === question.correct;

    if (isRight) {
      sound.playCorrect();
      sound.speakJapanese(question.correctReading, 0.95);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo(b => Math.max(b, nextCombo));
      setCorrectCount(c => c + 1);
      setScore(s => s + 10 + nextCombo * 3);
      setFeedback('correct');
    } else {
      sound.playIncorrect();
      setCombo(0);
      setFeedback('wrong');
    }

    window.setTimeout(() => {
      setFeedback(null);
      setSelectedOpt(null);
      setQuestion(buildQuestion(mode));
    }, 480);
  };

  if (phase === 'ready') {
    return (
      <div className="bg-white dark:bg-[#1a2930] border-2 border-duo-gray-200 dark:border-[#2c3f49] rounded-3xl p-5 space-y-5 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <GitBranch className="w-5 h-5 text-cyan-500" />
            </div>
            <div>
              <h3 className="text-lg font-black text-duo-gray-800 dark:text-white">Conjugación Blitz</h3>
              <p className="text-xs font-bold text-duo-gray-400">
                60 seg • Roadmap hasta Lección {maxUnlockedLesson} ({unlockedVerbs.length} verbos, {unlockedAdjs.length} adj.)
              </p>
            </div>
          </div>
          <button
            onClick={onExit}
            className="text-xs font-black text-duo-gray-400 hover:text-duo-gray-600 dark:hover:text-gray-200 cursor-pointer"
          >
            Volver
          </button>
        </div>

        {!hasVerbs ? (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 text-xs font-bold text-amber-700 dark:text-amber-300 leading-relaxed">
            Completa al menos la <strong>Lección 3</strong> en tu Roadmap para desbloquear los primeros verbos y conjugaciones.
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-duo-gray-400">
                Modo de práctica
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'mixed', label: 'Mixto', disabled: false },
                  { id: 'verbs', label: 'Verbos', disabled: !hasVerbs },
                  { id: 'adjs', label: hasAdjs ? 'Adjetivos' : 'Adj. (L5+)', disabled: !hasAdjs }
                ] as const).map(m => (
                  <button
                    key={m.id}
                    disabled={m.disabled}
                    onClick={() => {
                      sound.playTap();
                      setMode(m.id);
                    }}
                    className={`py-2.5 rounded-2xl font-black text-xs border-2 transition-all ${
                      m.disabled
                        ? 'opacity-45 cursor-not-allowed border-duo-gray-200 dark:border-[#2c3f49] text-duo-gray-400'
                        : mode === m.id
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 cursor-pointer'
                        : 'border-duo-gray-200 dark:border-[#2c3f49] text-duo-gray-500 dark:text-gray-400 cursor-pointer'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startGame}
              className="w-full py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-600 text-white font-black text-sm shadow-[0_4px_0_0_#0891b2] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              ¡Empezar Reto!
            </button>
          </>
        )}
      </div>
    );
  }

  if (phase === 'finished') {
    return (
      <div className="bg-white dark:bg-[#1a2930] border-2 border-duo-gray-200 dark:border-[#2c3f49] rounded-3xl p-6 text-center space-y-4 animate-fade-in">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/15 border-2 border-amber-400/40 flex items-center justify-center">
          <Trophy className="w-8 h-8 text-amber-500" />
        </div>
        <div>
          <h3 className="text-xl font-black text-duo-gray-800 dark:text-white">¡Tiempo agotado!</h3>
          <p className="text-xs font-bold text-duo-gray-400 mt-1">
            {correctCount} conjugaciones correctas • Racha máx. {bestCombo}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-duo-gray-100/70 dark:bg-[#131f24] flex items-center justify-around">
          <div>
            <div className="text-[10px] font-black uppercase text-duo-gray-400">Puntos</div>
            <div className="text-2xl font-black text-cyan-500">{score}</div>
          </div>
          {score > 0 && (
            <div>
              <div className="text-[10px] font-black uppercase text-duo-gray-400">Recompensa</div>
              <div className="text-sm font-black text-duo-green flex items-center gap-1">
                <Sparkles className="w-4 h-4" /> +{earnedXp} XP {earnedGems > 0 ? `• +${earnedGems} 💎` : ''}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={startGame}
            className="py-3 rounded-2xl bg-cyan-500 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Jugar otra vez
          </button>
          <button
            onClick={onExit}
            className="py-3 rounded-2xl bg-duo-gray-100 dark:bg-[#233741] text-duo-gray-700 dark:text-gray-200 font-black text-xs cursor-pointer"
          >
            Menú de Juegos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#1a2930] border-2 border-duo-gray-200 dark:border-[#2c3f49] rounded-3xl p-5 space-y-4 animate-fade-in">
      {/* Top HUD */}
      <div className="flex items-center justify-between text-xs font-black">
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl ${
          timeLeft <= 10 ? 'bg-rose-500/15 text-rose-500' : 'bg-duo-gray-100 dark:bg-[#131f24] text-duo-gray-700 dark:text-gray-200'
        }`}>
          <Timer className="w-3.5 h-3.5" /> {timeLeft}s
        </div>
        <div className="flex items-center gap-2">
          {combo > 1 && (
            <span className="px-2 py-1 rounded-xl bg-amber-500/15 text-amber-500">
              🔥 x{combo}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
            {score} pts
          </span>
        </div>
      </div>

      {/* Question card */}
      {question && (
        <>
          <div className="p-4 rounded-2xl bg-duo-gray-100/70 dark:bg-[#131f24] border border-duo-gray-200 dark:border-[#2c3f49] text-center space-y-1.5">
            <div className="flex items-center justify-center gap-2">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                {question.groupLabel}
              </span>
              <button
                type="button"
                onClick={() => sound.speakJapanese(question.baseReading, 0.9)}
                className="p-1 rounded-lg bg-white dark:bg-[#1a2930] border border-duo-gray-200 dark:border-[#2c3f49] text-duo-blue cursor-pointer"
                title="Escuchar palabra base"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-2xl font-black font-['Noto_Sans_JP'] text-duo-gray-800 dark:text-white">
              {question.baseWord}
            </div>
            <div className="text-xs font-bold text-duo-gray-500 dark:text-gray-400">
              {question.baseReading} — {question.spanish}
            </div>
            <div className="pt-1">
              <span className="inline-block px-3 py-1 rounded-xl bg-duo-purple/15 text-duo-purple text-xs font-black">
                {question.targetLabel}
              </span>
            </div>
          </div>

          {/* 4 options */}
          <div className="grid grid-cols-1 gap-2">
            {question.options.map(opt => {
              let cls =
                'border-duo-gray-200 dark:border-[#2c3f49] bg-white dark:bg-[#131f24] text-duo-gray-800 dark:text-white hover:border-cyan-500';
              if (feedback !== null) {
                if (opt === question.correct) {
                  cls = 'border-duo-green bg-duo-green/15 text-duo-green';
                } else if (opt === selectedOpt) {
                  cls = 'border-duo-red bg-duo-red/15 text-duo-red';
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(opt)}
                  className={`py-3 px-4 rounded-2xl border-2 text-sm font-black font-['Noto_Sans_JP'] transition-all cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
