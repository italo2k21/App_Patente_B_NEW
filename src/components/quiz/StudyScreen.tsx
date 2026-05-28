'use client';

import { useAppStore } from '@/lib/store';
import { CATS } from '@/lib/data/categories';
import { loadQuestions, hasSpanishTranslation } from '@/lib/data/questions';
import type { Question } from '@/lib/data/questions';
import { T } from '@/lib/data/translations';
import { useEffect, useState } from 'react';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

export default function StudyScreen() {
  const { lang, setLang, setScreen, startQuiz, stars, settings } = useAppStore();
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  useEffect(() => {
    loadQuestions().then(setAllQuestions);
  }, []);

  // Filter questions based on language - in Spanish mode, only use translated questions
  const availableQuestions = lang === 'es'
    ? allQuestions.filter(q => hasSpanishTranslation(q))
    : allQuestions;

  function startCatQuiz(catId: string) {
    const catQuestions = availableQuestions.filter((q) => q.cat === catId);
    if (catQuestions.length === 0) return;
    // Pick up to 30 questions for study mode
    const shuffled = settings.shuffle ? [...catQuestions].sort(() => Math.random() - 0.5) : [...catQuestions];
    const questions = shuffled.slice(0, Math.min(30, shuffled.length));
    startQuiz(questions, 'study', questions.length * 60);
  }

  // Calculate completed categories (those with stars >= 1)
  const completedCats = new Set(Object.entries(stars).filter(([, s]) => s >= 1).map(([id]) => id));

  // Count questions per category (based on available questions)
  const catCounts = CATS.reduce<Record<string, number>>((acc, cat) => {
    acc[cat.id] = availableQuestions.filter((q) => q.cat === cat.id).length;
    return acc;
  }, {});

  return (
    <div className="flex flex-col min-h-screen">
      {/* Italian Flag Bar */}
      <div className="h-3 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0 relative">
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c9a84c] via-[#f0d678] to-[#c9a84c]" />
      </div>

      {/* Top bar */}
      <nav className="bg-gradient-to-r from-[#1cb0f6] via-[#1899d6] to-[#1cb0f6] dark:from-[#0a1628] dark:via-[#1a1a2e] dark:to-[#0a1628] px-3 sm:px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <button
          className="flex items-center gap-1 text-white font-extrabold text-xs sm:text-sm"
          onClick={() => setScreen('home')}
        >
          ← <span>{t('quiz_back', lang)}</span>
        </button>
        <div className="text-sm sm:text-lg font-black text-white">{t('study_title', lang)}</div>
        <div className="flex gap-0.5 bg-white/20 p-0.5 rounded-full border border-white/30">
          <button
            className={`px-2 py-1 rounded-full text-[10px] sm:text-xs font-extrabold transition-all ${lang === 'it' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-white/70'}`}
            onClick={() => setLang('it')}
          >
            🇮🇹
          </button>
          <button
            className={`px-2 py-1 rounded-full text-[10px] sm:text-xs font-extrabold transition-all ${lang === 'es' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-white/70'}`}
            onClick={() => setLang('es')}
          >
            🇪🇸
          </button>
        </div>
      </nav>

      <div className="flex-1 bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18] px-4 sm:px-5 py-4 max-w-[640px] mx-auto w-full">
        <h2 className="text-lg sm:text-xl font-black text-[#1a1a2e] dark:text-[#e0e0e0] tracking-wide mb-4 sm:mb-6 text-left flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-[#009246] via-white to-[#CE2B37] rounded-full" />
          {t('study_select', lang)}
        </h2>

        {/* Roadmap nodes */}
        <div className="flex flex-col items-center py-3 relative max-w-[400px] mx-auto">
          {/* Central line */}
          <div className="absolute top-0 bottom-0 left-1/2 w-1.5 sm:w-2 bg-gradient-to-b from-[#1cb0f6]/30 via-[#58cc02]/30 to-[#e5e5e5] dark:from-[#1cb0f6]/20 dark:via-[#58cc02]/20 dark:to-[#333] -translate-x-1/2 z-0 rounded" />

          {CATS.map((cat, idx) => {
            const catStars = stars[cat.id] ?? 0;
            const isCompleted = completedCats.has(cat.id);
            const isActive = !isCompleted && (idx === 0 || completedCats.has(CATS[idx - 1].id));
            const isLocked = !isCompleted && !isActive;
            const qCount = catCounts[cat.id] || 0;

            // Winding layout
            const positions = ['justify-center', 'justify-end pr-4 sm:pr-5', 'justify-center', 'justify-start pl-4 sm:pl-5'];
            const positionClass = positions[idx % 4];

            return (
              <div key={cat.id} className={`relative z-10 my-5 sm:my-7 w-full flex items-center ${positionClass}`}>
                <button
                  onClick={() => !isLocked && startCatQuiz(cat.id)}
                  disabled={isLocked}
                  className={`w-[72px] h-[68px] sm:w-[84px] sm:h-[80px] rounded-full border-[3px] sm:border-4 flex flex-col items-center justify-center transition-all relative ${
                    isLocked
                      ? 'bg-[#e5e5e5] dark:bg-[#2a2a3e] border-[#ccc] dark:border-[#444] shadow-[0_5px_0_#bbb] dark:shadow-[0_5px_0_#333] cursor-not-allowed'
                      : isCompleted
                      ? 'bg-[#58cc02] border-[#a8e6c0] shadow-[0_5px_0_#46a302] text-white active:translate-y-1.5 active:shadow-none'
                      : isActive
                      ? 'bg-[#1cb0f6] border-[#bce6f9] shadow-[0_5px_0_#1899d6] text-white active:translate-y-1.5 active:shadow-none animate-pulse-glow'
                      : 'bg-[#1cb0f6] border-[#bce6f9] shadow-[0_5px_0_#1899d6] text-white active:translate-y-1.5 active:shadow-none'
                  }`}
                >
                  <span className={`text-2xl sm:text-3xl ${isLocked ? 'grayscale opacity-50' : 'drop-shadow-md'}`}>
                    {cat.icon}
                  </span>

                  {/* Label above */}
                  <span className="absolute -top-6 bg-[#1a1a2e] dark:bg-[#2a2a3e] text-white text-[8px] sm:text-[10px] font-black px-2 py-0.5 rounded-lg whitespace-nowrap shadow-md uppercase tracking-wide">
                    {lang === 'it' ? cat.it : cat.es}
                  </span>

                  {/* Question count badge */}
                  <span className="absolute -top-2 -right-2 bg-[#ff9600] text-white text-[7px] sm:text-[8px] font-black px-1 py-0.5 rounded-full shadow-sm">
                    {qCount}
                  </span>

                  {/* Stars below */}
                  <div className="absolute -bottom-4 flex gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <span key={s} className={`text-[10px] sm:text-xs ${s <= catStars ? 'text-[#ffc800]' : 'text-[#ccc]'}`}>
                        ★
                      </span>
                    ))}
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
