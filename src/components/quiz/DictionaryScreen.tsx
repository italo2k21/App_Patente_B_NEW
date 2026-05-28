'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { T } from '@/lib/data/translations';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

/** Get the localized name for a sign */
function signName(sign: Sign, lang: 'it' | 'es'): string {
  return lang === 'es' && sign.name_es ? sign.name_es : sign.name;
}

/** Get the localized description for a sign */
function signDesc(sign: Sign, lang: 'it' | 'es'): string {
  return lang === 'es' && sign.description_es ? sign.description_es : sign.description;
}

/** Get the localized shape for a sign */
function signShape(sign: Sign, lang: 'it' | 'es'): string {
  return lang === 'es' && sign.shape_es ? sign.shape_es : sign.shape;
}

/** Get the localized color scheme for a sign */
function signColors(sign: Sign, lang: 'it' | 'es'): string {
  return lang === 'es' && sign.colorScheme_es ? sign.colorScheme_es : sign.colorScheme;
}

interface Sign {
  category: string;
  categoryName: string;
  name: string;
  description: string;
  name_es?: string;
  description_es?: string;
  categoryName_es?: string;
  shape_es?: string;
  colorScheme_es?: string;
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
  name_es?: string;
  description_es?: string;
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
  PANNELLO_INTEGRATIVO: { bg: 'bg-sky-50', border: 'border-sky-300', text: 'text-sky-700', badge: 'bg-sky-100 text-sky-700 border-sky-300' },
  SEMAFORO: { bg: 'bg-emerald-50', border: 'border-emerald-300', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  ORIZZONTALE: { bg: 'bg-gray-50', border: 'border-gray-300', text: 'text-gray-700', badge: 'bg-gray-100 text-gray-700 border-gray-300' },
};

// Spanish description mapping for key sign types
const ES_DESCRIPTION_MAP: Record<string, string> = {
  PERICOLO: 'Señales de Peligro: Advierten al usuario de la vía sobre situaciones peligrosas y aconsejan y/o imponen comportamientos adecuados, en primer lugar la reducción de velocidad.',
  PRECEDENZA: 'Señales de Prioridad: Indican y preseñalan la obligación de ceder el paso a otros vehículos, o advierten al conductor sobre su derecho de prioridad.',
  DIVIETO: 'Señales de Prohibición: Prohíben o limitan el tránsito de todos o algunos vehículos, o imponen limitaciones de velocidad, adelantamiento, estacionamiento, etc.',
  OBBLIGO: 'Señales de Obligación: Imponen un comportamiento (seguir en cierta dirección, detenerse, mantener una velocidad mínima, circular con cadenas), o reservan el uso de la vía a categorías específicas.',
  INDICAZIONE: 'Señales de Indicación: Proporcionan información para identificar recorridos, calles, localidades, servicios, etc.',
  TEMPORANEO: 'Señales Temporales y de Obra: Señales temporales colocadas en presencia de obras viales o situaciones temporales.',
  COMPLEMENTARE: 'Señales Complementarias: Complementan las señales de peligro, de prescripción o de indicación, completando su significado.',
  PANNELLO_INTEGRATIVO: 'Paneles Complementarios: Paneles que complementan las señales verticales completando o precisando su significado.',
  SEMAFORO: 'Semáforos y Señales Manuales de los Agentes: Señales luminosas y manuales para la regulación del tráfico.',
  ORIZZONTALE: 'Señalización Horizontal y Señales en los Obstáculos: Señales y franjas trazadas sobre el pavimento vial.',
};

type ViewMode = 'grid' | 'flashcard' | 'quiz';

// ─── Sign Quiz Sub-Component ────────────────────────────────────
function generateQuizRound(allSigns: Sign[]): Sign[] {
  const shuffled = [...allSigns].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(10, allSigns.length));
}

function generateOptions(correct: Sign, allSigns: Sign[]): { options: Sign[]; correctIdx: number } {
  const sameCategory = allSigns.filter((s) => s.category === correct.category && s.name !== correct.name);
  const otherCategory = allSigns.filter((s) => s.category !== correct.category && s.name !== correct.name);
  const wrongPool = [...sameCategory.sort(() => Math.random() - 0.5), ...otherCategory.sort(() => Math.random() - 0.5)];
  const wrongOpts = wrongPool.slice(0, 3);
  const allOpts = [correct, ...wrongOpts].sort(() => Math.random() - 0.5);
  return { options: allOpts, correctIdx: allOpts.findIndex((o) => o.name === correct.name && o.category === correct.category) };
}

function SignQuizMode({ signs, lang, onBack }: { signs: Sign[]; lang: 'it' | 'es'; onBack: () => void }) {
  const { addXp, markSignLearned, addSignQuizScore } = useAppStore();
  const [quizSigns, setQuizSigns] = useState<Sign[]>(() => generateQuizRound(signs));
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Generate options for current question using useMemo
  const { options, correctIdx } = useMemo(() => {
    if (quizSigns.length === 0 || currentQ >= quizSigns.length) {
      return { options: [], correctIdx: 0 };
    }
    return generateOptions(quizSigns[currentQ], signs);
  }, [quizSigns, currentQ, signs]);

  const handleSelect = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    const isCorrect = idx === correctIdx;
    if (isCorrect) {
      setScore((s) => s + 1);
      addXp(15);
      markSignLearned(quizSigns[currentQ].name);
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= quizSigns.length) {
      setFinished(true);
      addSignQuizScore(score + (selected === correctIdx ? 1 : 0));
      return;
    }
    setCurrentQ(currentQ + 1);
    setSelected(null);
    setAnswered(false);
  };

  if (quizSigns.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-16">
        <div className="text-4xl mb-4 animate-bounce">🚗</div>
        <div className="text-sm font-bold text-[#afafaf]">{t('loading', lang)}</div>
      </div>
    );
  }

  if (finished) {
    const finalScore = score;
    const xpEarned = finalScore * 15;
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white dark:bg-[#1a1a2e] rounded-3xl border-2 border-[#e5e5e5] dark:border-[#333] shadow-lg overflow-hidden">
          {/* Header */}
          <div className={`p-6 text-center ${finalScore >= 7 ? 'bg-gradient-to-b from-[#d7ffb8] to-[#e8f7ff] dark:from-[#1a3020] dark:to-[#1a2a3e]' : 'bg-gradient-to-b from-[#ffe8e8] to-[#fff3e0] dark:from-[#3a1a1a] dark:to-[#3a2a1a]'}`}>
            <div className="text-5xl mb-3">{finalScore >= 7 ? '🏆' : '📚'}</div>
            <div className={`text-2xl font-black ${finalScore >= 7 ? 'text-[#58cc02]' : 'text-[#ff4b4b]'}`}>
              {t('dict_quiz_results', lang)}
            </div>
          </div>
          {/* Score */}
          <div className="p-6 text-center">
            <div className="text-4xl font-black text-[#3c3c3c] dark:text-[#e0e0e0] mb-2">
              {finalScore}/{quizSigns.length}
            </div>
            <div className="text-sm font-bold text-[#afafaf] mb-4">
              {t('dict_quiz_score', lang).replace('{n}', String(finalScore)).replace('{total}', String(quizSigns.length))}
            </div>
            <div className="inline-flex items-center gap-1 bg-[#fff8e1] dark:bg-[#2a2a20] border border-[#ffd54f] dark:border-[#8a7020] px-4 py-2 rounded-full text-sm font-black text-[#ff9600] mb-6">
              ⭐ +{xpEarned} XP
            </div>

            {/* Score bar */}
            <div className="h-4 bg-[#e5e5e5] dark:bg-[#333] rounded-full overflow-hidden mb-6">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(finalScore / quizSigns.length) * 100}%`,
                  backgroundImage: finalScore >= 7 ? 'linear-gradient(90deg, #58cc02, #1cb0f6)' : 'linear-gradient(90deg, #ff4b4b, #ffc800)',
                }}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setFinished(false);
                  setCurrentQ(0);
                  setSelected(null);
                  setAnswered(false);
                  setScore(0);
                  setQuizSigns(generateQuizRound(signs));
                }}
                className="flex-1 h-12 rounded-2xl border-2 border-[#46a302] bg-[#58cc02] shadow-[0_3px_0_#46a302] text-sm font-black text-white active:translate-y-0.5 active:shadow-none transition-all"
              >
                🔄 {t('dict_quiz_retry', lang)}
              </button>
              <button
                onClick={onBack}
                className="flex-1 h-12 rounded-2xl border-2 border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#e5e5e5] dark:shadow-[0_3px_0_#333] text-sm font-black text-[#3c3c3c] dark:text-[#e0e0e0] active:translate-y-0.5 active:shadow-none transition-all"
              >
                📋 {t('dict_quiz_back_dict', lang)}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentSign = quizSigns[currentQ];

  return (
    <div className="flex-1 flex flex-col px-4 py-4">
      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-extrabold text-[#999] dark:text-[#aaa]">
            {t('dict_quiz_of', lang).replace('{n}', String(currentQ + 1)).replace('{total}', String(quizSigns.length))}
          </span>
          <span className="text-xs font-extrabold text-[#58cc02]">
            ✅ {score}
          </span>
        </div>
        <div className="h-2.5 bg-[#e5e5e5] dark:bg-[#333] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${((currentQ + 1) / quizSigns.length) * 100}%`,
              backgroundImage: 'linear-gradient(90deg, #1cb0f6, #58cc02)',
            }}
          />
        </div>
      </div>

      {/* Sign image */}
      <div className="flex-1 flex flex-col items-center">
        <div className="w-full max-w-md bg-white dark:bg-[#1a1a2e] rounded-3xl border-2 border-[#e5e5e5] dark:border-[#333] shadow-lg p-6 mb-4">
          {/* Category badge */}
          <div className="flex justify-center mb-4">
            <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${CATEGORY_COLORS[currentSign.category]?.badge || CATEGORY_COLORS.INDICAZIONE.badge}`}>
              {CATEGORY_ICONS[currentSign.category]} {t(`dict_${currentSign.category.toLowerCase()}`, lang)}
            </span>
          </div>

          <div className="text-center text-sm font-black text-[#3c3c3c] dark:text-[#e0e0e0] mb-4">
            {t('dict_quiz_question', lang)}
          </div>

          {/* Sign image */}
          <div className="flex justify-center mb-4">
            {currentSign.imageFile ? (
              <img
                src={`/signs/${currentSign.imageFile}`}
                alt="Traffic sign"
                className="w-32 h-32 sm:w-40 sm:h-40 object-contain"
              />
            ) : (
              <div className="w-32 h-32 flex items-center justify-center bg-[#f0f0f0] dark:bg-[#2a2a3e] rounded-2xl">
                <span className="text-5xl">{CATEGORY_ICONS[currentSign.category] || '🪧'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Options */}
        <div className="w-full max-w-md space-y-2.5">
          {options.map((opt, idx) => {
            let btnClass = 'w-full text-left p-3.5 rounded-2xl border-2 transition-all text-sm font-bold ';
            if (!answered) {
              btnClass += 'border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_2px_0_#e5e5e5] dark:shadow-[0_2px_0_#333] active:translate-y-0.5 active:shadow-none hover:bg-[#f7f7f7] dark:hover:bg-[#252540] text-[#3c3c3c] dark:text-[#e0e0e0]';
            } else if (idx === correctIdx) {
              btnClass += 'border-[#58cc02] bg-[#d7ffb8] dark:bg-[#1a3020] text-[#2d6b00] shadow-[0_2px_0_#58cc02]';
            } else if (idx === selected && idx !== correctIdx) {
              btnClass += 'border-[#ff4b4b] bg-[#ffdfe0] dark:bg-[#3a1a1a] text-[#b71c1c] shadow-[0_2px_0_#ff4b4b]';
            } else {
              btnClass += 'border-[#e5e5e5] dark:border-[#333] bg-[#f5f5f5] dark:bg-[#2a2a3e] text-[#afafaf]';
            }
            return (
              <button
                key={`${opt.name}_${opt.category}`}
                onClick={() => handleSelect(idx)}
                className={btnClass}
              >
                <span className="inline-flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-[11px] font-black flex-shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="line-clamp-2">{signName(opt, lang)}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Feedback & Next */}
        {answered && (
          <div className="w-full max-w-md mt-4">
            <div className={`text-center text-sm font-black mb-3 ${selected === correctIdx ? 'text-[#58cc02]' : 'text-[#ff4b4b]'}`}>
              {selected === correctIdx ? t('dict_quiz_correct', lang) : t('dict_quiz_wrong', lang)}
            </div>
            {selected !== correctIdx && (
              <div className="text-center text-xs text-[#777] dark:text-[#aaa] font-bold mb-3">
                {t('dict_quiz_answer_was', lang)} <span className="text-[#3c3c3c] dark:text-[#e0e0e0]">{signName(quizSigns[currentQ], lang)}</span>
              </div>
            )}
            <button
              onClick={handleNext}
              className="w-full h-12 rounded-2xl border-2 border-[#1cb0f6] bg-[#1cb0f6] shadow-[0_3px_0_#1899d6] text-sm font-black text-white active:translate-y-0.5 active:shadow-none transition-all"
            >
              {currentQ + 1 >= quizSigns.length ? t('dict_quiz_results', lang) : t('dict_quiz_next', lang)} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Sign Detail Modal ──────────────────────────────────────────
function SignDetailModal({ sign, lang, onClose, isLearned, onMarkLearned }: {
  sign: Sign; lang: 'it' | 'es'; onClose: () => void; isLearned: boolean; onMarkLearned: () => void;
}) {
  const colors = CATEGORY_COLORS[sign.category] || CATEGORY_COLORS.INDICAZIONE;
  const [showSpanish, setShowSpanish] = useState(false);

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative w-full sm:max-w-md bg-white dark:bg-[#1a1a2e] rounded-t-3xl sm:rounded-3xl border-2 border-[#e5e5e5] dark:border-[#333] shadow-xl max-h-[90vh] overflow-y-auto animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <div className="sticky top-0 bg-white dark:bg-[#1a1a2e] z-10 flex items-center justify-between p-4 border-b border-[#e5e5e5] dark:border-[#333] rounded-t-3xl">
          <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${colors.badge}`}>
            {CATEGORY_ICONS[sign.category]} {t(`dict_${sign.category.toLowerCase()}`, lang)}
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f5f5f5] dark:bg-[#2a2a3e] border border-[#e5e5e5] dark:border-[#444] flex items-center justify-center text-[#afafaf] font-bold text-sm hover:bg-[#e5e5e5] dark:hover:bg-[#333] transition-all"
          >
            ✕
          </button>
        </div>

        {/* Sign image */}
        <div className="flex justify-center p-6 bg-[#fafafa] dark:bg-[#1a1a2e]">
          {sign.imageFile ? (
            <img
              src={`/signs/${sign.imageFile}`}
              alt={sign.name}
              className="w-40 h-40 sm:w-52 sm:h-52 object-contain"
            />
          ) : (
            <div className="w-40 h-40 flex items-center justify-center bg-[#f0f0f0] dark:bg-[#2a2a3e] rounded-2xl">
              <span className="text-6xl">{CATEGORY_ICONS[sign.category] || '🪧'}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Name */}
          <h3 className="text-lg font-black text-[#3c3c3c] dark:text-[#e0e0e0] mb-3">{signName(sign, lang)}</h3>

          {/* Description */}
          <div className="mb-4">
            <div className="text-[11px] font-extrabold text-[#999] dark:text-[#aaa] uppercase tracking-wider mb-1.5">
              {t('dict_description', lang)}
            </div>
            <div className="text-sm text-[#555] dark:text-[#bbb] leading-relaxed font-medium">
              {signDesc(sign, lang)}
            </div>
          </div>

          {/* Toggle to see original language */}
          {lang === 'es' && sign.description_es && sign.description !== sign.description_es && (
            <div className="mb-4">
              <button
                onClick={() => setShowSpanish(!showSpanish)}
                className="flex items-center gap-2 text-xs font-extrabold text-[#1cb0f6] mb-3 hover:underline"
              >
                {showSpanish ? '🇪🇸' : '🇮🇹'} {showSpanish ? t('dict_show_spanish', lang) : t('dict_show_italian', lang)}
              </button>
              {showSpanish && (
                <div className="p-3 rounded-xl bg-[#f0f7ff] dark:bg-[#1a2a3e] border border-[#bce6f9] dark:border-[#1a3a4e]">
                  <div className="text-[11px] font-extrabold text-[#1cb0f6] uppercase tracking-wider mb-1.5">
                    🇮🇹 {t('dict_description_it', lang)}
                  </div>
                  <div className="text-sm text-[#555] dark:text-[#bbb] leading-relaxed font-medium">
                    {sign.description}
                  </div>
                </div>
              )}
            </div>
          )}
          {lang === 'it' && sign.description_es && (
            <div className="mb-4">
              <button
                onClick={() => setShowSpanish(!showSpanish)}
                className="flex items-center gap-2 text-xs font-extrabold text-[#1cb0f6] mb-3 hover:underline"
              >
                {showSpanish ? '🇮🇹' : '🇪🇸'} {showSpanish ? t('dict_show_italian', lang) : t('dict_show_spanish', lang)}
              </button>
              {showSpanish && (
                <div className="p-3 rounded-xl bg-[#f0f7ff] dark:bg-[#1a2a3e] border border-[#bce6f9] dark:border-[#1a3a4e]">
                  <div className="text-[11px] font-extrabold text-[#1cb0f6] uppercase tracking-wider mb-1.5">
                    🇪🇸 {t('dict_description_es', lang)}
                  </div>
                  <div className="text-sm text-[#555] dark:text-[#bbb] leading-relaxed font-medium">
                    {sign.description_es}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Shape & Colors */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-[#f9f9f9] dark:bg-[#2a2a3e] rounded-xl p-2.5 border border-[#e5e5e5] dark:border-[#444]">
              <div className="text-[10px] font-extrabold text-[#999] dark:text-[#aaa] uppercase tracking-wider mb-0.5">
                {t('dict_shape', lang)}
              </div>
              <div className="text-xs text-[#555] dark:text-[#bbb] font-bold">{signShape(sign, lang)}</div>
            </div>
            <div className="bg-[#f9f9f9] dark:bg-[#2a2a3e] rounded-xl p-2.5 border border-[#e5e5e5] dark:border-[#444]">
              <div className="text-[10px] font-extrabold text-[#999] dark:text-[#aaa] uppercase tracking-wider mb-0.5">
                {t('dict_colors', lang)}
              </div>
              <div className="text-xs text-[#555] dark:text-[#bbb] font-bold">{signColors(sign, lang)}</div>
            </div>
          </div>

          {/* Page reference */}
          <div className="text-[10px] text-[#bbb] font-bold mb-4">
            {t('dict_page', lang)} {sign.page}
          </div>

          {/* Mark as learned */}
          <button
            onClick={onMarkLearned}
            className={`w-full py-3 rounded-2xl border-2 text-sm font-black transition-all ${
              isLearned
                ? 'border-[#58cc02] bg-[#d7ffb8] dark:bg-[#1a3020] text-[#2d6b00]'
                : 'border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] text-[#3c3c3c] dark:text-[#e0e0e0] shadow-[0_2px_0_#e5e5e5] dark:shadow-[0_2px_0_#333] active:translate-y-0.5 active:shadow-none'
            }`}
          >
            {isLearned ? `✅ ${t('dict_sign_learned', lang)}` : `📖 ${t('dict_mark_learned', lang)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main DictionaryScreen ──────────────────────────────────────
export default function DictionaryScreen() {
  const { lang, setLang, setScreen, learnedSigns, markSignLearned } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [knownSigns, setKnownSigns] = useState<Set<string>>(new Set());
  const [trafficData, setTrafficData] = useState<TrafficSignsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailSign, setDetailSign] = useState<Sign | null>(null);
  const [showSpanishDesc, setShowSpanishDesc] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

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

  // Merge store learned signs with session known signs
  const allLearnedSigns = useMemo(() => {
    const merged = new Set(learnedSigns);
    knownSigns.forEach((s) => merged.add(s));
    return merged;
  }, [learnedSigns, knownSigns]);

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
          s.categoryName.toLowerCase().includes(query) ||
          (s.name_es && s.name_es.toLowerCase().includes(query)) ||
          (s.description_es && s.description_es.toLowerCase().includes(query)) ||
          (s.categoryName_es && s.categoryName_es.toLowerCase().includes(query))
      );
    }
    return result;
  }, [signs, selectedCategory, searchQuery]);

  // Get categories that have signs
  const activeCategories = useMemo(() => {
    return categories.filter((c) => c.signCount > 0);
  }, [categories]);

  // Learning progress
  const learningProgress = useMemo(() => {
    const total = signs.length;
    const learned = signs.filter((s) => allLearnedSigns.has(s.name)).length;
    return { total, learned, pct: total > 0 ? Math.round((learned / total) * 100) : 0 };
  }, [signs, allLearnedSigns]);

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
        markSignLearned(currentFlashcard.name);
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

  // Scroll to top on category change
  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    if (gridRef.current) {
      gridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18]">
      {/* Italian Flag Bar - prominent */}
      <div className="h-3 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0 relative">
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c9a84c] via-[#f0d678] to-[#c9a84c]" />
      </div>

      {/* Top bar - gradient blue */}
      <nav className="bg-gradient-to-r from-[#1cb0f6] via-[#1899d6] to-[#1cb0f6] dark:from-[#0a1628] dark:via-[#1a1a2e] dark:to-[#0a1628] px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <button
          className="flex items-center gap-1 text-white font-extrabold text-sm"
          onClick={() => setScreen('home')}
        >
          ← <span>{t('quiz_back', lang)}</span>
        </button>
        <div className="text-lg font-black text-white">{t('dict_title', lang)}</div>
        <div className="flex gap-1 bg-white/20 p-1 rounded-full border border-white/30">
          <button
            className={`px-2 py-1 rounded-full text-xs font-extrabold transition-all ${lang === 'it' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-white/70'}`}
            onClick={() => setLang('it')}
          >
            🇮🇹
          </button>
          <button
            className={`px-2 py-1 rounded-full text-xs font-extrabold transition-all ${lang === 'es' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-white/70'}`}
            onClick={() => setLang('es')}
          >
            🇪🇸
          </button>
        </div>
      </nav>

      {/* Learning Progress Bar */}
      {!loading && (
        <div className="bg-gradient-to-r from-[#f8fbff] to-[#f0f4f8] dark:from-[#0f0f1a] dark:to-[#1a1a2e] px-4 py-2.5 border-b border-[#e0e8f0] dark:border-[#333]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-extrabold text-[#999] dark:text-[#aaa]">
              📊 {t('dict_learned_progress', lang)}
            </span>
            <span className="text-[11px] font-extrabold text-[#58cc02]">
              {t('dict_learned_pct', lang).replace('{pct}', String(learningProgress.pct))}
            </span>
          </div>
          <div className="h-2 bg-[#e5e5e5] dark:bg-[#333] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${learningProgress.pct}%`,
                backgroundImage: 'linear-gradient(90deg, #58cc02, #1cb0f6)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1 text-[9px] text-[#bbb] font-bold">
            <span>{learningProgress.learned} {t('dict_sign_learned', lang)}</span>
            <span>{learningProgress.total} {t('dict_total_signs', lang).replace('{n}', '')}</span>
          </div>
        </div>
      )}

      {/* View mode toggle - 3 modes */}
      <div className="bg-gradient-to-r from-[#f8fbff] to-[#f0f4f8] dark:from-[#0f0f1a] dark:to-[#1a1a2e] px-4 py-2.5 border-b border-[#e0e8f0] dark:border-[#333] flex items-center gap-2">
        <button
          onClick={() => setViewMode('grid')}
          className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition-all ${
            viewMode === 'grid'
              ? 'bg-[#1cb0f6] text-white shadow-sm'
              : 'bg-[#f5f5f5] dark:bg-[#2a2a3e] text-[#afafaf] border border-[#e0e0e0] dark:border-[#444]'
          }`}
        >
          📋 {t('dict_grid_view', lang)}
        </button>
        <button
          onClick={() => {
            setViewMode('flashcard');
            setFlashcardIndex(0);
            setFlashcardFlipped(false);
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition-all ${
            viewMode === 'flashcard'
              ? 'bg-[#58cc02] text-white shadow-sm'
              : 'bg-[#f5f5f5] dark:bg-[#2a2a3e] text-[#afafaf] border border-[#e0e0e0] dark:border-[#444]'
          }`}
        >
          🃏 {t('dict_card_view', lang)}
        </button>
        <button
          onClick={() => setViewMode('quiz')}
          className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition-all ${
            viewMode === 'quiz'
              ? 'bg-[#ff9600] text-white shadow-sm'
              : 'bg-[#f5f5f5] dark:bg-[#2a2a3e] text-[#afafaf] border border-[#e0e0e0] dark:border-[#444]'
          }`}
        >
          🎯 {t('dict_quiz_view', lang)}
        </button>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16">
          <div className="text-4xl mb-4 animate-bounce">🚗</div>
          <div className="text-sm font-bold text-[#afafaf]">{t('loading', lang)}</div>
        </div>
      ) : viewMode === 'quiz' ? (
        <SignQuizMode
          signs={selectedCategory === 'ALL' ? signs : signs.filter((s) => s.category === selectedCategory)}
          lang={lang}
          onBack={() => setViewMode('grid')}
        />
      ) : viewMode === 'grid' ? (
        <>
          {/* Sticky search bar - glass morphism */}
          <div className="sticky top-[108px] z-40 glass dark:bg-[rgba(26,26,46,0.85)] px-4 py-3 border-b border-[#e0e8f0] dark:border-[#333] shadow-sm">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#afafaf]">🔍</span>
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('dict_search', lang)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#1cb0f6]/20 dark:border-[#1cb0f6]/30 bg-white/50 dark:bg-[rgba(26,26,46,0.5)] text-sm font-bold text-[#3c3c3c] dark:text-[#e0e0e0] placeholder:text-[#c0c0c0] focus:outline-none focus:border-[#1cb0f6] focus:bg-white dark:focus:bg-[#1a1a2e] transition-all shadow-inner"
              />
            </div>
          </div>

          {/* Category filter with sign count badges */}
          <div className="bg-gradient-to-r from-[#f8fbff] to-[#f0f4f8] dark:from-[#0f0f1a] dark:to-[#1a1a2e] px-4 py-3 border-b border-[#e0e8f0] dark:border-[#333]">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => handleCategoryChange('ALL')}
                className={`flex-shrink-0 px-3 py-2 rounded-full text-xs font-extrabold transition-all whitespace-nowrap ${
                  selectedCategory === 'ALL'
                    ? 'bg-[#3c3c3c] dark:bg-[#e0e0e0] text-white dark:text-[#1a1a2e] shadow-sm'
                    : 'bg-[#f5f5f5] dark:bg-[#2a2a3e] text-[#777] dark:text-[#aaa] border border-[#e0e0e0] dark:border-[#444]'
                }`}
              >
                {t('dict_all', lang)}
                <span className="ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[9px] font-black bg-white/20 dark:bg-white/10 px-1">
                  {signs.length}
                </span>
              </button>
              {activeCategories.map((cat) => {
                const colors = CATEGORY_COLORS[cat.code] || CATEGORY_COLORS.INDICAZIONE;
                const isActive = selectedCategory === cat.code;
                return (
                  <button
                    key={cat.code}
                    onClick={() => handleCategoryChange(cat.code)}
                    className={`flex-shrink-0 px-3 py-2 rounded-full text-xs font-extrabold transition-all whitespace-nowrap ${
                      isActive
                        ? `${colors.badge} border shadow-sm`
                        : 'bg-[#f5f5f5] dark:bg-[#2a2a3e] text-[#777] dark:text-[#aaa] border border-[#e0e0e0] dark:border-[#444]'
                    }`}
                  >
                    {CATEGORY_ICONS[cat.code]} {getCategoryTranslation(cat.code)}
                    <span className={`ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[9px] font-black px-1 ${
                      isActive ? 'bg-white/30' : 'bg-[#e5e5e5] dark:bg-[#333]'
                    }`}>
                      {cat.signCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results count */}
          <div className="px-4 py-2 bg-[#f5f5f5] dark:bg-[#0f0f1a]" ref={gridRef}>
            <span className="text-xs font-bold text-[#999] dark:text-[#aaa]">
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
                  const isLearned = allLearnedSigns.has(sign.name);

                  return (
                    <div
                      key={`${sign.name}_${sign.category}`}
                      className={`rounded-2xl overflow-hidden border-2 transition-all cursor-pointer relative ${
                        isLearned
                          ? `border-[#58cc02] bg-[#f0fff0] dark:bg-[#1a3020] shadow-[0_2px_0_#58cc02]`
                          : `border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_2px_0_#e5e5e5] dark:shadow-[0_2px_0_#333] hover:shadow-md hover:-translate-y-0.5`
                      }`}
                      onClick={() => setDetailSign(sign)}
                    >
                      {/* Learned indicator */}
                      {isLearned && (
                        <div className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-[#58cc02] flex items-center justify-center">
                          <span className="text-white text-[10px] font-black">✓</span>
                        </div>
                      )}

                      {/* Image */}
                      <div className="p-3 flex items-center justify-center bg-[#fafafa] dark:bg-[#1a1a2e]">
                        {sign.imageFile ? (
                          <img
                            src={`/signs/${sign.imageFile}`}
                            alt={sign.name}
                            className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center bg-[#f0f0f0] dark:bg-[#2a2a3e] rounded-xl">
                            <span className="text-3xl">{CATEGORY_ICONS[sign.category] || '🪧'}</span>
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-2.5 pt-0">
                        <div className="text-[11px] sm:text-xs font-black text-[#3c3c3c] dark:text-[#e0e0e0] leading-tight mb-1 line-clamp-2">
                          {signName(sign, lang)}
                        </div>
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${colors.badge}`}>
                          {CATEGORY_ICONS[sign.category]}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Flashcard mode with 3D flip */
        <div className="flex-1 px-4 py-6 flex flex-col items-center">
          {/* Progress */}
          <div className="w-full max-w-md mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-extrabold text-[#999] dark:text-[#aaa]">
                {flashcardIndex + 1} / {filteredSigns.length}
              </span>
              <span className="text-xs font-extrabold text-[#58cc02]">
                {t('dict_progress', lang)
                  .replace('{known}', String(allLearnedSigns.size))
                  .replace('{total}', String(filteredSigns.length))}
              </span>
            </div>
            <div className="h-2.5 bg-[#e5e5e5] dark:bg-[#333] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${filteredSigns.length > 0 ? ((flashcardIndex + 1) / filteredSigns.length) * 100 : 0}%`,
                  backgroundImage: 'linear-gradient(90deg, #58cc02, #1cb0f6)',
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

              {/* 3D Flashcard */}
              <div
                className="w-full max-w-md cursor-pointer mb-4"
                style={{ perspective: '1000px' }}
                onClick={() => setFlashcardFlipped(!flashcardFlipped)}
              >
                <div
                  className="relative w-full transition-transform duration-500"
                  style={{
                    aspectRatio: '3/4',
                    transformStyle: 'preserve-3d',
                    transform: flashcardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Front */}
                  <div
                    className="absolute inset-0 rounded-3xl border-2 border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-lg flex flex-col items-center justify-center p-6"
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                  >
                    <div className="text-sm font-extrabold text-[#afafaf] uppercase tracking-wider mb-4">
                      {signName(currentFlashcard, lang)}
                    </div>
                    {currentFlashcard.imageFile ? (
                      <img
                        src={`/signs/${currentFlashcard.imageFile}`}
                        alt={currentFlashcard.name}
                        className="w-40 h-40 sm:w-48 sm:h-48 object-contain mb-4"
                      />
                    ) : (
                      <div className="w-40 h-40 flex items-center justify-center bg-[#f0f0f0] dark:bg-[#2a2a3e] rounded-2xl mb-4">
                        <span className="text-6xl">{CATEGORY_ICONS[currentFlashcard.category] || '🪧'}</span>
                      </div>
                    )}
                    <div className="text-xs text-[#c0c0c0] font-bold">
                      {t('dict_flip', lang)} 👆
                    </div>
                  </div>

                  {/* Back */}
                  <div
                    className="absolute inset-0 rounded-3xl border-2 border-[#1cb0f6] dark:border-[#1899d6] bg-gradient-to-b from-[#e8f7ff] to-white dark:from-[#1a2a3e] dark:to-[#1a1a2e] shadow-lg flex flex-col p-6 overflow-y-auto"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <div className="text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0] mb-3 text-center">
                      {signName(currentFlashcard, lang)}
                    </div>
                    <div className="flex-1 overflow-y-auto">
                      <div className="text-sm text-[#555] dark:text-[#bbb] leading-relaxed font-medium">
                        {signDesc(currentFlashcard, lang)}
                      </div>

                      {/* Toggle to see other language */}
                      {(lang === 'es' ? currentFlashcard.description !== currentFlashcard.description_es : !!currentFlashcard.description_es) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowSpanishDesc(!showSpanishDesc);
                          }}
                          className="flex items-center gap-1 text-[11px] font-extrabold text-[#1cb0f6] mt-3 hover:underline"
                        >
                          {showSpanishDesc ? (lang === 'es' ? '🇪🇸' : '🇮🇹') : (lang === 'es' ? '🇮🇹' : '🇪🇸')} {showSpanishDesc ? (lang === 'es' ? 'Español' : 'Italiano') : (lang === 'es' ? 'Italiano' : 'Español')}
                        </button>
                      )}
                      {showSpanishDesc && (
                        <div className="mt-2 p-2.5 rounded-xl bg-[#f0f7ff] dark:bg-[#1a2a3e] border border-[#bce6f9] dark:border-[#1a3a4e]">
                          <div className="text-[11px] text-[#555] dark:text-[#bbb] leading-relaxed font-medium">
                            {lang === 'es' ? currentFlashcard.description : (currentFlashcard.description_es || currentFlashcard.description)}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-[#e5e5e5] dark:border-[#333]">
                      <div className="text-[10px] text-[#bbb] font-bold">
                        {t('dict_shape', lang)}: {signShape(currentFlashcard, lang)}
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
                  className="w-14 h-14 rounded-2xl border-2 border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#e5e5e5] dark:shadow-[0_3px_0_#333] flex items-center justify-center text-xl font-black text-[#afafaf] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-30 disabled:cursor-not-allowed"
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
                  className="w-14 h-14 rounded-2xl border-2 border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#e5e5e5] dark:shadow-[0_3px_0_#333] flex items-center justify-center text-xl font-black text-[#afafaf] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-30 disabled:cursor-not-allowed"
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

      {/* Sign detail modal */}
      {detailSign && (
        <SignDetailModal
          sign={detailSign}
          lang={lang}
          onClose={() => setDetailSign(null)}
          isLearned={allLearnedSigns.has(detailSign.name)}
          onMarkLearned={() => {
            markSignLearned(detailSign.name);
            setKnownSigns((prev) => new Set([...prev, detailSign.name]));
          }}
        />
      )}

      {/* Add slide-up animation */}
      <style jsx global>{`
        @keyframes slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
