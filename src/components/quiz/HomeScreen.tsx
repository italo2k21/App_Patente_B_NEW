'use client';

import { useRef, useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { useAppStore } from '@/lib/store';
import { CATS } from '@/lib/data/categories';
import { loadQuestions, hasSpanishTranslation } from '@/lib/data/questions';
import type { Question } from '@/lib/data/questions';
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

// Category slider with arrow buttons and scroll indicators
function CategorySlider({ catCounts, lang, startThematic }: {
  catCounts: Record<string, number>;
  lang: 'it' | 'es';
  startThematic: (catId: string) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const hasLeft = el.scrollLeft > 4;
    const hasRight = el.scrollWidth - el.clientWidth - el.scrollLeft > 4;
    setCanScrollLeft(hasLeft);
    setCanScrollRight(hasRight);
  }, []);

  useEffect(() => {
    checkScroll();
    const timers = [100, 300, 600, 1000, 2000].map(ms => setTimeout(checkScroll, ms));
    const el = scrollRef.current;
    if (el) el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    const observer = new ResizeObserver(checkScroll);
    if (el) observer.observe(el);
    return () => {
      timers.forEach(clearTimeout);
      if (el) el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
      observer.disconnect();
    };
  }, [checkScroll, lang]);

  const scroll = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.7;
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      scroll(diff > 0 ? 'right' : 'left');
    }
    setTouchStart(null);
  };

  return (
    <div className="category-slider-fade" data-tour="category-slider">
      <div className="relative">
        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-1 w-8 z-10 pointer-events-none rounded-l-xl" style={{ backgroundImage: 'linear-gradient(to right, var(--fade-from), transparent)' }} />
        )}
        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-1 w-8 z-10 pointer-events-none rounded-r-xl" style={{ backgroundImage: 'linear-gradient(to left, var(--fade-from), transparent)' }} />
        )}
        <div
          ref={scrollRef}
          className="category-scroll"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            overflowY: 'hidden',
            paddingBottom: '4px',
            paddingLeft: '4px',
            paddingRight: '4px',
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(28,176,246,0.3) transparent',
            WebkitOverflowScrolling: 'touch',
            msOverflowStyle: 'none',
            flexWrap: 'nowrap',
            willChange: 'scroll-position',
          }}
        >
          {CATS.map((cat) => {
            const count = catCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                onClick={() => startThematic(cat.id)}
                type="button"
                style={{
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
                className="bg-gradient-to-r from-[#f8f9fa] to-white dark:from-[#1a1a2e] dark:to-[#252540] border-2 border-[#1cb0f6]/20 dark:border-[#1cb0f6]/30 px-3 sm:px-4 py-2.5 rounded-2xl text-[11px] sm:text-[13px] font-extrabold cursor-pointer transition-all text-[#1a1a2e] dark:text-[#e0e0e0] shadow-[0_2px_0_#e0e8f0] dark:shadow-[0_2px_0_#333] active:translate-y-0.5 active:shadow-none hover:bg-[#e8f4ff] dark:hover:bg-[#252540] hover:border-[#1cb0f6]/50 hover:scale-105"
              >
                <span>{cat.icon}</span>
                <span>{lang === 'it' ? cat.it : cat.es}</span>
                <span className="bg-[#1cb0f6]/10 dark:bg-[#1cb0f6]/20 text-[#1cb0f6] text-[9px] font-black px-1.5 py-0.5 rounded-full">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 mt-1.5">
        <button
          onClick={() => scroll('left')}
          type="button"
          className={`w-7 h-7 rounded-full bg-white dark:bg-[#1a1a2e] border border-[#1cb0f6]/40 shadow-sm flex items-center justify-center text-[#1cb0f6] text-sm transition-all duration-200 hover:bg-[#e8f4ff] dark:hover:bg-[#252540] active:scale-90 ${canScrollLeft ? 'opacity-80 hover:opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
          aria-label="Scroll left"
        >
          ‹
        </button>
        <span className="text-[10px] text-[#1cb0f6]/60 font-bold">
          {canScrollRight ? (lang === 'it' ? 'Scorri per altre →' : 'Desliza para más →') : (lang === 'it' ? '✓ Tutte visibili' : '✓ Todas visibles')}
        </span>
        <button
          onClick={() => scroll('right')}
          type="button"
          className={`w-7 h-7 rounded-full bg-white dark:bg-[#1a1a2e] border border-[#1cb0f6]/40 shadow-sm flex items-center justify-center text-[#1cb0f6] text-sm transition-all duration-200 hover:bg-[#e8f4ff] dark:hover:bg-[#252540] active:scale-90 ${canScrollRight ? 'opacity-80 hover:opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
          aria-label="Scroll right"
        >
          ›
        </button>
      </div>
    </div>
  );
}

export default function HomeScreen() {
  const { lang, setLang, setScreen, startQuiz, xp, streak, lives, progress, bookmarks, settings, learnedSigns, signQuizScore, isAuthenticated, user } = useAppStore();
  const { theme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Load questions from JSON
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadQuestions().then((qs) => {
      setAllQuestions(qs);
      setIsLoading(false);
    });
  }, []);

  // Filter questions based on language - in Spanish mode, only use translated questions
  const availableQuestions = lang === 'es'
    ? allQuestions.filter(q => hasSpanishTranslation(q))
    : allQuestions;

  // Dynamic total based on language mode
  const effectiveTotal = lang === 'es' ? availableQuestions.length : progress.total;

  const accuracyPct = progress.answered > 0 ? Math.round((progress.correct / progress.answered) * 100) : 0;
  const completedPct = Math.min(100, Math.round((progress.answered / effectiveTotal) * 100));

  // Count questions per category (based on available questions for current language)
  const catCounts = CATS.reduce<Record<string, number>>((acc, cat) => {
    acc[cat.id] = availableQuestions.filter((q) => q.cat === cat.id).length;
    return acc;
  }, {});

  const hasProgress = progress.answered > 0 || learnedSigns.length > 0;

  function startSimulation() {
    if (availableQuestions.length === 0) return;
    const shuffled = settings.shuffle ? [...availableQuestions].sort(() => Math.random() - 0.5) : [...availableQuestions];
    // Real exam: 30 questions, 30 minutes, max 4 errors
    const questions = shuffled.slice(0, 30);
    startQuiz(questions, 'simulation', 1800);
  }

  function startThematic(catId: string) {
    const catQuestions = availableQuestions.filter((q) => q.cat === catId);
    if (catQuestions.length === 0) return;
    // For thematic: pick up to 40 random questions from the category
    const shuffled = settings.shuffle ? [...catQuestions].sort(() => Math.random() - 0.5) : [...catQuestions];
    const questions = shuffled.slice(0, Math.min(40, shuffled.length));
    startQuiz(questions, 'thematic', questions.length * 60);
  }

  function startSaved() {
    const saved = availableQuestions.filter((q) => bookmarks.includes(q.id));
    if (saved.length === 0) return;
    startQuiz(saved, 'saved', saved.length * 60);
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Italian Flag Bar - prominent */}
      <div className="h-3 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0 relative">
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c9a84c] via-[#f0d678] to-[#c9a84c]" />
      </div>

      {/* Top nav - gradient blue */}
      <nav className="bg-gradient-to-r from-[#1cb0f6] via-[#1899d6] to-[#1cb0f6] dark:from-[#0a1628] dark:via-[#1a1a2e] dark:to-[#0a1628] px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl drop-shadow-sm">🚗</span>
          <div>
            <div className="text-xl sm:text-2xl font-black text-white tracking-tight">{t('brand_title', lang)}</div>
            <div className="text-[11px] sm:text-xs text-white/70 font-bold">{t('brand_sub', lang)}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div data-tour="lang-switch" className="flex gap-0.5 bg-white/20 p-0.5 rounded-full border border-white/30">
            <button
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-[13px] font-extrabold transition-all ${lang === 'it' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-white/70'}`}
              onClick={() => setLang('it')}
            >
              🇮🇹 IT
            </button>
            <button
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-[13px] font-extrabold transition-all ${lang === 'es' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-white/70'}`}
              onClick={() => setLang('es')}
            >
              🇪🇸 ES
            </button>
          </div>
          <button
            data-tour="dark-mode"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-base active:scale-95 transition-all"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={mounted ? (theme === 'dark' ? t('mode_day', lang) : t('mode_night', lang)) : ''}
          >
            {mounted ? (theme === 'dark' ? '☀️' : '🌙') : '🌙'}
          </button>
          {isAuthenticated && (
            <button
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-base active:scale-95 transition-all"
              onClick={() => setScreen('profile')}
              title={t('home_profile', lang)}
            >
              👤
            </button>
          )}
          <button
            data-tour="settings-btn"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-base active:scale-95 transition-all"
            onClick={() => setScreen('settings')}
          >
            ⚙️
          </button>
        </div>
      </nav>

      {/* Stats header - frosted glass bar */}
      <div data-tour="stats-bar" className="flex justify-around items-center bg-gradient-to-r from-[#f0f9ff] via-white to-[#f0f9ff] dark:from-[#0f0f1a] dark:via-[#1a1a2e] dark:to-[#0f0f1a] border-b border-[#e0e8f0] dark:border-[#333] py-3 px-4 shadow-sm">
        <div className="flex items-center gap-1.5 cursor-default">
          <span className="text-lg text-[#ff9600] animate-pulse">🔥</span>
          <span className="text-xs sm:text-sm font-extrabold text-[#1a1a2e] dark:text-[#e0e0e0]">{streak === 1 ? t('streak_day', lang).replace('{n}', '1') : t('streak_days', lang).replace('{n}', String(streak))}</span>
        </div>
        <div className="flex items-center gap-1.5 cursor-default">
          <span className="text-lg text-[#ffc800]">⭐</span>
          <span className="text-xs sm:text-sm font-extrabold text-[#1a1a2e] dark:text-[#e0e0e0]">{t('xp_count', lang).replace('{n}', String(xp))}</span>
        </div>
        <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => setScreen('gameover')}>
          <span className="text-lg text-[#ff4b4b] inline-block animate-pulse">❤️</span>
          <span className="text-xs sm:text-sm font-extrabold text-[#1a1a2e] dark:text-[#e0e0e0]">{t('hearts_count', lang).replace('{n}', String(lives)).replace('{max}', '5')}</span>
        </div>
      </div>

      {/* Auth Banner */}
      {isAuthenticated && user ? (
        <div className="bg-gradient-to-r from-[#e8f7ff] to-[#d7ffb8] dark:from-[#1a2a3e] dark:to-[#1a3020] px-4 py-2.5 border-b border-[#bce6f9] dark:border-[#1a3a4e]">
          <div className="flex items-center justify-between max-w-[720px] mx-auto">
            <div className="text-xs font-extrabold text-[#3c3c3c] dark:text-[#e0e0e0]">
              {t('home_welcome', lang).replace('{name}', user.displayName || user.username)}
            </div>
            <button
              onClick={() => setScreen('profile')}
              className="text-[10px] font-extrabold text-[#1cb0f6] hover:underline flex items-center gap-1"
            >
              👤 {t('home_profile', lang)}
            </button>
          </div>
        </div>
      ) : !isAuthenticated ? (
        <div className="bg-gradient-to-r from-[#fff3e0] to-[#ffe0b2] dark:from-[#2a2010] dark:to-[#2a2515] px-4 py-2.5 border-b border-[#ffb74d] dark:border-[#6a4a20]">
          <div className="flex items-center justify-between max-w-[720px] mx-auto">
            <div className="text-xs font-extrabold text-[#8a6a3a] dark:text-[#c0a060]">
              {t('home_register_prompt', lang)}
            </div>
            <button
              onClick={() => setScreen('login')}
              className="text-[10px] font-extrabold bg-[#1cb0f6] text-white px-3 py-1.5 rounded-xl border border-[#1899d6] shadow-[0_2px_0_#1899d6] active:translate-y-0.5 active:shadow-none transition-all"
            >
              {t('home_register_btn', lang)}
            </button>
          </div>
        </div>
      ) : null}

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

      {/* Hero section */}
      <div className="relative bg-gradient-to-br from-[#1cb0f6] via-[#1899d6] to-[#009246] dark:from-[#0a1628] dark:via-[#1a1a2e] dark:to-[#0a1628] text-white py-8 sm:py-12 px-4 sm:px-5 text-center overflow-hidden">
        <div className="absolute top-0 left-0 w-40 h-40 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-60 h-60 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-[#CE2B37]/10 rounded-full" />

        {/* Mascot chat bubble */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-[480px] mx-auto mb-5">
          <div className="w-16 h-16 sm:w-[90px] sm:h-[90px] flex-shrink-0 relative">
            <div className="absolute inset-0 bg-white/10 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
            <div className="relative w-full h-full flex items-center justify-center text-4xl sm:text-6xl animate-float">
              🚗
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur border border-white/20 p-2 sm:p-2.5 px-3 sm:px-3.5 rounded-xl text-left text-[12px] sm:text-[13px] font-bold leading-snug text-white relative flex-grow">
            {progress.answered === 0 ? t('mascot_greeting', lang) : accuracyPct >= 80 ? t('mascot_good_job', lang) : t('mascot_keep_going', lang)}
            <div className="absolute -left-1.5 top-3 w-0 h-0 border-t-[6px] border-t-transparent border-r-[8px] border-r-white/20 border-b-[6px] border-b-transparent" />
          </div>
        </div>

        {/* AGGIORNATO 2025 badge */}
        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#c9a84c] via-[#f0d678] to-[#c9a84c] text-[#1a1a2e] px-3 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-extrabold mb-3 tracking-wider uppercase animate-shimmer shadow-md">
          {t('hero_badge', lang)}
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black mb-2 leading-tight tracking-tight whitespace-pre-line text-white">
          {t('hero_title', lang)}
        </h1>

        <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-[380px] mx-auto mb-5 font-semibold">
          {t('hero_sub', lang)}
        </p>

        {/* Stats counters */}
        <div className="flex justify-center gap-4 sm:gap-6">
          <div className="bg-white/20 backdrop-blur border border-white/20 rounded-2xl px-4 py-2 text-center">
            <div className="text-xl sm:text-2xl font-black text-white">{availableQuestions.length > 0 ? availableQuestions.length.toLocaleString() : '5.810'}</div>
            <div className="text-[10px] sm:text-[11px] text-white/70 font-extrabold">{t('hero_questions', lang)}</div>
          </div>
          <div className="bg-white/20 backdrop-blur border border-white/20 rounded-2xl px-4 py-2 text-center">
            <div className="text-xl sm:text-2xl font-black text-white">{CATS.length}</div>
            <div className="text-[10px] sm:text-[11px] text-white/70 font-extrabold">{t('hero_categories', lang)}</div>
          </div>
          <div className="bg-white/20 backdrop-blur border border-white/20 rounded-2xl px-4 py-2 text-center">
            <div className="text-xl sm:text-2xl font-black text-white">{t('hero_it_es', lang)}</div>
            <div className="text-[10px] sm:text-[11px] text-white/70 font-extrabold">{t('hero_languages', lang)}</div>
          </div>
        </div>
      </div>

      {/* Home body */}
      <div className="flex-1 bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18] px-4 sm:px-5 py-5 max-w-[720px] mx-auto w-full">
        {/* Loading indicator */}
        {isLoading && (
          <div className="text-center py-6">
            <div className="inline-flex items-center gap-2 bg-[#1cb0f6]/10 text-[#1cb0f6] px-4 py-2 rounded-xl text-sm font-bold">
              <div className="w-4 h-4 border-2 border-[#1cb0f6] border-t-transparent rounded-full animate-spin" />
              {lang === 'it' ? 'Caricamento domande...' : 'Cargando preguntas...'}
            </div>
          </div>
        )}

        {/* Section title */}
        <h2 className="text-lg sm:text-xl font-black text-[#1a1a2e] dark:text-[#e0e0e0] tracking-wide mb-4 mt-4 text-left flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-[#009246] via-white to-[#CE2B37] rounded-full" />
          {t('sec_modes', lang)}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {/* Simulazione Esame */}
          <button
            data-tour="sim-mode"
            onClick={startSimulation}
            disabled={isLoading}
            className="bg-gradient-to-br from-[#e3f2fd] to-[#bbdefb] dark:from-[#1a2a3e] dark:to-[#152238] rounded-2xl p-4 sm:p-5 border-2 border-[#bce6f9] dark:border-[#1a3a4e] shadow-[0_4px_0_#bce6f9] dark:shadow-[0_4px_0_#1a3a4e] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all relative overflow-hidden hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#1cb0f6]/10 rounded-full -translate-y-1/3 translate-x-1/3" />
            <span className="absolute top-2 right-2 bg-[#1cb0f6] text-white text-[8px] sm:text-[9px] font-black px-2 py-0.5 rounded-xl border border-[#1899d6] z-10">
              {t('badge_official', lang)}
            </span>
            <div className="text-3xl sm:text-4xl mb-2 drop-shadow-sm">🎯</div>
            <div className="text-base sm:text-lg font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{t('mode_sim_title', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#5a7a9a] dark:text-[#8ab4d4] mt-1 leading-snug font-bold">{t('mode_sim_desc', lang)}</div>
          </button>

          {/* Modalità Studio */}
          <button
            data-tour="study-mode"
            onClick={() => setScreen('study')}
            className="bg-gradient-to-br from-[#f3e5f5] to-[#e1bee7] dark:from-[#2a1a2e] dark:to-[#251530] rounded-2xl p-4 sm:p-5 border-2 border-[#ce93d8] dark:border-[#4a2a4e] shadow-[0_4px_0_#ce93d8] dark:shadow-[0_4px_0_#4a2a4e] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:scale-[1.02] hover:shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#9c27b0]/10 rounded-full -translate-y-1/3 translate-x-1/3" />
            <div className="text-3xl sm:text-4xl mb-2 drop-shadow-sm">📚</div>
            <div className="text-base sm:text-lg font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{t('mode_study_title', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#7a5a8a] dark:text-[#b08ac0] mt-1 leading-snug font-bold">{t('mode_study_desc', lang)}</div>
          </button>

          {/* Dizionario Segnali */}
          <button
            data-tour="dictionary-mode"
            onClick={() => setScreen('dictionary')}
            className="bg-gradient-to-br from-[#fff8e1] to-[#ffecb3] dark:from-[#2a2a20] dark:to-[#2a2515] rounded-2xl p-4 sm:p-5 border-2 border-[#ffd54f] dark:border-[#8a7020] shadow-[0_4px_0_#ffc107] dark:shadow-[0_4px_0_#8a7020] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:from-[#ffecb3] hover:to-[#ffe082] sm:col-span-1 col-span-2 hover:scale-[1.02] hover:shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#ff9600]/10 rounded-full -translate-y-1/3 translate-x-1/3" />
            <span className="absolute top-2 right-2 bg-[#ff9600] text-white text-[8px] sm:text-[9px] font-black px-2 py-0.5 rounded-xl border border-[#e68500] z-10">
              226
            </span>
            <div className="text-3xl sm:text-4xl mb-2 drop-shadow-sm">🪧</div>
            <div className="text-base sm:text-lg font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{t('dict_learn', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#bf8f00] dark:text-[#d4a830] mt-1 leading-snug font-bold">{t('dict_learn_desc', lang)}</div>
          </button>

          {/* Quiz Tematico */}
          <button
            data-tour="thematic-mode"
            onClick={() => {
              const catQs = CATS.map((c) => allQuestions.filter((q) => q.cat === c.id));
              const firstWithQs = catQs.findIndex((qs) => qs.length > 0);
              if (firstWithQs >= 0) startThematic(CATS[firstWithQs].id);
            }}
            disabled={isLoading}
            className="bg-gradient-to-br from-[#fff3e0] to-[#ffe0b2] dark:from-[#2a2010] dark:to-[#251a0a] rounded-2xl p-4 sm:p-5 border-2 border-[#ffb74d] dark:border-[#6a4a20] shadow-[0_4px_0_#ffb74d] dark:shadow-[0_4px_0_#6a4a20] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:scale-[1.02] hover:shadow-lg relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#ff9800]/10 rounded-full -translate-y-1/3 translate-x-1/3" />
            <div className="text-3xl sm:text-4xl mb-2 drop-shadow-sm">🗂️</div>
            <div className="text-base sm:text-lg font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{t('mode_thematic_title', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#8a6a3a] dark:text-[#c0a060] mt-1 leading-snug font-bold">{t('mode_thematic_desc', lang)}</div>
          </button>

          {/* Domande Salvate */}
          <button
            data-tour="saved-mode"
            onClick={startSaved}
            className="bg-gradient-to-br from-[#fce4ec] to-[#f8bbd0] dark:from-[#2a1a20] dark:to-[#251520] rounded-2xl p-4 sm:p-5 border-2 border-[#f48fb1] dark:border-[#6a2a3e] shadow-[0_4px_0_#f48fb1] dark:shadow-[0_4px_0_#6a2a3e] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:scale-[1.02] hover:shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#e91e63]/10 rounded-full -translate-y-1/3 translate-x-1/3" />
            <div className="flex items-center gap-1 mb-2">
              <span className="text-3xl sm:text-4xl drop-shadow-sm">🔖</span>
              {bookmarks.length > 0 && (
                <span className="bg-[#ff9600] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{bookmarks.length}</span>
              )}
            </div>
            <div className="text-base sm:text-lg font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{t('mode_saved_title', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#8a5a6a] dark:text-[#c08aa0] mt-1 leading-snug font-bold">{t('mode_saved_desc', lang)}</div>
          </button>

          {/* Flashcard Mode */}
          <button
            onClick={() => setScreen('dictionary')}
            className="bg-gradient-to-br from-[#e8f5e9] to-[#c8e6c9] dark:from-[#1a2a1e] dark:to-[#1a3020] rounded-2xl p-4 sm:p-5 border-2 border-[#66bb6a] dark:border-[#2d6b30] shadow-[0_4px_0_#43a047] dark:shadow-[0_4px_0_#2d6b30] text-left flex flex-col min-h-[110px] sm:min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:from-[#c8e6c9] hover:to-[#a5d6a7] hover:scale-[1.02] hover:shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#4caf50]/10 rounded-full -translate-y-1/3 translate-x-1/3" />
            <div className="text-3xl sm:text-4xl mb-2 drop-shadow-sm">🃏</div>
            <div className="text-base sm:text-lg font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{t('dict_flashcard', lang)}</div>
            <div className="text-[10px] sm:text-xs text-[#2e7d32] dark:text-[#66bb6a] mt-1 leading-snug font-bold">{t('dict_flashcard_desc', lang)}</div>
          </button>
        </div>

        {/* Category pills */}
        <h2 className="text-lg sm:text-xl font-black text-[#1a1a2e] dark:text-[#e0e0e0] tracking-wide mb-4 mt-6 text-left flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-[#009246] via-white to-[#CE2B37] rounded-full" />
          {t('sec_categories', lang)}
        </h2>
        <CategorySlider catCounts={catCounts} lang={lang} startThematic={startThematic} />

        {/* Progress section */}
        <div data-tour="progress-section">
        <h2 className="text-lg sm:text-xl font-black text-[#1a1a2e] dark:text-[#e0e0e0] tracking-wide mb-4 mt-6 text-left flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-[#009246] via-white to-[#CE2B37] rounded-full" />
          {t('sec_progress', lang)}
        </h2>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 flex flex-col items-center shadow-sm">
            <div className="relative">
              <CircularProgress value={progress.answered} max={effectiveTotal} size={72} strokeWidth={6} color="#58cc02" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{completedPct}%</span>
              </div>
            </div>
            <div className="text-[11px] text-[#4b4b4b] dark:text-[#ccc] mt-2 font-extrabold text-center">{t('prog_completed', lang)}</div>
            <div className="text-[10px] text-[#afafaf] font-bold">{progress.answered}/{effectiveTotal.toLocaleString()}</div>
          </div>

          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 flex flex-col items-center shadow-sm">
            <div className="relative">
              <CircularProgress value={accuracyPct} max={100} size={72} strokeWidth={6} color="#1cb0f6" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{accuracyPct}%</span>
              </div>
            </div>
            <div className="text-[11px] text-[#4b4b4b] dark:text-[#ccc] mt-2 font-extrabold text-center">{t('prog_accuracy', lang)}</div>
            <div className="text-[10px] text-[#afafaf] font-bold">{t('prog_accuracy_label', lang)}</div>
          </div>
        </div>

        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 mb-3 shadow-sm">
          <div className="text-[12px] sm:text-[13px] text-[#4b4b4b] dark:text-[#ccc] mb-2 font-extrabold text-left">{t('prog_completed', lang)}</div>
          <div className="h-3.5 sm:h-4 bg-[#e5e5e5] dark:bg-[#333] rounded-xl overflow-hidden relative">
            <div
              className="h-full rounded-xl transition-all duration-700"
              style={{
                width: `${completedPct}%`,
                backgroundImage: 'linear-gradient(180deg, #58cc02 0%, #46a302 100%)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] sm:text-xs text-[#afafaf] font-extrabold">
            <span>{progress.answered}</span>
            <span>{effectiveTotal.toLocaleString()}</span>
          </div>
        </div>

        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 mb-3 shadow-sm">
          <div className="text-[12px] sm:text-[13px] text-[#4b4b4b] dark:text-[#ccc] mb-2 font-extrabold text-left">{t('prog_accuracy', lang)}</div>
          <div className="h-3.5 sm:h-4 bg-[#e5e5e5] dark:bg-[#333] rounded-xl overflow-hidden relative">
            <div
              className="h-full rounded-xl transition-all duration-700"
              style={{
                width: `${accuracyPct}%`,
                backgroundImage: 'linear-gradient(90deg, #1cb0f6, #58cc02)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] sm:text-xs text-[#afafaf] font-extrabold">
            <span>{accuracyPct}%</span>
            <span>{t('prog_accuracy_label', lang)}</span>
          </div>
        </div>
        </div>

        {/* Footer */}
        <div className="text-center pt-2 pb-6">
          <div className="h-0.5 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] mx-auto mb-3 max-w-[200px] rounded-full" />
          <div className="text-[10px] sm:text-xs text-[#afafaf] opacity-80 font-bold leading-relaxed whitespace-pre-line">
            {t('law_footer', lang)}
          </div>
        </div>
      </div>
    </div>
  );
}
