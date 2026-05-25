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

export default function QuizScreen() {
  const {
    lang, setLang, quiz, selectOption, checkAnswer, nextQuestion,
    finishQuiz, setScreen, settings, toggleBookmark, bookmarks,
  } = useAppStore();

  const q = quiz;

  const initialTime = q?.timeLeft ?? 0;
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [showFeedback, setShowFeedback] = useState(false);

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

  return (
    <div className="flex flex-col min-h-screen">
      {/* Flag bar */}
      <div className="h-1 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0" />

      {/* Top bar */}
      <nav className="bg-white border-b-2 border-[#e5e5e5] px-4 py-3.5 flex items-center justify-between">
        <button
          className="flex items-center gap-1 text-[#3c3c3c] font-extrabold text-sm"
          onClick={() => setScreen('home')}
        >
          ← <span>{t('quiz_back', lang)}</span>
        </button>
        <div className="text-lg font-black">{t('quiz_mode_sim', lang)}</div>
        <div className="flex gap-1 bg-[#f1f1f1] p-1 rounded-3xl border-2 border-[#e5e5e5]">
          <button
            className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition-all ${lang === 'it' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
            onClick={() => setLang('it')}
          >
            🇮🇹
          </button>
          <button
            className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition-all ${lang === 'es' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
            onClick={() => setLang('es')}
          >
            🇪🇸
          </button>
        </div>
      </nav>

      {/* Quiz meta */}
      <div className="bg-white border-b-2 border-[#e5e5e5] px-4 py-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="text-sm font-black text-[#3c3c3c]">
              {q.current + 1} / {q.questions.length}
            </div>
            {catInfo && (
              <span className="bg-[#1cb0f6] text-white text-[11px] font-black px-2.5 py-1 rounded-xl uppercase tracking-wide border border-[#1899d6]">
                {lang === 'it' ? catInfo.it : catInfo.es}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {q.mode === 'simulation' && (
              <span className="bg-[#fff3f3] border-2 border-[#ff4b4b] text-[#ff4b4b] text-[13px] font-black px-2.5 py-1 rounded-2xl shadow-[0_2px_0_#e5e5e5]">
                ❌ {q.errors}/4
              </span>
            )}
            {settings.timer && (
              <span className={`text-[13px] font-black px-2.5 py-1 rounded-2xl transition-colors ${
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
        <div className="h-4 bg-[#e5e5e5] rounded-xl overflow-hidden relative">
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
      <div className="flex-1 px-5 py-5 max-w-[640px] mx-auto w-full pb-32">
        {/* Question card */}
        <div className="bg-white rounded-2xl p-6 border-2 border-[#e5e5e5] shadow-[0_4px_0_#e5e5e5] mb-5 text-left">
          <div className="text-lg font-extrabold leading-relaxed text-[#3c3c3c] mb-5">
            {questionText}
          </div>

          {/* Visual */}
          <div className="flex justify-center items-center gap-3 flex-wrap mb-5">
            <VisualRenderer visual={currentQuestion.visual} lang={lang} />
          </div>

          {/* Options */}
          <div className="flex flex-col gap-3">
            {options.map((opt, i) => {
              let optClass = 'border-[#e5e5e5] bg-white shadow-[0_4px_0_#e5e5e5]';
              let letterClass = 'border-[#e5e5e5] bg-white text-[#afafaf]';

              if (q.answered) {
                if (i === currentQuestion.correct) {
                  optClass = 'border-[#a8e6c0] bg-[#e2f8ec] shadow-[0_4px_0_#a8e6c0]';
                  letterClass = 'bg-[#58cc02] border-[#58cc02] text-white';
                } else if (i === q.selected && !isCorrectAnswer) {
                  optClass = 'border-[#f5c0c0] bg-[#ffeded] shadow-[0_4px_0_#f5c0c0]';
                  letterClass = 'bg-[#ff4b4b] border-[#ff4b4b] text-white';
                }
              } else if (q.selected === i) {
                optClass = 'border-[#bce6f9] bg-[#f0fafb] shadow-[0_4px_0_#bce6f9]';
                letterClass = 'border-[#1cb0f6] bg-white text-[#1cb0f6]';
              }

              return (
                <button
                  key={i}
                  onClick={() => !q.answered && selectOption(i)}
                  disabled={q.answered}
                  className={`flex items-center gap-3.5 px-5 py-4 border-2 rounded-2xl text-left font-bold transition-all active:translate-y-1 active:shadow-none ${optClass} ${q.answered ? 'cursor-default' : 'cursor-pointer hover:bg-[#f7f7f7]'}`}
                >
                  <span className={`w-8 h-8 min-w-[30px] rounded-lg border-2 flex items-center justify-center text-[13px] font-black transition-all ${letterClass}`}>
                    {LETTERS[i]}
                  </span>
                  <span className="text-[15px] text-[#3c3c3c] leading-snug font-bold">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Feedback drawer */}
      {showFeedback && q.answered && (
        <div className={`fixed bottom-[76px] left-0 right-0 z-50 transform transition-transform duration-300 translate-y-0 ${
          isCorrectAnswer ? 'bg-[#d7ffb7] border-t-2 border-[#a8e6c0]' : 'bg-[#ffd8d8] border-t-2 border-[#f5c0c0]'
        }`}>
          <div className="max-w-[640px] mx-auto p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl text-white ${isCorrectAnswer ? 'bg-[#58cc02]' : 'bg-[#ff4b4b]'}`}>
                {isCorrectAnswer ? '✓' : '✗'}
              </div>
              <div className={`text-xl font-black ${isCorrectAnswer ? 'text-[#257a00]' : 'text-[#ea2b2b]'}`}>
                {isCorrectAnswer ? t('feedback_correct', lang) : t('feedback_wrong', lang)}
              </div>
              <div className="ml-auto text-sm font-black text-[#ffc800]">
                +{isCorrectAnswer ? 10 : 0} XP
              </div>
            </div>
            <div className={`text-sm leading-relaxed font-bold text-left ${isCorrectAnswer ? 'text-[#2a5e00]' : 'text-[#8b1a1a]'}`}>
              {explanation}
            </div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-70">
              {t('feedback_law', lang).replace('{law}', currentQuestion.law)}
            </div>
          </div>
        </div>
      )}

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-[#e5e5e5] p-5 z-50 flex gap-3 items-center justify-center">
        <div className="max-w-[640px] w-full flex gap-3 items-center">
          <button
            onClick={() => toggleBookmark(q.current)}
            className={`w-[50px] h-[50px] rounded-2xl flex items-center justify-center text-[22px] transition-all flex-shrink-0 active:translate-y-1 ${
              isBookmarked
                ? 'text-[#ffc800] border-2 border-[#e6b400] bg-[#fffbf0] shadow-[0_4px_0_#e6b400]'
                : 'bg-white border-2 border-[#e5e5e5] shadow-[0_4px_0_#e5e5e5] text-[#afafaf]'
            }`}
            title={t('quiz_save', lang)}
          >
            🔖
          </button>

          {!q.answered ? (
            <button
              onClick={handleCheck}
              disabled={q.selected === null}
              className="flex-1 inline-flex items-center justify-center font-black uppercase rounded-2xl py-3.5 px-5 text-[15px] transition-all border-2 border-[#1899d6] bg-[#1cb0f6] shadow-[0_4px_0_#1899d6] text-white active:translate-y-1 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0 disabled:active:shadow-[0_4px_0_#1899d6]"
            >
              {t('quiz_check', lang)}
            </button>
          ) : q.current < q.questions.length - 1 ? (
            <button
              onClick={handleNext}
              className="flex-1 inline-flex items-center justify-center font-black uppercase rounded-2xl py-3.5 px-5 text-[15px] transition-all border-2 border-[#46a302] bg-[#58cc02] shadow-[0_4px_0_#46a302] text-white active:translate-y-1 active:shadow-none"
            >
              {t('quiz_next', lang)}
            </button>
          ) : (
            <button
              onClick={() => {
                setShowFeedback(false);
                finishQuiz();
              }}
              className="flex-1 inline-flex items-center justify-center font-black uppercase rounded-2xl py-3.5 px-5 text-[15px] transition-all border-2 border-[#46a302] bg-[#58cc02] shadow-[0_4px_0_#46a302] text-white active:translate-y-1 active:shadow-none"
            >
              {t('quiz_finish', lang)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
