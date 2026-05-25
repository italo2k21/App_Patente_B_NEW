'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { T } from '@/lib/data/translations';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

interface Sign {
  category: string;
  categoryName: string;
  name: string;
  description: string;
  page: number;
  imageFile: string;
  shape: string;
  colorScheme: string;
  imageWidth?: number;
  imageHeight?: number;
  allImages?: string[];
}

interface SignCategory {
  code: string;
  name: string;
  description: string;
  shape: string;
  colorScheme: string;
  signCount: number;
}

interface TrafficSignsData {
  categories: SignCategory[];
  signs: Sign[];
}

const CATEGORY_ICONS: Record<string, string> = {
  PERICOLO: '⚠️',
  PRECEDENZA: '➡️',
  DIVIETO: '🚫',
  OBBLIGO: '🔵',
  INDICAZIONE: 'ℹ️',
  TEMPORANEO: '🚧',
  COMPLEMENTARE: '📋',
  PANNELLO_INTEGRATIVO: '📑',
  SEMAFORO: '🚦',
  ORIZZONTALE: '🛣️',
};

const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  PERICOLO: { bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-700', badge: 'bg-red-100 text-red-700 border-red-300' },
  PRECEDENZA: { bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-700 border-amber-300' },
  DIVIETO: { bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-800', badge: 'bg-red-100 text-red-800 border-red-400' },
  OBBLIGO: { bg: 'bg-blue-50', border: 'border-blue-300', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-700 border-blue-300' },
  INDICAZIONE: { bg: 'bg-green-50', border: 'border-green-300', text: 'text-green-700', badge: 'bg-green-100 text-green-700 border-green-300' },
  TEMPORANEO: { bg: 'bg-yellow-50', border: 'border-yellow-400', text: 'text-yellow-700', badge: 'bg-yellow-100 text-yellow-700 border-yellow-400' },
  COMPLEMENTARE: { bg: 'bg-purple-50', border: 'border-purple-300', text: 'text-purple-700', badge: 'bg-purple-100 text-purple-700 border-purple-300' },
  PANNELLO_INTEGRATIVO: { bg: 'bg-indigo-50', border: 'border-indigo-300', text: 'text-indigo-700', badge: 'bg-indigo-100 text-indigo-700 border-indigo-300' },
  SEMAFORO: { bg: 'bg-emerald-50', border: 'border-emerald-300', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  ORIZZONTALE: { bg: 'bg-gray-50', border: 'border-gray-300', text: 'text-gray-700', badge: 'bg-gray-100 text-gray-700 border-gray-300' },
};

type ViewMode = 'grid' | 'flashcard';

export default function DictionaryScreen() {
  const { lang, setLang, setScreen } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSign, setExpandedSign] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [knownSigns, setKnownSigns] = useState<Set<string>>(new Set());
  const [trafficData, setTrafficData] = useState<TrafficSignsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/signs-data.json')
      .then((res) => res.json())
      .then((data: TrafficSignsData) => {
        setTrafficData(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const categories = trafficData?.categories ?? [];
  const signs = trafficData?.signs ?? [];

  // Filter signs based on category and search
  const filteredSigns = useMemo(() => {
    let result = signs;
    if (selectedCategory !== 'ALL') {
      result = result.filter((s) => s.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.description.toLowerCase().includes(query) ||
          s.categoryName.toLowerCase().includes(query)
      );
    }
    return result;
  }, [signs, selectedCategory, searchQuery]);

  // Get categories that have signs
  const activeCategories = useMemo(() => {
    return categories.filter((c) => c.signCount > 0);
  }, [categories]);

  const getCategoryTranslation = useCallback((code: string) => {
    const keyMap: Record<string, string> = {
      PERICOLO: 'dict_pericolo',
      PRECEDENZA: 'dict_precedenza',
      DIVIETO: 'dict_divieto',
      OBBLIGO: 'dict_obbligo',
      INDICAZIONE: 'dict_indicazione',
      TEMPORANEO: 'dict_temporaneo',
      COMPLEMENTARE: 'dict_complementare',
      PANNELLO_INTEGRATIVO: 'dict_pannello',
      SEMAFORO: 'dict_semaforo',
      ORIZZONTALE: 'dict_orizzontale',
    };
    return t(keyMap[code] ?? code, lang);
  }, [lang]);

  const currentFlashcard = filteredSigns[flashcardIndex];

  const handleFlashcardNext = (known: boolean) => {
    if (currentFlashcard) {
      if (known) {
        setKnownSigns((prev) => new Set([...prev, currentFlashcard.name]));
      }
    }
    setFlashcardFlipped(false);
    if (flashcardIndex < filteredSigns.length - 1) {
      setFlashcardIndex(flashcardIndex + 1);
    }
  };

  const handleFlashcardPrev = () => {
    setFlashcardFlipped(false);
    if (flashcardIndex > 0) {
      setFlashcardIndex(flashcardIndex - 1);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f5f5f5]">
      {/* Flag bar */}
      <div className="h-1 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0" />

      {/* Top bar */}
      <nav className="bg-white border-b border-[#e0e0e0] px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <button
          className="flex items-center gap-1 text-[#3c3c3c] font-extrabold text-sm"
          onClick={() => setScreen('home')}
        >
          ← <span>{t('quiz_back', lang)}</span>
        </button>
        <div className="text-lg font-black text-[#3c3c3c]">{t('dict_title', lang)}</div>
        <div className="flex gap-1 bg-[#f1f1f1] p-1 rounded-full border border-[#e5e5e5]">
          <button
            className={`px-2 py-1 rounded-full text-xs font-extrabold transition-all ${lang === 'it' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
            onClick={() => setLang('it')}
          >
            🇮🇹
          </button>
          <button
            className={`px-2 py-1 rounded-full text-xs font-extrabold transition-all ${lang === 'es' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
            onClick={() => setLang('es')}
          >
            🇪🇸
          </button>
        </div>
      </nav>

      {/* View mode toggle */}
      <div className="bg-white px-4 py-2.5 border-b border-[#e0e0e0] flex items-center gap-2">
        <button
          onClick={() => setViewMode('grid')}
          className={`flex-1 py-2 rounded-xl text-sm font-extrabold transition-all ${
            viewMode === 'grid'
              ? 'bg-[#1cb0f6] text-white shadow-sm'
              : 'bg-[#f5f5f5] text-[#afafaf] border border-[#e0e0e0]'
          }`}
        >
          📋 {t('dict_title', lang)}
        </button>
        <button
          onClick={() => {
            setViewMode('flashcard');
            setFlashcardIndex(0);
            setFlashcardFlipped(false);
          }}
          className={`flex-1 py-2 rounded-xl text-sm font-extrabold transition-all ${
            viewMode === 'flashcard'
              ? 'bg-[#58cc02] text-white shadow-sm'
              : 'bg-[#f5f5f5] text-[#afafaf] border border-[#e0e0e0]'
          }`}
        >
          🃏 {t('dict_flashcard', lang)}
        </button>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16">
          <div className="text-4xl mb-4 animate-bounce">🚗</div>
          <div className="text-sm font-bold text-[#afafaf]">{t('loading', lang)}</div>
        </div>
      ) : viewMode === 'grid' ? (
        <>
          {/* Search bar */}
          <div className="bg-white px-4 py-3 border-b border-[#e0e0e0]">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#afafaf]">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('dict_search', lang)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#e5e5e5] bg-[#f9f9f9] text-sm font-bold text-[#3c3c3c] placeholder:text-[#c0c0c0] focus:outline-none focus:border-[#1cb0f6] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Category filter */}
          <div className="bg-white px-4 py-3 border-b border-[#e0e0e0]">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedCategory('ALL')}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-extrabold transition-all whitespace-nowrap ${
                  selectedCategory === 'ALL'
                    ? 'bg-[#3c3c3c] text-white shadow-sm'
                    : 'bg-[#f5f5f5] text-[#777] border border-[#e0e0e0]'
                }`}
              >
                {t('dict_all', lang)} ({signs.length})
              </button>
              {activeCategories.map((cat) => {
                const colors = CATEGORY_COLORS[cat.code] || CATEGORY_COLORS.INDICAZIONE;
                return (
                  <button
                    key={cat.code}
                    onClick={() => setSelectedCategory(cat.code)}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-extrabold transition-all whitespace-nowrap ${
                      selectedCategory === cat.code
                        ? `${colors.badge} border shadow-sm`
                        : 'bg-[#f5f5f5] text-[#777] border border-[#e0e0e0]'
                    }`}
                  >
                    {CATEGORY_ICONS[cat.code]} {getCategoryTranslation(cat.code)} ({cat.signCount})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results count */}
          <div className="px-4 py-2 bg-[#f5f5f5]">
            <span className="text-xs font-bold text-[#999]">
              {t('dict_signs_count', lang).replace('{n}', String(filteredSigns.length))}
            </span>
          </div>

          {/* Signs grid */}
          <div className="flex-1 px-3 pb-6">
            {filteredSigns.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="text-5xl mb-4">🔍</div>
                <div className="text-base font-black text-[#afafaf]">{t('dict_no_results', lang)}</div>
                <div className="text-sm text-[#c0c0c0] mt-1 font-bold">{t('dict_no_results_desc', lang)}</div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {filteredSigns.map((sign) => {
                  const colors = CATEGORY_COLORS[sign.category] || CATEGORY_COLORS.INDICAZIONE;
                  const isExpanded = expandedSign === sign.name;

                  return (
                    <div
                      key={sign.name}
                      className={`rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                        isExpanded
                          ? `col-span-2 sm:col-span-2 md:col-span-3 lg:col-span-3 ${colors.border} ${colors.bg} shadow-lg`
                          : `border-[#e5e5e5] bg-white shadow-[0_2px_0_#e5e5e5] hover:shadow-md hover:-translate-y-0.5`
                      }`}
                      onClick={() => setExpandedSign(isExpanded ? null : sign.name)}
                    >
                      <div className={`${isExpanded ? 'flex flex-col md:flex-row' : ''}`}>
                        {/* Image */}
                        <div className={`${isExpanded ? 'md:w-1/3 p-4 flex items-center justify-center bg-white' : 'p-3 flex items-center justify-center bg-[#fafafa]'}`}>
                          {sign.imageFile ? (
                            <img
                              src={`/signs/${sign.imageFile}`}
                              alt={sign.name}
                              className={`${isExpanded ? 'w-40 h-40 sm:w-48 sm:h-48' : 'w-16 h-16 sm:w-20 sm:h-20'} object-contain`}
                              loading="lazy"
                            />
                          ) : (
                            <div className={`${isExpanded ? 'w-40 h-40' : 'w-16 h-16 sm:w-20 sm:h-20'} flex items-center justify-center bg-[#f0f0f0] rounded-xl`}>
                              <span className="text-3xl">{CATEGORY_ICONS[sign.category] || '🪧'}</span>
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className={`${isExpanded ? 'md:w-2/3 p-4' : 'p-2.5 pt-0'}`}>
                          <div className={`${isExpanded ? 'text-base' : 'text-[11px] sm:text-xs'} font-black text-[#3c3c3c] leading-tight mb-1 line-clamp-2`}>
                            {sign.name}
                          </div>
                          {isExpanded ? (
                            <div className="space-y-3">
                              {/* Category badge */}
                              <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-extrabold border ${colors.badge}`}>
                                {CATEGORY_ICONS[sign.category]} {getCategoryTranslation(sign.category)}
                              </span>

                              {/* Description */}
                              <div>
                                <div className="text-[11px] font-extrabold text-[#999] uppercase tracking-wider mb-1">
                                  {t('dict_description', lang)}
                                </div>
                                <div className="text-sm text-[#555] leading-relaxed font-medium">
                                  {sign.description}
                                </div>
                              </div>

                              {/* Shape & Colors */}
                              <div className="grid grid-cols-2 gap-2">
                                <div className="bg-white rounded-xl p-2.5 border border-[#e5e5e5]">
                                  <div className="text-[10px] font-extrabold text-[#999] uppercase tracking-wider mb-0.5">
                                    {t('dict_shape', lang)}
                                  </div>
                                  <div className="text-xs text-[#555] font-bold">{sign.shape}</div>
                                </div>
                                <div className="bg-white rounded-xl p-2.5 border border-[#e5e5e5]">
                                  <div className="text-[10px] font-extrabold text-[#999] uppercase tracking-wider mb-0.5">
                                    {t('dict_colors', lang)}
                                  </div>
                                  <div className="text-xs text-[#555] font-bold">{sign.colorScheme}</div>
                                </div>
                              </div>

                              {/* Page reference */}
                              <div className="text-[10px] text-[#bbb] font-bold">
                                {t('dict_page', lang)} {sign.page}
                              </div>
                            </div>
                          ) : (
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${colors.badge}`}>
                              {CATEGORY_ICONS[sign.category]}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Flashcard mode */
        <div className="flex-1 px-4 py-6 flex flex-col items-center">
          {/* Progress */}
          <div className="w-full max-w-md mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-extrabold text-[#999]">
                {flashcardIndex + 1} / {filteredSigns.length}
              </span>
              <span className="text-xs font-extrabold text-[#58cc02]">
                {t('dict_progress', lang)
                  .replace('{known}', String(knownSigns.size))
                  .replace('{total}', String(filteredSigns.length))}
              </span>
            </div>
            <div className="h-2.5 bg-[#e5e5e5] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${filteredSigns.length > 0 ? ((flashcardIndex + 1) / filteredSigns.length) * 100 : 0}%`,
                  background: 'linear-gradient(90deg, #58cc02, #1cb0f6)',
                }}
              />
            </div>
          </div>

          {currentFlashcard ? (
            <>
              {/* Category badge */}
              <div className="mb-3">
                <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold border ${CATEGORY_COLORS[currentFlashcard.category]?.badge || CATEGORY_COLORS.INDICAZIONE.badge}`}>
                  {CATEGORY_ICONS[currentFlashcard.category]} {getCategoryTranslation(currentFlashcard.category)}
                </span>
              </div>

              {/* Flashcard */}
              <div
                className="w-full max-w-md aspect-[3/4] perspective-1000 cursor-pointer mb-4"
                onClick={() => setFlashcardFlipped(!flashcardFlipped)}
              >
                <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${flashcardFlipped ? 'rotate-y-180' : ''}`}>
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl border-2 border-[#e5e5e5] bg-white shadow-lg flex flex-col items-center justify-center p-6">
                    <div className="text-sm font-extrabold text-[#afafaf] uppercase tracking-wider mb-4">
                      {currentFlashcard.name}
                    </div>
                    {currentFlashcard.imageFile ? (
                      <img
                        src={`/signs/${currentFlashcard.imageFile}`}
                        alt={currentFlashcard.name}
                        className="w-40 h-40 sm:w-48 sm:h-48 object-contain mb-4"
                      />
                    ) : (
                      <div className="w-40 h-40 flex items-center justify-center bg-[#f0f0f0] rounded-2xl mb-4">
                        <span className="text-6xl">{CATEGORY_ICONS[currentFlashcard.category] || '🪧'}</span>
                      </div>
                    )}
                    <div className="text-xs text-[#c0c0c0] font-bold">
                      {t('dict_flip', lang)}
                    </div>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border-2 border-[#1cb0f6] bg-gradient-to-b from-[#e8f7ff] to-white shadow-lg flex flex-col p-6 overflow-y-auto">
                    <div className="text-base font-black text-[#3c3c3c] mb-3 text-center">
                      {currentFlashcard.name}
                    </div>
                    <div className="flex-1 overflow-y-auto">
                      <div className="text-sm text-[#555] leading-relaxed font-medium">
                        {currentFlashcard.description}
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-[#e5e5e5]">
                      <div className="text-[10px] text-[#bbb] font-bold">
                        {t('dict_shape', lang)}: {currentFlashcard.shape}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center gap-3 w-full max-w-md">
                <button
                  onClick={handleFlashcardPrev}
                  disabled={flashcardIndex === 0}
                  className="w-14 h-14 rounded-2xl border-2 border-[#e5e5e5] bg-white shadow-[0_3px_0_#e5e5e5] flex items-center justify-center text-xl font-black text-[#afafaf] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  ←
                </button>

                <button
                  onClick={() => handleFlashcardNext(false)}
                  className="flex-1 h-14 rounded-2xl border-2 border-[#ff9600] bg-[#ffc800] shadow-[0_3px_0_#e68500] flex items-center justify-center text-sm font-black text-white active:translate-y-0.5 active:shadow-none transition-all"
                >
                  📖 {t('dict_studying', lang)}
                </button>

                <button
                  onClick={() => handleFlashcardNext(true)}
                  className="flex-1 h-14 rounded-2xl border-2 border-[#46a302] bg-[#58cc02] shadow-[0_3px_0_#46a302] flex items-center justify-center text-sm font-black text-white active:translate-y-0.5 active:shadow-none transition-all"
                >
                  ✅ {t('dict_known', lang)}
                </button>

                <button
                  onClick={() => {
                    if (flashcardIndex < filteredSigns.length - 1) {
                      setFlashcardIndex(flashcardIndex + 1);
                      setFlashcardFlipped(false);
                    }
                  }}
                  disabled={flashcardIndex >= filteredSigns.length - 1}
                  className="w-14 h-14 rounded-2xl border-2 border-[#e5e5e5] bg-white shadow-[0_3px_0_#e5e5e5] flex items-center justify-center text-xl font-black text-[#afafaf] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  →
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="text-5xl mb-4">🃏</div>
              <div className="text-base font-black text-[#afafaf]">{t('dict_no_results', lang)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
