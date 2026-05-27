'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { QUESTIONS } from '@/lib/data/questions';
import { CATS } from '@/lib/data/categories';
import { T } from '@/lib/data/translations';
import { VisualRenderer } from './VisualRenderer';
import { playCorrectSound, playWrongSound, vibrateCorrect, vibrateWrong } from '@/lib/audio';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

const LETTERS = ['A', 'B', 'C', 'D'];

// Fisher-Yates shuffle: generates a random permutation of indices [0, 1, ..., n-1]
function fisherYatesShuffle(n: number): number[] {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function QuizScreen() {
  const {
    lang, setLang, quiz, selectOption, checkAnswer, nextQuestion,
    finishQuiz, setScreen, settings, toggleBookmark, bookmarks,
  } = useAppStore();

  const q = quiz;

  const initialTime = q?.timeLeft ?? 0;
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [showFeedback, setShowFeedback] = useState(false);

  // ── Shuffle state: keyed to q.current so reshuffling only on question change ──
  // Using useState + useEffect is the React-recommended pattern
  const [shuffledOrder, setShuffledOrder] = useState<number[]>([0, 1, 2, 3]);
  const [shuffledForQuestion, setShuffledForQuestion] = useState<number>(-1);

  // When the current question changes, generate a new random order
  useEffect(() => {
    if (!q) return;
    if (q.current === shuffledForQuestion) return; // Already shuffled for this question
    const question = q.questions[q.current];
    const optCount = question?.opts_it?.length ?? 4;
    setShuffledOrder(fisherYatesShuffle(optCount));
    setShuffledForQuestion(q.current);
  }, [q?.current, q, shuffledForQuestion]);

  // Timer
  useEffect(() => {
    if (!q || q.finished) return;
    if (!settings.timer) return;

    const startTime = Date.now();
    const startValue = q.timeLeft;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, startValue - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        finishQuiz();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [q?.current, q?.finished, settings.timer, finishQuiz]);

  const handleCheck = useCallback(() => {
    if (!q || q.answered || q.selected === null) return;
    const question = q.questions[q.current];
    const isCorrect = q.selected === question.correct;

    checkAnswer();

    if (settings.vibration) {
      if (isCorrect) vibrateCorrect();
      else vibrateWrong();
    }

    try {
      if (isCorrect) playCorrectSound();
      else playWrongSound();
    } catch {
      // Audio may not be available
    }

    if (settings.explanations) {
      setShowFeedback(true);
    }
  }, [q, checkAnswer, settings]);

  const handleNext = useCallback(() => {
    setShowFeedback(false);
    nextQuestion();
  }, [nextQuestion]);

  const currentQuestion = q ? q.questions[q.current] : null;
  const catInfo = currentQuestion ? CATS.find((c) => c.id === currentQuestion.cat) : null;
  const isBookmarked = q ? bookmarks.includes(q.current) : false;
  const isCorrectAnswer = q?.answered ? q.selected === currentQuestion?.correct : null;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!q || !currentQuestion) return null;

  const progressPct = ((q.current + (q.answered ? 1 : 0)) / q.questions.length) * 100;
  const questionText = lang === 'it' ? currentQuestion.q_it : currentQuestion.q_es;
  const options = lang === 'it' ? currentQuestion.opts_it : currentQuestion.opts_es;
  const explanation = lang === 'it' ? currentQuestion.exp_it : currentQuestion.exp_es;

  // Build shuffled options: each entry has the original index and the display text
  const shuffledOptions = shuffledOrder.map((origIdx, displayIdx) => ({
    origIdx,
    displayIdx,
    text: options[origIdx],
  }));

  return (
    <div className="flex flex-col min-h-screen">
      {/* Italian Flag Bar - prominent */}
      <div className="h-3 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0 relative">
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c9a84c] via-[#f0d678] to-[#c9a84c]" />
      </div>

      {/* Top bar - gradient blue */}
      <nav className="bg-gradient-to-r from-[#1cb0f6] via-[#1899d6] to-[#1cb0f6] dark:from-[#0a1628] dark:via-[#1a1a2e] dark:to-[#0a1628] px-3 sm:px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <button
          className="flex items-center gap-1 text-white font-extrabold text-xs sm:text-sm"
          onClick={() => setScreen('home')}
        >
          ← <span className="hidden sm:inline">{t('quiz_back', lang)}</span>
        </button>
        <div className="text-sm sm:text-lg font-black text-white">{t('quiz_mode_sim', lang)}</div>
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

      {/* Quiz meta */}
      <div className="bg-gradient-to-r from-[#f8fbff] to-[#f0f4f8] dark:from-[#0f0f1a] dark:to-[#1a1a2e] border-b border-[#e0e8f0] dark:border-[#333] px-3 sm:px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="text-xs sm:text-sm font-black text-[#3c3c3c] dark:text-[#e0e0e0]">
              {q.current + 1} / {q.questions.length}
            </div>
            {catInfo && (
              <span className="bg-[#1cb0f6] text-white text-[9px] sm:text-[11px] font-black px-2 py-0.5 rounded-xl uppercase tracking-wide border border-[#1899d6]">
                {lang === 'it' ? catInfo.it : catInfo.es}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {q.mode === 'simulation' && (
              <span className="bg-[#fff3f3] dark:bg-[#3a1a1a] border border-[#ff4b4b] text-[#ff4b4b] text-[11px] sm:text-[13px] font-black px-2 py-0.5 rounded-xl shadow-[0_2px_0_#e5e5e5] dark:shadow-[0_2px_0_#333]">
                ❌ {q.errors}/4
              </span>
            )}
            {settings.timer && (
              <span className={`text-[11px] sm:text-[13px] font-black px-2 py-0.5 rounded-xl transition-colors ${
                timeLeft < 60 ? 'bg-[#ff4b4b] text-white' :
                timeLeft < 180 ? 'bg-[#ffc800] text-[#3c3c3c]' :
                'bg-[#3c3c3c] text-white'
              }`}>
                {formatTime(timeLeft)}
              </span>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-3 sm:h-4 bg-[#e5e5e5] dark:bg-[#333] rounded-xl overflow-hidden relative">
          <div
            className="h-full rounded-xl transition-all duration-400"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(180deg, #58cc02 0%, #46a302 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
            }}
          />
        </div>
      </div>

      {/* Quiz body */}
      <div className="flex-1 bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18] px-3 sm:px-5 py-4 sm:py-5 max-w-[640px] mx-auto w-full pb-28 sm:pb-32">
        {/* Question card - glass morphism */}
        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 sm:p-6 shadow-[0_3px_0_#e0e8f0] dark:shadow-[0_3px_0_#333] mb-5 text-left">
          <div className="text-base sm:text-lg font-extrabold leading-relaxed text-[#3c3c3c] dark:text-[#e0e0e0] mb-4 sm:mb-5">
            {questionText}
          </div>

          {/* Visual */}
          <div className="flex justify-center items-center gap-3 flex-wrap mb-4 sm:mb-5">
            <VisualRenderer visual={currentQuestion.visual} lang={lang} />
          </div>

          {/* Options */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {shuffledOptions.map((shuffled) => {
              const { origIdx, displayIdx, text } = shuffled;
              let optClass = 'border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#e5e5e5] dark:shadow-[0_3px_0_#333]';
              let letterClass = 'border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] text-[#afafaf]';

              if (q.answered) {
                if (origIdx === currentQuestion.correct) {
                  optClass = 'border-[#a8e6c0] bg-[#e2f8ec] dark:bg-[#1a3020] shadow-[0_3px_0_#a8e6c0] dark:shadow-[0_3px_0_#2d6b30]';
                  letterClass = 'bg-[#58cc02] border-[#58cc02] text-white';
                } else if (origIdx === q.selected && !isCorrectAnswer) {
                  optClass = 'border-[#f5c0c0] bg-[#ffeded] dark:bg-[#3a1a1a] shadow-[0_3px_0_#f5c0c0] dark:shadow-[0_3px_0_#8b1a1a]';
                  letterClass = 'bg-[#ff4b4b] border-[#ff4b4b] text-white';
                }
              } else if (q.selected === origIdx) {
                optClass = 'border-[#bce6f9] bg-[#f0fafb] dark:bg-[#1a2a3e] shadow-[0_3px_0_#bce6f9] dark:shadow-[0_3px_0_#1a3a4e]';
                letterClass = 'border-[#1cb0f6] bg-white dark:bg-[#1a1a2e] text-[#1cb0f6]';
              }

              return (
                <button
                  key={origIdx}
                  onClick={() => !q.answered && selectOption(origIdx)}
                  disabled={q.answered}
                  className={`flex items-center gap-3 px-3 sm:px-5 py-3 sm:py-4 border-2 rounded-2xl text-left font-bold transition-all active:translate-y-1 active:shadow-none ${optClass} ${q.answered ? 'cursor-default' : 'cursor-pointer hover:bg-[#f7f7f7] dark:hover:bg-[#252540]'}`}
                >
                  <span className={`w-7 h-7 sm:w-8 sm:h-8 min-w-[28px] rounded-lg border-2 flex items-center justify-center text-[11px] sm:text-[13px] font-black transition-all ${letterClass}`}>
                    {LETTERS[displayIdx]}
                  </span>
                  <span className="text-[13px] sm:text-[15px] text-[#3c3c3c] dark:text-[#e0e0e0] leading-snug font-bold">{text}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Feedback drawer */}
      {showFeedback && q.answered && (
        <div className={`fixed bottom-[70px] sm:bottom-[76px] left-0 right-0 z-50 transform transition-transform duration-300 translate-y-0 ${
          isCorrectAnswer ? 'bg-[#d7ffb7] dark:bg-[#1a3020] border-t-2 border-[#a8e6c0] dark:border-[#2d6b30]' : 'bg-[#ffd8d8] dark:bg-[#3a1a1a] border-t-2 border-[#f5c0c0] dark:border-[#8b1a1a]'
        }`}>
          <div className="max-w-[640px] mx-auto p-4 sm:p-5 flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-base sm:text-xl text-white ${isCorrectAnswer ? 'bg-[#58cc02]' : 'bg-[#ff4b4b]'}`}>
                {isCorrectAnswer ? '✓' : '✗'}
              </div>
              <div className={`text-base sm:text-xl font-black ${isCorrectAnswer ? 'text-[#257a00]' : 'text-[#ea2b2b]'}`}>
                {isCorrectAnswer ? t('feedback_correct', lang) : t('feedback_wrong', lang)}
              </div>
              <div className="ml-auto text-xs sm:text-sm font-black text-[#ffc800]">
                +{isCorrectAnswer ? 10 : 0} XP
              </div>
            </div>
            <div className={`text-xs sm:text-sm leading-relaxed font-bold text-left ${isCorrectAnswer ? 'text-[#2a5e00]' : 'text-[#8b1a1a]'}`}>
              {explanation}
            </div>
            <div className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider opacity-70">
              {t('feedback_law', lang).replace('{law}', currentQuestion.law)}
            </div>
          </div>
        </div>
      )}

      {/* Bottom nav - frosted glass */}
      <div className="fixed bottom-0 left-0 right-0 glass dark:bg-[rgba(26,26,46,0.85)] border-t border-white/20 dark:border-white/5 p-3 sm:p-5 z-50 flex gap-2 sm:gap-3 items-center justify-center safe-bottom">
        <div className="max-w-[640px] w-full flex gap-2 sm:gap-3 items-center">
          <button
            onClick={() => toggleBookmark(q.current)}
            className={`w-10 h-10 sm:w-[50px] sm:h-[50px] rounded-2xl flex items-center justify-center text-lg sm:text-[22px] transition-all flex-shrink-0 active:translate-y-1 ${
              isBookmarked
                ? 'text-[#ffc800] border-2 border-[#e6b400] bg-[#fffbf0] dark:bg-[#2a2a20] shadow-[0_3px_0_#e6b400]'
                : 'bg-white dark:bg-[#1a1a2e] border-2 border-[#e5e5e5] dark:border-[#333] shadow-[0_3px_0_#e5e5e5] dark:shadow-[0_3px_0_#333] text-[#afafaf]'
            }`}
            title={t('quiz_save', lang)}
          >
            🔖
          </button>

          {!q.answered ? (
            <button
              onClick={handleCheck}
              disabled={q.selected === null}
              className="flex-1 inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#1899d6] bg-[#1cb0f6] shadow-[0_3px_0_#1899d6] text-white active:translate-y-1 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0 disabled:active:shadow-[0_3px_0_#1899d6]"
            >
              {t('quiz_check', lang)}
            </button>
          ) : q.current < q.questions.length - 1 ? (
            <button
              onClick={handleNext}
              className="flex-1 inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#46a302] bg-[#58cc02] shadow-[0_3px_0_#46a302] text-white active:translate-y-1 active:shadow-none"
            >
              {t('quiz_next', lang)}
            </button>
          ) : (
            <button
              onClick={() => {
                setShowFeedback(false);
                finishQuiz();
              }}
              className="flex-1 inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#46a302] bg-[#58cc02] shadow-[0_3px_0_#46a302] text-white active:translate-y-1 active:shadow-none"
            >
              {t('quiz_finish', lang)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
