'use client';

import { useAppStore } from '@/lib/store';
import { CATS } from '@/lib/data/categories';
import { QUESTIONS } from '@/lib/data/questions';
import { T } from '@/lib/data/translations';
import { useTheme } from 'next-themes';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

// Circular progress ring component
function CircularProgress({ value, max, size = 80, strokeWidth = 6, color = '#58cc02' }: {
  value: number; max: number; size?: number; strokeWidth?: number; color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const offset = circumference - pct * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e5e5e5"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-700"
      />
    </svg>
  );
}

export default function HomeScreen() {
  const { lang, setLang, setScreen, startQuiz, xp, streak, lives, progress, bookmarks, settings, learnedSigns, signQuizScore } = useAppStore();
  const { theme, setTheme } = useTheme();

  const accuracyPct = progress.answered > 0 ? Math.round((progress.correct / progress.answered) * 100) : 0;
  const completedPct = Math.min(100, Math.round((progress.answered / progress.total) * 100));

  // Count questions per category
  const catCounts = CATS.reduce<Record<string, number>>((acc, cat) => {
    acc[cat.id] = QUESTIONS.filter((q) => q.cat === cat.id).length;
    return acc;
  }, {});

  // Has user started?
  const hasProgress = progress.answered > 0 || learnedSigns.length > 0;

  function startSimulation() {
    const shuffled = settings.shuffle ? [...QUESTIONS].sort(() => Math.random() - 0.5) : [...QUESTIONS];
    const questions = shuffled.slice(0, 30);
    startQuiz(questions, 'simulation', 1800);
  }

  function startThematic(catId: string) {
    const catQuestions = QUESTIONS.filter((q) => q.cat === catId);
    if (catQuestions.length === 0) return;
    startQuiz(catQuestions, 'thematic', catQuestions.length * 60);
  }

  function startSaved() {
    const saved = bookmarks.map((idx) => QUESTIONS[idx]).filter(Boolean);
    if (saved.length === 0) return;
    startQuiz(saved, 'saved', saved.length * 60);
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Flag bar */}
      <div className="h-1.5 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0" />

      {/* Top nav */}
      <nav className="bg-white dark:bg-[#1a1a2e] border-b border-[#e8e8e8] dark:border-[#333] px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-2.5 text-[#3c3c3c] dark:text-[#e0e0e0]">
          <span className="text-2xl drop-shadow-sm">🚗</span>
          <div>
            <div className="text-base sm:text-lg font-black tracking-tight text-[#3c3c3c] dark:text-[#e0e0e0]">{t('brand_title', lang)}</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-bold">{t('brand_sub', lang)}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5 bg-[#f1f1f1] dark:bg-[#2a2a3e] p-0.5 rounded-full border border-[#e5e5e5] dark:border-[#333]">
            <button
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-[13px] font-extrabold transition-all ${lang === 'it' ? 'bg-white dark:bg-[#1a1a2e] text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
              onClick={() => setLang('it')}
            >
              🇮🇹 IT
            </button>
            <button
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-[13px] font-extrabold transition-all ${lang === 'es' ? 'bg-white dark:bg-[#1a1a2e] text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
              onClick={() => setLang('es')}
            >
              🇪🇸 ES
            </button>
          </div>
          <button
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#e5e5e5] dark:border-[#444] shadow-[0_2px_0_#e5e5e5] dark:shadow-[0_2px_0_#333] bg-white dark:bg-[#2a2a3e] flex items-center justify-center text-base active:translate-y-[2px] active:shadow-none transition-all"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? t('mode_day', lang) : t('mode_night', lang)}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#e5e5e5] dark:border-[#444] shadow-[0_2px_0_#e5e5e5] dark:shadow-[0_2px_0_#333] bg-white dark:bg-[#2a2a3e] flex items-center justify-center text-base active:translate-y-[2px] active:shadow-none transition-all"
            onClick={() => setScreen('settings')}
          >
            ⚙️
          </button>
        </div>
      </nav>

      {/* Stats header */}
      <div className="flex justify-around items-center bg-white dark:bg-[#1a1a2e] border-b border-[#e8e8e8] dark:border-[#333] py-2.5 px-4 text-sm font-extrabold">
        <div className="flex items-center gap-1.5 cursor-default">
          <span className="text-lg text-[#ff9600] animate-pulse">🔥</span>
          <span className="text-xs sm:text-sm">{streak === 1 ? t('streak_day', lang).replace('{n}', '1') : t('streak_days', lang).replace('{n}', String(streak))}</span>
        </div>
        <div className="flex items-center gap-1.5 cursor-default">
          <span className="text-lg text-[#ffc800]">⭐</span>
          <span className="text-xs sm:text-sm">{t('xp_count', lang).replace('{n}', String(xp))}</span>
        </div>
        <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => setScreen('gameover')}>
          <span className="text-lg text-[#ff4b4b] inline-block animate-pulse">❤️</span>
          <span className="text-xs sm:text-sm">{t('hearts_count', lang).replace('{n}', String(lives)).replace('{max}', '5')}</span>
        </div>
      </div>

      {/* Continue where you left off */}
      {hasProgress && (
        <div className="bg-gradient-to-r from-[#e8f7ff] to-[#d7ffb8] dark:from-[#1a2a3e] dark:to-[#1a3020] px-4 py-3 border-b border-[#bce6f9] dark:border-[#1a3a4e]">
          <div className="flex items-center gap-3 max-w-[720px] mx-auto">
            <div className="text-2xl flex-shrink-0">💪</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{t('home_continue', lang)}</div>
              <div className="text-[10px] font-bold text-[#777] dark:text-[#aaa] mt-0.5">{t('home_continue_desc', lang)}</div>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <div className="text-center">
                <div className="text-base font-black text-[#58cc02]">{learnedSigns.length}</div>
                <div className="text-[8px] font-bold text-[#777] dark:text-[#aaa]">{t('home_signs_learned', lang)}</div>
              </div>
              {signQuizScore > 0 && (
                <div className="text-center">
                  <div className="text-base font-black text-[#ff9600]">{signQuizScore}/10</div>
                  <div className="text-[8px] font-bold text-[#777] dark:text-[#aaa]">{t('home_sign_quiz_score', lang)}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hero section with animated elements */}
      <div className="bg-gradient-to-b from-white to-[#f8fbff] dark:from-[#1a1a2e] dark:to-[#0f0f1a] text-[#3c3c3c] dark:text-[#e0e0e0] py-6 sm:py-8 px-4 sm:px-5 text-center border-b border-[#e8e8e8] dark:border-[#333]">
        {/* Mascot chat bubble */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-[480px] mx-auto mb-4 bg-white dark:bg-[#1a1a2e] p-3 sm:p-4 rounded-2xl border border-[#e5e5e5] dark:border-[#333] shadow-sm">
          <div className="w-16 h-16 sm:w-[90px] sm:h-[90px] flex-shrink-0 relative">
            <div className="absolute inset-0 bg-[#1cb0f6]/10 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
            <div className="relative w-full h-full flex items-center justify-center text-4xl sm:text-6xl animate-bounce">
              🚗
            </div>
          </div>
          <div className="bg-[#f7f7f7] dark:bg-[#2a2a3e] border border-[#e5e5e5] dark:border-[#333] p-2 sm:p-2.5 px-3 sm:px-3.5 rounded-xl text-left text-[12px] sm:text-[13px] font-bold leading-snug text-[#3c3c3c] dark:text-[#e0e0e0] relative flex-grow">
            {progress.answered === 0 ? t('mascot_greeting', lang) : accuracyPct >= 80 ? t('mascot_good_job', lang) : t('mascot_keep_going', lang)}
            <div className="absolute -left-1.5 top-3 w-0 h-0 border-t-[6px] border-t-transparent border-r-[8px] border-r-[#e5e5e5] dark:border-r-[#333] border-b-[6px] border-b-transparent" />
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 bg-[#e5f6fd] dark:bg-[#1a2a3e] text-[#1cb0f6] border border-[#bce6f9] dark:border-[#1a3a4e] px-3 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-extrabold mb-3 tracking-wider uppercase">
          {t('hero_badge', lang)}
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-2 leading-tight tracking-tight whitespace-pre-line">
          {t('hero_title', lang)}
        </h1>

        <p className="text-xs sm:text-sm text-[#afafaf] leading-relaxed max-w-[380px] mx-auto mb-4 font-semibold">
          {t('hero_sub', lang)}
        </p>

        {/* Stats with animated counters */}
        <div className="flex justify-center gap-6 sm:gap-8">
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-black">{QUESTIONS.length}+</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('hero_questions', lang)}</div>
          </div>
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-black">{CATS.length}</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('hero_categories', lang)}</div>
          </div>
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-black">{t('hero_it_es', lang)}</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('hero_languages', lang)}</div>
          </div>
        </div>
      </div>

      {/* Home body */}
      <div className="flex-1 px-4 sm:px-5 py-5 max-w-[720px] mx-auto w-full">
        <h2 className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0] tracking-wide mb-3 mt-4 text-left">
          {t('sec_modes', lang)}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {/* Simulazione Esame */}
          <button
            onClick={startSimulation}
            className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 sm:p-5 border-2 border-[#bce6f9] shadow-[0_4px_0_#bce6f9] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all relative overflow-hidden hover:bg-[#e2f5f7] dark:hover:bg-[#252540]"
          >
            <span className="absolute top-2 right-2 bg-[#1cb0f6] text-white text-[8px] sm:text-[9px] font-black px-2 py-0.5 rounded-xl border border-[#1899d6]">
              {t('badge_official', lang)}
            </span>
            <div className="text-2xl sm:text-3xl mb-2 drop-shadow-sm">🎯</div>
            <div className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{t('mode_sim_title', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#afafaf] mt-1 leading-snug font-bold">{t('mode_sim_desc', lang)}</div>
          </button>

          {/* Modalità Studio */}
          <button
            onClick={() => setScreen('study')}
            className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 sm:p-5 border-2 border-[#e5e5e5] dark:border-[#333] shadow-[0_4px_0_#e5e5e5] dark:shadow-[0_4px_0_#333] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:bg-[#f7f7f7] dark:hover:bg-[#252540]"
          >
            <div className="text-2xl sm:text-3xl mb-2 drop-shadow-sm">📚</div>
            <div className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{t('mode_study_title', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#afafaf] mt-1 leading-snug font-bold">{t('mode_study_desc', lang)}</div>
          </button>

          {/* Dizionario Segnali */}
          <button
            onClick={() => setScreen('dictionary')}
            className="bg-gradient-to-br from-[#fff8e1] to-[#fff3cd] dark:from-[#2a2a20] dark:to-[#2a2515] rounded-2xl p-4 sm:p-5 border-2 border-[#ffd54f] dark:border-[#8a7020] shadow-[0_4px_0_#ffc107] dark:shadow-[0_4px_0_#8a7020] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:from-[#fff3cd] hover:to-[#ffecb3] sm:col-span-1 col-span-2"
          >
            <span className="absolute top-2 right-2 bg-[#ff9600] text-white text-[8px] sm:text-[9px] font-black px-2 py-0.5 rounded-xl border border-[#e68500]">
              226
            </span>
            <div className="text-2xl sm:text-3xl mb-2 drop-shadow-sm">🪧</div>
            <div className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{t('dict_learn', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#bf8f00] dark:text-[#d4a830] mt-1 leading-snug font-bold">{t('dict_learn_desc', lang)}</div>
          </button>

          {/* Quiz Tematico */}
          <button
            onClick={() => {
              const catQs = CATS.map((c) => QUESTIONS.filter((q) => q.cat === c.id));
              const firstWithQs = catQs.findIndex((qs) => qs.length > 0);
              if (firstWithQs >= 0) startThematic(CATS[firstWithQs].id);
            }}
            className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 sm:p-5 border-2 border-[#e5e5e5] dark:border-[#333] shadow-[0_4px_0_#e5e5e5] dark:shadow-[0_4px_0_#333] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:bg-[#f7f7f7] dark:hover:bg-[#252540]"
          >
            <div className="text-2xl sm:text-3xl mb-2 drop-shadow-sm">🗂️</div>
            <div className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{t('mode_thematic_title', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#afafaf] mt-1 leading-snug font-bold">{t('mode_thematic_desc', lang)}</div>
          </button>

          {/* Domande Salvate */}
          <button
            onClick={startSaved}
            className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 sm:p-5 border-2 border-[#e5e5e5] dark:border-[#333] shadow-[0_4px_0_#e5e5e5] dark:shadow-[0_4px_0_#333] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:bg-[#f7f7f7] dark:hover:bg-[#252540]"
          >
            <div className="flex items-center gap-1 mb-2">
              <span className="text-2xl sm:text-3xl drop-shadow-sm">🔖</span>
              {bookmarks.length > 0 && (
                <span className="bg-[#ff9600] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{bookmarks.length}</span>
              )}
            </div>
            <div className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{t('mode_saved_title', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#afafaf] mt-1 leading-snug font-bold">{t('mode_saved_desc', lang)}</div>
          </button>

          {/* Flashcard Mode */}
          <button
            onClick={() => setScreen('dictionary')}
            className="bg-gradient-to-br from-[#e8f5e9] to-[#c8e6c9] dark:from-[#1a2a1e] dark:to-[#1a3020] rounded-2xl p-4 sm:p-5 border-2 border-[#66bb6a] dark:border-[#2d6b30] shadow-[0_4px_0_#43a047] dark:shadow-[0_4px_0_#2d6b30] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:from-[#c8e6c9] hover:to-[#a5d6a7]"
          >
            <div className="text-2xl sm:text-3xl mb-2 drop-shadow-sm">🃏</div>
            <div className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{t('dict_flashcard', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#2e7d32] dark:text-[#66bb6a] mt-1 leading-snug font-bold">{t('dict_flashcard_desc', lang)}</div>
          </button>
        </div>

        {/* Category pills with question counts */}
        <h2 className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0] tracking-wide mb-3 mt-6 text-left">
          {t('sec_categories', lang)}
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-2.5 scrollbar-none">
          {CATS.map((cat) => {
            const count = catCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                onClick={() => startThematic(cat.id)}
                className="flex-shrink-0 border border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] px-3 sm:px-4 py-2 rounded-full text-[11px] sm:text-[13px] font-extrabold cursor-pointer transition-all text-[#3c3c3c] dark:text-[#e0e0e0] whitespace-nowrap shadow-[0_2px_0_#e5e5e5] dark:shadow-[0_2px_0_#333] active:translate-y-0.5 active:shadow-none hover:bg-[#f7f7f7] dark:hover:bg-[#252540] flex items-center gap-1.5"
              >
                {cat.icon} {lang === 'it' ? cat.it : cat.es}
                <span className="bg-[#f0f0f0] dark:bg-[#333] text-[#777] dark:text-[#aaa] text-[9px] font-black px-1.5 py-0.5 rounded-full">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Progress with circular rings */}
        <h2 className="text-sm sm:text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0] tracking-wide mb-3 mt-6 text-left">
          {t('sec_progress', lang)}
        </h2>

        <div className="grid grid-cols-2 gap-3 mb-3">
          {/* Completion ring */}
          <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 border border-[#e5e5e5] dark:border-[#333] shadow-sm flex flex-col items-center">
            <div className="relative">
              <CircularProgress value={progress.answered} max={progress.total} size={72} strokeWidth={6} color="#58cc02" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{completedPct}%</span>
              </div>
            </div>
            <div className="text-[11px] text-[#4b4b4b] dark:text-[#ccc] mt-2 font-extrabold text-center">{t('prog_completed', lang)}</div>
            <div className="text-[10px] text-[#afafaf] font-bold">{progress.answered}/{progress.total}</div>
          </div>

          {/* Accuracy ring */}
          <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 border border-[#e5e5e5] dark:border-[#333] shadow-sm flex flex-col items-center">
            <div className="relative">
              <CircularProgress value={accuracyPct} max={100} size={72} strokeWidth={6} color="#1cb0f6" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-black text-[#3c3c3c] dark:text-[#e0e0e0]">{accuracyPct}%</span>
              </div>
            </div>
            <div className="text-[11px] text-[#4b4b4b] dark:text-[#ccc] mt-2 font-extrabold text-center">{t('prog_accuracy', lang)}</div>
            <div className="text-[10px] text-[#afafaf] font-bold">{t('prog_accuracy_label', lang)}</div>
          </div>
        </div>

        {/* Detailed progress bars */}
        <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 border border-[#e5e5e5] dark:border-[#333] mb-3 shadow-sm">
          <div className="text-[12px] sm:text-[13px] text-[#4b4b4b] dark:text-[#ccc] mb-2 font-extrabold text-left">{t('prog_completed', lang)}</div>
          <div className="h-3.5 sm:h-4 bg-[#e5e5e5] dark:bg-[#333] rounded-xl overflow-hidden relative">
            <div
              className="h-full rounded-xl transition-all duration-700"
              style={{
                width: `${completedPct}%`,
                background: 'linear-gradient(180deg, #58cc02 0%, #46a302 100%)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] sm:text-xs text-[#afafaf] font-extrabold">
            <span>{progress.answered}</span>
            <span>{progress.total}+</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 border border-[#e5e5e5] dark:border-[#333] mb-3 shadow-sm">
          <div className="text-[12px] sm:text-[13px] text-[#4b4b4b] dark:text-[#ccc] mb-2 font-extrabold text-left">{t('prog_accuracy', lang)}</div>
          <div className="h-3.5 sm:h-4 bg-[#e5e5e5] dark:bg-[#333] rounded-xl overflow-hidden relative">
            <div
              className="h-full rounded-xl transition-all duration-700"
              style={{
                width: `${accuracyPct}%`,
                background: 'linear-gradient(90deg, #1cb0f6, #58cc02)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] sm:text-xs text-[#afafaf] font-extrabold">
            <span>{accuracyPct}%</span>
            <span>{t('prog_accuracy_label', lang)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-6 text-[10px] sm:text-xs text-[#afafaf] opacity-80 font-bold leading-relaxed whitespace-pre-line">
          {t('law_footer', lang)}
        </div>
      </div>
    </div>
  );
}
