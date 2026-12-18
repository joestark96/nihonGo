import React, { useState, useMemo } from 'react';
import { Plane, Volume2, Search, Maximize2, X, Lightbulb, Star, Download, CheckCircle2, Calculator } from 'lucide-react';
import { TRAVEL_CATEGORIES, TRAVEL_PHRASES, TravelCategory, TravelPhrase } from '../data/travelPhrasesData';
import { sound } from '../services/sound';
import { audioStorage } from '../services/audioStorage';

interface TravelModePageProps {
  showRomaji?: boolean;
}

const FAVS_KEY = 'nihongo_travel_favorites_v1';
const RATE_KEY = 'nihongo_jpy_mxn_rate_v1';

function numberToJapaneseYenKana(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return 'ぜろえん';
  const num = Math.min(999999, Math.floor(n));
  const ones = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  const tens = ['', 'じゅう', 'にじゅう', 'さんじゅう', 'よんじゅう', 'ごじゅう', 'ろくじゅう', 'ななじゅう', 'はちじゅう', 'きゅうじゅう'];
  const hundreds = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
  const thousands = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];

  const man = Math.floor(num / 10000);
  const rem = num % 10000;
  const thou = Math.floor(rem / 1000);
  const hund = Math.floor((rem % 1000) / 100);
  const ten = Math.floor((rem % 100) / 10);
  const one = rem % 10;

  let res = '';
  if (man > 0) {
    if (man < 10) {
      res += `${ones[man]}まん`;
    } else {
      const mTen = Math.floor(man / 10);
      const mOne = man % 10;
      res += `${tens[mTen]}${ones[mOne]}まん`;
    }
  }
  res += `${thousands[thou]}${hundreds[hund]}${tens[ten]}${ones[one]}えん`;
  return res;
}

export const TravelModePage: React.FC<TravelModePageProps> = ({ showRomaji = true }) => {
  const [category, setCategory] = useState<'all' | 'favorites' | TravelCategory>('all');
  const [search, setSearch] = useState('');
  const [fullscreenPhrase, setFullscreenPhrase] = useState<TravelPhrase | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Offline audio download state for the 25 travel phrases
  const [isDownloading, setIsDownloading] = useState(false);
  const [dlProgress, setDlProgress] = useState<{ done: number; total: number } | null>(null);
  const [dlFinished, setDlFinished] = useState(false);

  // Yen Converter state
  const [showConverter, setShowConverter] = useState(false);
  const [yenInput, setYenInput] = useState('1500');
  const [mxnRate, setMxnRate] = useState<string>(() => {
    try {
      return localStorage.getItem(RATE_KEY) || '0.13';
    } catch {
      return '0.13';
    }
  });

  const yenNum = Math.max(0, parseInt(yenInput.replace(/\D/g, ''), 10) || 0);
  const rateNum = parseFloat(mxnRate) || 0.13;
  const mxnConverted = (yenNum * rateNum).toFixed(2);
  const yenReading = useMemo(() => numberToJapaneseYenKana(yenNum), [yenNum]);

  const toggleFavorite = (id: string) => {
    sound.playTap();
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      try {
        localStorage.setItem(FAVS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleDownloadTravelAudios = async () => {
    if (isDownloading) return;
    sound.playTap();
    const tasks = audioStorage.getTravelAudioTasks();
    setIsDownloading(true);
    setDlFinished(false);
    setDlProgress({ done: 0, total: tasks.length });

    await audioStorage.downloadBatch(tasks, (done, total) => {
      setDlProgress({ done, total });
    });

    setIsDownloading(false);
    setDlFinished(true);
    sound.playLessonComplete();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TRAVEL_PHRASES.filter(p => {
      if (category === 'favorites' && !favorites.includes(p.id)) return false;
      if (category !== 'all' && category !== 'favorites' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.spanish.toLowerCase().includes(q) ||
        p.romaji.toLowerCase().includes(q) ||
        p.japanese.includes(q) ||
        p.furigana.includes(q)
      );
    }).sort((a, b) => {
      const aFav = favorites.includes(a.id) ? 0 : 1;
      const bFav = favorites.includes(b.id) ? 0 : 1;
      return aFav - bFav;
    });
  }, [category, search, favorites]);

  return (
    <div className="max-w-md mx-auto px-4 pt-4 pb-28 space-y-4">
      {/* Header Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-md space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-black/20 text-[10px] font-black uppercase tracking-wider">
            <Plane className="w-3 h-3" /> 100% Offline • Japón
          </span>
          <span className="text-xs font-black opacity-90">{TRAVEL_PHRASES.length} frases</span>
        </div>
        <div>
          <h2 className="text-xl font-black tracking-tight">Modo Viaje Express (旅行会話)</h2>
          <p className="text-xs font-bold opacity-90 mt-0.5">
            Fija tus favoritas con ⭐, escucha con 🔊 o muéstralas en grande con 📱.
          </p>
        </div>

        {/* Quick Action Row: Offline Download + Yen Converter */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={isDownloading}
            onClick={handleDownloadTravelAudios}
            className="py-2 px-3 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-black text-[11px] flex items-center justify-center gap-1.5 backdrop-blur-xs cursor-pointer disabled:opacity-70"
          >
            {dlFinished ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" /> 25 audios listos
              </>
            ) : isDownloading && dlProgress ? (
              <>
                <Download className="w-3.5 h-3.5 animate-bounce" /> {dlProgress.done}/{dlProgress.total}
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" /> Bajar 25 audios
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setShowConverter(v => !v);
            }}
            className="py-2 px-3 rounded-2xl bg-black/20 hover:bg-black/30 text-white font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" /> {showConverter ? 'Ocultar Yenes' : 'Yenes ¥ ↔ MXN'}
          </button>
        </div>
      </div>

      {/* Collapsible Yen Converter + Japanese Number Audio */}
      {showConverter && (
        <div className="bg-white dark:bg-[#18272e] border-2 border-duo-gray-200 dark:border-[#283842] rounded-3xl p-4 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-duo-blue">
              Conversor Rápido ¥ ↔ MXN
            </span>
            <label className="flex items-center gap-1 text-[10px] font-bold text-gray-500 dark:text-gray-400">
              <span>1¥ =</span>
              <input
                type="number"
                step="0.01"
                value={mxnRate}
                onChange={e => {
                  setMxnRate(e.target.value);
                  try {
                    localStorage.setItem(RATE_KEY, e.target.value);
                  } catch {
                    // ignore
                  }
                }}
                className="w-14 px-1.5 py-0.5 rounded-lg bg-gray-100 dark:bg-[#131f24] border border-duo-gray-200 dark:border-[#283842] text-gray-800 dark:text-white font-black text-center text-[11px]"
              />
              <span>MXN</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-black text-gray-400">¥</span>
              <input
                type="number"
                inputMode="numeric"
                value={yenInput}
                onChange={e => setYenInput(e.target.value)}
                placeholder="1500"
                className="w-full pl-7 pr-3 py-2.5 rounded-2xl bg-gray-50 dark:bg-[#131f24] border-2 border-duo-gray-200 dark:border-[#283842] text-base font-black text-gray-900 dark:text-white focus:outline-none focus:border-duo-blue"
              />
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-duo-green/15 text-duo-green font-black text-sm shrink-0">
              ≈ ${mxnConverted} MXN
            </div>
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {['500', '1000', '2500', '5000', '10000'].map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  sound.playTap();
                  setYenInput(preset);
                }}
                className="px-2.5 py-1 rounded-xl bg-gray-100 dark:bg-[#131f24] border border-duo-gray-200 dark:border-[#283842] text-[11px] font-black text-gray-700 dark:text-gray-200 cursor-pointer"
              >
                ¥{Number(preset).toLocaleString()}
              </button>
            ))}
          </div>

          <div className="p-2.5 rounded-2xl bg-duo-blue/10 border border-duo-blue/30 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase text-duo-blue">Cómo se dice en japonés:</div>
              <div className="text-sm font-black font-['Noto_Sans_JP'] text-gray-900 dark:text-white truncate">
                {yenReading}
              </div>
            </div>
            <button
              type="button"
              onClick={() => sound.speakJapanese(yenReading, 0.9)}
              className="p-2 rounded-xl bg-duo-blue text-white shrink-0 cursor-pointer"
              title="Escuchar cantidad en japonés"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar frase (ej. agua, cuenta, tren, baño)..."
          className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white dark:bg-[#18272e] border-2 border-duo-gray-200 dark:border-[#283842] text-xs font-bold text-gray-800 dark:text-white focus:outline-none focus:border-duo-blue"
        />
      </div>

      {/* Category Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => {
            sound.playTap();
            setCategory('all');
          }}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer transition-all ${
            category === 'all'
              ? 'border-duo-blue bg-duo-blue/15 text-duo-blue'
              : 'border-duo-gray-200 dark:border-[#283842] bg-white dark:bg-[#18272e] text-gray-600 dark:text-gray-300'
          }`}
        >
          Todas
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playTap();
            setCategory('favorites');
          }}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer transition-all flex items-center gap-1 ${
            category === 'favorites'
              ? 'border-amber-400 bg-amber-500/15 text-amber-600 dark:text-amber-300'
              : 'border-duo-gray-200 dark:border-[#283842] bg-white dark:bg-[#18272e] text-gray-600 dark:text-gray-300'
          }`}
        >
          <span>⭐</span>
          <span>Favoritas {favorites.length > 0 ? `(${favorites.length})` : ''}</span>
        </button>

        {TRAVEL_CATEGORIES.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              sound.playTap();
              setCategory(c.id);
            }}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer transition-all flex items-center gap-1 ${
              category === c.id
                ? 'border-duo-blue bg-duo-blue/15 text-duo-blue'
                : 'border-duo-gray-200 dark:border-[#283842] bg-white dark:bg-[#18272e] text-gray-600 dark:text-gray-300'
            }`}
          >
            <span>{c.emoji}</span>
            <span>{c.label}</span>
          </button>
        ))}
      </div>

      {/* Phrase Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs font-bold text-gray-400 bg-white dark:bg-[#18272e] rounded-3xl border-2 border-dashed border-duo-gray-200 dark:border-[#283842]">
            {category === 'favorites'
              ? 'Aún no marcas frases favoritas. Toca la estrella ⭐ en tus frases más usadas.'
              : 'No se encontraron frases con esa búsqueda.'}
          </div>
        ) : (
          filtered.map(phrase => {
            const isFav = favorites.includes(phrase.id);
            return (
              <div
                key={phrase.id}
                className={`bg-white dark:bg-[#18272e] border-2 rounded-3xl p-4 space-y-2.5 shadow-sm ${
                  isFav
                    ? 'border-amber-400/70'
                    : 'border-duo-gray-200 dark:border-[#283842]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(phrase.id)}
                        className="cursor-pointer shrink-0"
                        title={isFav ? 'Quitar de favoritas' : 'Fijar como favorita'}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            isFav ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'
                          }`}
                        />
                      </button>
                      <div className="text-sm font-black text-duo-blue">{phrase.spanish}</div>
                    </div>
                    <div className="text-lg font-black font-['Noto_Sans_JP'] text-gray-900 dark:text-white leading-snug">
                      {phrase.japanese}
                    </div>
                    {phrase.japanese !== phrase.furigana && (
                      <div className="text-xs font-bold font-['Noto_Sans_JP'] text-gray-500 dark:text-gray-400 mt-0.5">
                        {phrase.furigana}
                      </div>
                    )}
                    {showRomaji && (
                      <div className="text-xs font-bold text-gray-400 dark:text-gray-400 mt-0.5">
                        {phrase.romaji}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => sound.speakJapanese(phrase.furigana, 0.9)}
                        className="p-2 rounded-xl bg-duo-blue text-white cursor-pointer"
                        title="Escuchar frase"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => sound.speakJapanese(phrase.furigana, 0.68)}
                        className="px-2 py-1.5 rounded-xl bg-duo-blue/15 text-duo-blue text-xs font-black cursor-pointer"
                        title="Escuchar lento"
                      >
                        🐢
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setFullscreenPhrase(phrase);
                      }}
                      className="px-2 py-1.5 rounded-xl bg-gray-100 dark:bg-[#131f24] border border-duo-gray-200 dark:border-[#283842] text-gray-700 dark:text-gray-200 text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer"
                      title="Mostrar en pantalla grande"
                    >
                      <Maximize2 className="w-3 h-3" /> Mostrar
                    </button>
                  </div>
                </div>

                {phrase.tip && (
                  <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-2 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                    <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                    <span>{phrase.tip}</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Fullscreen Display Modal (ideal to show staff in Japan) */}
      {fullscreenPhrase && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-5 animate-fade-in"
          onClick={() => setFullscreenPhrase(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#18272e] border-2 border-duo-blue rounded-3xl p-6 text-center space-y-4 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-duo-blue">
                Mostrar en Japón 🇯🇵
              </span>
              <button
                type="button"
                onClick={() => setFullscreenPhrase(null)}
                className="p-1.5 rounded-xl bg-gray-100 dark:bg-[#131f24] text-gray-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-3xl font-black font-['Noto_Sans_JP'] text-gray-900 dark:text-white leading-relaxed">
                {fullscreenPhrase.japanese}
              </p>
              {fullscreenPhrase.japanese !== fullscreenPhrase.furigana && (
                <p className="text-sm font-bold font-['Noto_Sans_JP'] text-gray-500 dark:text-gray-400">
                  {fullscreenPhrase.furigana}
                </p>
              )}
              <p className="text-sm font-black text-duo-blue">{fullscreenPhrase.spanish}</p>
            </div>

            <button
              type="button"
              onClick={() => sound.speakJapanese(fullscreenPhrase.furigana, 0.88)}
              className="w-full py-3.5 rounded-2xl bg-duo-blue text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" /> Reproducir Audio
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
