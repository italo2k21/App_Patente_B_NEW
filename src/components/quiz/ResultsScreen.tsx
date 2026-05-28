'use client';

import { useAppStore } from '@/lib/store';
import { loadQuestions } from '@/lib/data/questions';
import type { Question } from '@/lib/data/questions';
import { CATS } from '@/lib/data/categories';
import { T } from '@/lib/data/translations';
import { useEffect, useState } from 'react';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

export default function ResultsScreen() {
  const { quiz, lang, setScreen, startQuiz, settings } = useAppStore();
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  useEffect(() => {
    loadQuestions().then(setAllQuestions);
  }, []);

  useEffect(() => {
    if (quiz && !quiz.finished) return;
    const correctCount = quiz?.answers.filter((a) => a.correct).length ?? 0;
    const total = quiz?.questions.length ?? 1;
    const passRate = correctCount / total;

    if (passRate >= 0.8) {
      try {
        const { playLevelCompleteSound, launchConfetti } = require('@/lib/audio');
        playLevelCompleteSound();
        setTimeout(() => launchConfetti(), 300);
      } catch { /* Audio may not be available */ }
    }
  }, [quiz?.finished]);

  if (!quiz) return null;

  const correctCount = quiz.answers.filter((a) => a.correct).length;
  const total = quiz.questions.length;
  const errorCount = quiz.answers.filter((a) => !a.correct).length;
  const pct = Math.round((correctCount / total) * 100);
  const passed = errorCount <= 4;
  const elapsed = Math.round((Date.now() - quiz.startTime) / 1000);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  // SVG ring
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  function handleNewQuiz() {
    if (allQuestions.length === 0) return;
    const shuffled = settings.shuffle ? [...allQuestions].sort(() => Math.random() - 0.5) : [...allQuestions];
    startQuiz(shuffled.slice(0, 30), 'simulation', 1800);
  }

  function handleReviewErrors() {
    if (!quiz) return;
    const errorQuestions = quiz.answers
      .filter((a) => !a.correct)
      .map((a) => quiz.questions[a.qIdx])
      .filter(Boolean);
    if (errorQuestions.length > 0) {
      startQuiz(errorQuestions, 'study', errorQuestions.length * 60);
    }
  }

  return (
    <div className={`flex flex-col min-h-screen ${passed ? 'bg-gradient-to-b from-[#e8f5e9] via-[#f0f4f8] to-white dark:from-[#0f0f1a]' : 'bg-gradient-to-b from-[#fff3f3] via-[#f0f4f8] to-white dark:from-[#0f0f1a]'}`}>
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
        <div className="text-sm sm:text-lg font-black text-white">
          {lang === 'it' ? 'Risultati' : 'Resultados'}
        </div>
        <div className="w-12" />
      </nav>

      <div className="flex-1 px-4 sm:px-5 py-5 sm:py-6 max-w-[580px] mx-auto w-full">
        {/* Score ring */}
        <div className="text-center py-4 sm:py-5">
          <div className={`relative w-[120px] h-[120px] sm:w-[140px] sm:h-[140px] mx-auto mb-4 sm:mb-5 ${passed ? 'animate-pulse-glow rounded-full' : ''}`}>
            <svg viewBox="0 0 140 140" className="transform -rotate-90" width="100%" height="100%">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#e5e5e5" strokeWidth="10" />
              <circle
                cx="70" cy="70" r={radius} fill="none"
                stroke={passed ? '#58cc02' : '#ff4b4b'}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s ease-out' }}
              />
            </svg>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <div className="text-3xl sm:text-4xl font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{pct}%</div>
              <div className="text-xs sm:text-sm text-[#afafaf] font-extrabold">{correctCount}/{total}</div>
            </div>
          </div>

          <div className={`inline-block text-base sm:text-xl font-black px-5 sm:px-7 py-2 sm:py-2.5 rounded-3xl mb-3 uppercase tracking-wide ${
            passed
              ? 'bg-[#e2f8ec] dark:bg-[#1a3020] text-[#58cc02] border-2 border-[#46a302] shadow-[0_3px_0_#46a302]'
              : 'bg-[#ffeded] dark:bg-[#3a1a1a] text-[#ff4b4b] border-2 border-[#ea2b2b] shadow-[0_3px_0_#ea2b2b]'
          }`}>
            {passed ? t('result_pass', lang) : t('result_fail', lang)}
          </div>

          <p className="text-[13px] sm:text-[15px] text-[#afafaf] font-bold leading-relaxed">
            {passed ? t('result_sub_pass', lang) : t('result_sub_fail', lang)}
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5 sm:mb-6">
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3 sm:p-3.5 text-center shadow-[0_3px_0_#e0e8f0] dark:shadow-[0_3px_0_#333]">
            <div className="text-xl sm:text-2xl font-black text-[#58cc02]">{correctCount}</div>
            <div className="text-[9px] sm:text-[11px] text-[#afafaf] mt-1 font-extrabold uppercase">{t('result_correct', lang)}</div>
          </div>
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3 sm:p-3.5 text-center shadow-[0_3px_0_#e0e8f0] dark:shadow-[0_3px_0_#333]">
            <div className="text-xl sm:text-2xl font-black text-[#ff4b4b]">{errorCount}</div>
            <div className="text-[9px] sm:text-[11px] text-[#afafaf] mt-1 font-extrabold uppercase">{t('result_errors', lang)}</div>
          </div>
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3 sm:p-3.5 text-center shadow-[0_3px_0_#e0e8f0] dark:shadow-[0_3px_0_#333]">
            <div className="text-xl sm:text-2xl font-black text-[#1a1a2e] dark:text-[#e0e0e0]">{minutes}:{seconds.toString().padStart(2, '0')}</div>
            <div className="text-[9px] sm:text-[11px] text-[#afafaf] mt-1 font-extrabold uppercase">{t('result_time', lang)}</div>
          </div>
        </div>

        {/* Question dot grid */}
        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3 sm:p-4 mb-5 shadow-sm">
          <div className="text-[11px] sm:text-[13px] font-black text-[#afafaf] uppercase tracking-wider mb-2.5 text-left">
            {t('result_questions', lang)}
          </div>
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
            {quiz.answers.map((a, i) => (
              <div
                key={i}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] sm:rounded-[10px] flex items-center justify-center text-[10px] sm:text-xs font-black transition-all ${
                  a.correct
                    ? 'bg-[#e2f8ec] dark:bg-[#1a3020] text-[#58cc02] border-2 border-[#46a302] shadow-[0_2px_0_#46a302]'
                    : 'bg-[#ffeded] dark:bg-[#3a1a1a] text-[#ff4b4b] border-2 border-[#ea2b2b] shadow-[0_2px_0_#ea2b2b]'
                }`}
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2.5 sm:gap-3">
          <button
            onClick={handleNewQuiz}
            className="w-full inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#1cb0f6] bg-[#1cb0f6] shadow-[0_3px_0_#1899d6] text-white active:translate-y-1 active:shadow-none"
          >
            {t('result_new_quiz', lang)}
          </button>
          {errorCount > 0 && (
            <button
              onClick={handleReviewErrors}
              className="w-full inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#e68500] bg-[#ff9600] shadow-[0_3px_0_#e68500] text-white active:translate-y-1 active:shadow-none"
            >
              {t('result_review', lang)}
            </button>
          )}
          <button
            onClick={() => setScreen('home')}
            className="w-full inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#e5e5e5] dark:shadow-[0_3px_0_#333] text-[#3c3c3c] dark:text-[#e0e0e0] active:translate-y-1 active:shadow-none"
          >
            {t('result_home', lang)}
          </button>
        </div>
      </div>
    </div>
  );
}
