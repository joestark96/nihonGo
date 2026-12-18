import React, { useState, useMemo } from 'react';
import { Plane, Volume2, Search, Maximize2, X, Lightbulb } from 'lucide-react';
import { TRAVEL_CATEGORIES, TRAVEL_PHRASES, TravelCategory, TravelPhrase } from '../data/travelPhrasesData';
import { sound } from '../services/sound';

interface TravelModePageProps {
  showRomaji?: boolean;
}

export const TravelModePage: React.FC<TravelModePageProps> = ({ showRomaji = true }) => {
  const [category, setCategory] = useState<'all' | TravelCategory>('all');
  const [search, setSearch] = useState('');
  const [fullscreenPhrase, setFullscreenPhrase] = useState<TravelPhrase | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TRAVEL_PHRASES.filter(p => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.spanish.toLowerCase().includes(q) ||
        p.romaji.toLowerCase().includes(q) ||
        p.japanese.includes(q) ||
        p.furigana.includes(q)
      );
    });
  }, [category, search]);

  return (
    <div className="max-w-md mx-auto px-4 pt-4 pb-28 space-y-4">
      {/* Header Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-md">
        <div className="flex items-center justify-between mb-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-black/20 text-[10px] font-black uppercase tracking-wider">
            <Plane className="w-3 h-3" /> 100% Offline • Japón
          </span>
          <span className="text-xs font-black opacity-90">{TRAVEL_PHRASES.length} frases</span>
        </div>
        <h2 className="text-xl font-black tracking-tight">Modo Viaje Express (旅行会話)</h2>
        <p className="text-xs font-bold opacity-90 mt-0.5">
          Toca 🔊 para escuchar o 📱 para mostrar la frase gigante en pantalla.
        </p>
      </div>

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
            No se encontraron frases con esa búsqueda.
          </div>
        ) : (
          filtered.map(phrase => (
            <div
              key={phrase.id}
              className="bg-white dark:bg-[#18272e] border-2 border-duo-gray-200 dark:border-[#283842] rounded-3xl p-4 space-y-2.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-duo-blue mb-1">{phrase.spanish}</div>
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
          ))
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
