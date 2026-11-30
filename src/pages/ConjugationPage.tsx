import React, { useState } from 'react';
import { Volume2, Sparkles, RotateCcw, Trophy, BookOpen } from 'lucide-react';
import { ALL_VERB_CONJUGATIONS, ALL_ADJ_CONJUGATIONS, ConjugatedForm } from '../data/conjugationData';
import { sound } from '../services/sound';
import { CustomSelect } from '../components/UI/CustomSelect';

interface ConjugationPageProps {
  showRomaji?: boolean;
  onAwardReward?: (xp: number, gems: number) => void;
}

type ConjTab = 'verbs' | 'adjectives' | 'practice';

interface PracticeQ {
  prompt: string;
  base: string;
  targetLabel: string;
  correct: string;
  reading: string;
  options: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildConjugationPractice(): PracticeQ[] {
  const questions: PracticeQ[] = [];
  const verbs = shuffle(ALL_VERB_CONJUGATIONS).slice(0, 5);
  for (const v of verbs) {
    const allForms = [...v.forms.formal, ...v.forms.short, ...v.forms.advanced];
    const target = allForms[Math.floor(Math.random() * allForms.length)];
    const distractors = shuffle(
      allForms.filter(f => f.japanese !== target.japanese).map(f => f.japanese)
    ).slice(0, 3);
    questions.push({
      prompt: `Conjuga 「${v.dictionary}」 (${v.spanish}) a:`,
      base: v.dictionary,
      targetLabel: target.label,
      correct: target.japanese,
      reading: target.reading,
      options: shuffle([target.japanese, ...distractors])
    });
  }
  return questions;
}

export const ConjugationPage: React.FC<ConjugationPageProps> = ({ onAwardReward }) => {
  const [tab, setTab] = useState<ConjTab>('verbs');
  const [selectedVerbId, setSelectedVerbId] = useState<string>(ALL_VERB_CONJUGATIONS[0].id);
  const [selectedAdjId, setSelectedAdjId] = useState<string>(ALL_ADJ_CONJUGATIONS[0].id);

  // Practice state
  const [practiceQs, setPracticeQs] = useState<PracticeQ[]>(() => buildConjugationPractice());
  const [pIdx, setPIdx] = useState(0);
  const [pSelected, setPSelected] = useState<string | null>(null);
  const [pCorrect, setPCorrect] = useState(0);
  const [pFinished, setPFinished] = useState(false);

  const activeVerb =
    ALL_VERB_CONJUGATIONS.find(v => v.id === selectedVerbId) || ALL_VERB_CONJUGATIONS[0];

  const activeAdj =
    ALL_ADJ_CONJUGATIONS.find(a => a.id === selectedAdjId) || ALL_ADJ_CONJUGATIONS[0];

  const renderFormRows = (title: string, badgeColor: string, rows: ConjugatedForm[]) => (
    <div className="bg-white dark:bg-[#1a2930] border-2 border-duo-gray-200 dark:border-[#2c3f49] rounded-3xl p-4 space-y-2.5">
      <span className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg ${badgeColor}`}>
        {title}
      </span>
      <div className="space-y-2">
        {rows.map(row => (
          <button
            key={row.label}
            type="button"
            onClick={() => sound.speakJapanese(row.reading, 0.9)}
            className="w-full p-2.5 rounded-2xl bg-duo-gray-100/70 dark:bg-[#131f24] border border-duo-gray-200 dark:border-[#2c3f49] hover:border-duo-blue flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase text-duo-gray-400">{row.label}</div>
              <div className="text-base font-black text-duo-gray-800 dark:text-white">{row.japanese}</div>
              <div className="text-[11px] font-bold text-duo-blue">{row.reading}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold text-duo-gray-500 dark:text-gray-300 text-right max-w-[130px]">
                {row.spanish}
              </span>
              <Volume2 className="w-4 h-4 text-duo-blue shrink-0" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const restartPractice = () => {
    sound.playTap();
    setPracticeQs(buildConjugationPractice());
    setPIdx(0);
    setPSelected(null);
    setPCorrect(0);
    setPFinished(false);
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-4 pb-28 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-duo-gray-800 dark:text-white tracking-tight">
            Tablas de Conjugación
          </h2>
          <p className="text-xs font-bold text-duo-gray-400">
            Verbos (U, Ru, Irregulares), Adjetivos y Práctica (活用表)
          </p>
        </div>
        <BookOpen className="w-6 h-6 text-duo-blue" />
      </div>

      {/* 3-tab switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-duo-gray-100 dark:bg-[#18272e] border border-duo-gray-200 dark:border-[#283842]">
        {([
          { id: 'verbs', label: 'Verbos' },
          { id: 'adjectives', label: 'Adjetivos' },
          { id: 'practice', label: 'Práctica' }
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => { sound.playTap(); setTab(t.id); }}
            className={`py-2 rounded-xl font-black text-xs transition-all cursor-pointer ${
              tab === t.id
                ? 'bg-white dark:bg-[#233741] text-duo-blue shadow-sm'
                : 'text-duo-gray-500 dark:text-gray-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'verbs' && (
        <div className="space-y-4">
          {/* Searchable Modal Dropdown with Ru/U/Irregular filters inside */}
          <CustomSelect
            value={activeVerb.id}
            onChange={(val) => {
              const id = String(val);
              setSelectedVerbId(id);
              const found = ALL_VERB_CONJUGATIONS.find(v => v.id === id);
              if (found) sound.speakJapanese(found.reading, 0.9);
            }}
            title={`Elegir Verbo (${ALL_VERB_CONJUGATIONS.length})`}
            searchable
            filterTabs={[
              { id: 'all', label: `Todos (${ALL_VERB_CONJUGATIONS.length})` },
              { id: 'ru', label: 'Ru-verbo (一段)' },
              { id: 'u', label: 'U-verbo (五段)' },
              { id: 'irr', label: 'Irregular' }
            ]}
            buttonClassName="w-full flex items-center justify-between gap-2 bg-white dark:bg-[#18272e] border-2 border-duo-gray-200 dark:border-[#2c3f49] hover:border-duo-blue focus:border-duo-blue rounded-2xl py-3 px-4 text-xs md:text-sm font-black text-gray-800 dark:text-gray-100 shadow-sm focus:outline-none cursor-pointer text-left"
            options={ALL_VERB_CONJUGATIONS.map(v => ({
              value: v.id,
              category: v.group,
              label: `${v.lesson !== undefined ? `[L${v.lesson}] ` : ''}${v.dictionary} (${v.reading}) — ${v.spanish}`,
              description: `${v.romaji} • ${v.group === 'ru' ? 'Grupo II (Ru)' : v.group === 'u' ? 'Grupo I (U)' : 'Irregular'}`
            }))}
          />

          {/* Active verb rule banner */}
          <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-[#122631] border border-sky-200 dark:border-sky-800/60 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-base font-black text-duo-gray-800 dark:text-white">
                  {activeVerb.dictionary} ({activeVerb.reading}) — {activeVerb.spanish}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-duo-blue/15 text-duo-blue">
                  {activeVerb.group === 'ru' ? 'Grupo II (Ru)' : activeVerb.group === 'u' ? 'Grupo I (U)' : 'Irregular'}
                </span>
                <button
                  type="button"
                  onClick={() => sound.speakJapanese(activeVerb.reading, 0.9)}
                  className="p-1.5 rounded-xl bg-duo-blue text-white cursor-pointer"
                  title="Escuchar verbo"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-xs font-bold text-sky-800 dark:text-sky-200">💡 {activeVerb.ruleNote}</p>
          </div>

          {renderFormRows('Forma Formal (〜ます)', 'bg-duo-green/15 text-duo-green', activeVerb.forms.formal)}
          {renderFormRows('Forma Corta / Diccionario', 'bg-duo-blue/15 text-duo-blue', activeVerb.forms.short)}
          {renderFormRows('Formas Intermedias y N4', 'bg-duo-purple/15 text-duo-purple', activeVerb.forms.advanced)}
        </div>
      )}

      {tab === 'adjectives' && (
        <div className="space-y-4">
          {/* Searchable Modal Dropdown with i/na filters inside */}
          <CustomSelect
            value={activeAdj.id}
            onChange={(val) => {
              const id = String(val);
              setSelectedAdjId(id);
              const found = ALL_ADJ_CONJUGATIONS.find(a => a.id === id);
              if (found) sound.speakJapanese(found.reading, 0.9);
            }}
            title={`Elegir Adjetivo (${ALL_ADJ_CONJUGATIONS.length})`}
            searchable
            filterTabs={[
              { id: 'all', label: `Todos (${ALL_ADJ_CONJUGATIONS.length})` },
              { id: 'i', label: 'い-Adjetivo' },
              { id: 'na', label: 'な-Adjetivo' }
            ]}
            buttonClassName="w-full flex items-center justify-between gap-2 bg-white dark:bg-[#18272e] border-2 border-duo-gray-200 dark:border-[#2c3f49] hover:border-duo-purple focus:border-duo-purple rounded-2xl py-3 px-4 text-xs md:text-sm font-black text-gray-800 dark:text-gray-100 shadow-sm focus:outline-none cursor-pointer text-left"
            options={ALL_ADJ_CONJUGATIONS.map(a => ({
              value: a.id,
              category: a.type,
              label: `${a.lesson !== undefined ? `[L${a.lesson}] ` : ''}${a.base} (${a.reading}) — ${a.spanish}`,
              description: `${a.romaji ? `${a.romaji} • ` : ''}${a.type === 'i' ? 'い-Adjetivo' : 'な-Adjetivo'}`
            }))}
          />

          {activeAdj &&
            renderFormRows(
              `${activeAdj.base} (${activeAdj.reading}) — ${activeAdj.spanish}`,
              'bg-duo-purple/15 text-duo-purple',
              activeAdj.forms
            )}
        </div>
      )}

      {tab === 'practice' && (
        <div className="bg-white dark:bg-[#1a2930] border-2 border-duo-gray-200 dark:border-[#2c3f49] rounded-3xl p-5 space-y-4">
          {pFinished ? (
            <div className="text-center space-y-4 py-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-duo-green/15 border-2 border-duo-green/40 flex items-center justify-center">
                <Trophy className="w-7 h-7 text-duo-green" />
              </div>
              <h3 className="text-xl font-black text-duo-gray-800 dark:text-white">¡Práctica Completada!</h3>
              <p className="text-sm font-bold text-duo-gray-500 dark:text-gray-300">
                Acertaste {pCorrect} de {practiceQs.length} conjugaciones.
              </p>
              {pCorrect > 0 && (
                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-duo-green/15 text-duo-green font-black text-xs">
                  <Sparkles className="w-4 h-4" /> +{pCorrect * 5 + 5} XP · +2 💎
                </div>
              )}
              <button
                onClick={restartPractice}
                className="w-full py-3 rounded-2xl bg-duo-green text-white font-black text-sm border-b-4 border-duo-green-dark flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Practicar otra vez
              </button>
            </div>
          ) : (
            (() => {
              const q = practiceQs[pIdx];
              return (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-duo-blue">
                      Pregunta {pIdx + 1} / {practiceQs.length}
                    </span>
                    <span className="text-xs font-black text-duo-green">{pCorrect} aciertos</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-duo-gray-100/80 dark:bg-[#131f24] text-center space-y-1">
                    <p className="text-sm font-black text-duo-gray-800 dark:text-white">{q.prompt}</p>
                    <span className="inline-block px-3 py-1 rounded-xl bg-duo-blue/15 text-duo-blue font-black text-xs">
                      {q.targetLabel}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {q.options.map(opt => {
                      let cls =
                        'border-duo-gray-200 dark:border-[#2e4450] bg-white dark:bg-[#1f313b] text-duo-gray-800 dark:text-white';
                      if (pSelected) {
                        if (opt === q.correct) cls = 'border-duo-green bg-duo-green/15 text-duo-green';
                        else if (opt === pSelected) cls = 'border-red-500 bg-red-500/15 text-red-500';
                      }
                      return (
                        <button
                          key={opt}
                          disabled={Boolean(pSelected)}
                          onClick={() => {
                            setPSelected(opt);
                            if (opt === q.correct) {
                              sound.playCorrect();
                              sound.speakJapanese(q.reading, 0.9);
                              setPCorrect(c => c + 1);
                            } else {
                              sound.playIncorrect();
                            }
                          }}
                          className={`w-full p-3.5 rounded-2xl border-2 text-left text-base font-black cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {pSelected && (
                    <button
                      onClick={() => {
                        sound.playTap();
                        if (pIdx + 1 >= practiceQs.length) {
                          setPFinished(true);
                          sound.playLessonComplete();
                          if (pCorrect > 0) onAwardReward?.(pCorrect * 5 + 5, 2);
                        } else {
                          setPIdx(i => i + 1);
                          setPSelected(null);
                        }
                      }}
                      className="w-full py-3 rounded-2xl bg-duo-blue text-white font-black text-sm border-b-4 border-duo-blue-dark cursor-pointer"
                    >
                      {pIdx + 1 >= practiceQs.length ? 'Ver Resultado' : 'Siguiente 👉'}
                    </button>
                  )}
                </>
              );
            })()
          )}
        </div>
      )}
    </div>
  );
};
