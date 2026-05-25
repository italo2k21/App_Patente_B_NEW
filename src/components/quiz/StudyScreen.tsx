'use client';

import { useAppStore } from '@/lib/store';
import { CATS } from '@/lib/data/categories';
import { QUESTIONS } from '@/lib/data/questions';
import { T } from '@/lib/data/translations';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

export default function StudyScreen() {
  const { lang, setLang, setScreen, startQuiz, stars } = useAppStore();

  function startCatQuiz(catId: string) {
    const catQuestions = QUESTIONS.filter((q) => q.cat === catId);
    if (catQuestions.length === 0) return;
    startQuiz(catQuestions, 'study', catQuestions.length * 60);
  }

  // Calculate completed categories (those with stars >= 1)
  const completedCats = new Set(Object.entries(stars).filter(([, s]) => s >= 1).map(([id]) => id));

  return (
    <div className="flex flex-col min-h-screen">
      {/* Flag bar */}
      <div className="h-1.5 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0" />

      {/* Top bar */}
      <nav className="bg-white dark:bg-[#1a1a2e] border-b border-[#e8e8e8] dark:border-[#333] px-3 sm:px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <button
          className="flex items-center gap-1 text-[#3c3c3c] dark:text-[#e0e0e0] font-extrabold text-xs sm:text-sm"
          onClick={() => setScreen('home')}
        >
          ← <span>{t('quiz_back', lang)}</span>
        </button>
        <div className="text-sm sm:text-lg font-black">{t('study_title', lang)}</div>
        <div className="flex gap-0.5 bg-[#f1f1f1] dark:bg-[#2a2a3e] p-0.5 rounded-full border border-[#e5e5e5] dark:border-[#333]">
          <button
            className={`px-2 py-1 rounded-full text-[10px] sm:text-xs font-extrabold transition-all ${lang === 'it' ? 'bg-white dark:bg-[#1a1a2e] text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
            onClick={() => setLang('it')}
          >
            🇮🇹
          </button>
          <button
            className={`px-2 py-1 rounded-full text-[10px] sm:text-xs font-extrabold transition-all ${lang === 'es' ? 'bg-white dark:bg-[#1a1a2e] text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
            onClick={() => setLang('es')}
          >
            🇪🇸
          </button>
        </div>
      </nav>

      <div className="flex-1 px-4 sm:px-5 py-4 max-w-[640px] mx-auto w-full">
        <h2 className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0] tracking-wide mb-4 sm:mb-6 text-left">
          {t('study_select', lang)}
        </h2>

        {/* Roadmap nodes - responsive grid on larger screens, winding on mobile */}
        <div className="flex flex-col items-center py-3 relative max-w-[400px] mx-auto">
          {/* Central line */}
          <div className="absolute top-0 bottom-0 left-1/2 w-1.5 sm:w-2 bg-[#e5e5e5] dark:bg-[#333] -translate-x-1/2 z-0 rounded" />

          {CATS.map((cat, idx) => {
            const catStars = stars[cat.id] ?? 0;
            const isCompleted = completedCats.has(cat.id);
            const isActive = !isCompleted && (idx === 0 || completedCats.has(CATS[idx - 1].id));
            const isLocked = !isCompleted && !isActive;

            // Winding layout
            const positions = ['justify-center', 'justify-end pr-4 sm:pr-5', 'justify-center', 'justify-start pl-4 sm:pl-5'];
            const positionClass = positions[idx % 4];

            return (
              <div key={cat.id} className={`relative z-10 my-5 sm:my-7 w-full flex items-center ${positionClass}`}>
                <button
                  onClick={() => !isLocked && startCatQuiz(cat.id)}
                  disabled={isLocked}
                  className={`w-[72px] h-[68px] sm:w-[84px] sm:h-[80px] rounded-full border-3 sm:border-4 flex flex-col items-center justify-center transition-all relative ${
                    isLocked
                      ? 'bg-[#e5e5e5] dark:bg-[#2a2a3e] border-[#ccc] dark:border-[#444] shadow-[0_5px_0_#bbb] dark:shadow-[0_5px_0_#333] cursor-not-allowed'
                      : isCompleted
                      ? 'bg-[#58cc02] border-[#a8e6c0] shadow-[0_5px_0_#46a302] text-white active:translate-y-1.5 active:shadow-none'
                      : 'bg-[#1cb0f6] border-[#bce6f9] shadow-[0_5px_0_#1899d6] text-white active:translate-y-1.5 active:shadow-none'
                  }`}
                >
                  <span className={`text-2xl sm:text-3xl ${isLocked ? 'grayscale opacity-50' : 'drop-shadow-md'}`}>
                    {cat.icon}
                  </span>

                  {/* Label above */}
                  <span className="absolute -top-6 bg-[#3c3c3c] text-white text-[8px] sm:text-[10px] font-black px-2 py-0.5 rounded-lg whitespace-nowrap shadow-md uppercase tracking-wide">
                    {lang === 'it' ? cat.it : cat.es}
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
