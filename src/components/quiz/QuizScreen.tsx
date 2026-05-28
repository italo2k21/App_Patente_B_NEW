'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { CATS } from '@/lib/data/categories';
import { T } from '@/lib/data/translations';
import { getQuestionText, getSubName, translateQuestionsOnDemand, hasSpanishTranslation, hasImage, getQuestionImages } from '@/lib/data/questions';
import { playCorrectSound, playWrongSound, vibrateCorrect, vibrateWrong } from '@/lib/audio';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

export default function QuizScreen() {
  const {
    lang, setLang, quiz, selectAnswer, checkAnswer, nextQuestion,
    finishQuiz, setScreen, settings, toggleBookmark, bookmarks,
  } = useAppStore();

  const q = quiz;

  const initialTime = q?.timeLeft ?? 0;
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationProgress, setTranslationProgress] = useState<{done: number; total: number} | null>(null);
  const [translationVersion, setTranslationVersion] = useState(0);
  const translationTriggered = useRef<string>('');

  // Translate questions on demand when in Spanish mode
  useEffect(() => {
    if (!q || lang !== 'es') return;
    // Only translate once per quiz session
    const cacheKey = `${q.startTime}-${q.questions.length}`;
    if (translationTriggered.current === cacheKey) return;
    
    const untranslated = q.questions.filter(q => !hasSpanishTranslation(q));
    if (untranslated.length === 0) return;
    
    translationTriggered.current = cacheKey;
    setIsTranslating(true);
    setTranslationProgress({ done: 0, total: untranslated.length });
    
    translateQuestionsOnDemand(q.questions, (done, total) => {
      // Progressive update: force re-render after each chunk
      setTranslationProgress({ done, total });
      setTranslationVersion(v => v + 1);
    }).finally(() => {
      setIsTranslating(false);
      setTranslationProgress(null);
      // Final re-render to show all translated text
      setTranslationVersion(v => v + 1);
    });
  }, [q, lang]);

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
    const isCorrect = q.selected === question.answer;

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
  const isBookmarked = q && currentQuestion ? bookmarks.includes(currentQuestion.id) : false;
  const isCorrectAnswer = q?.answered ? q.selected === currentQuestion?.answer : null;

  // translationVersion forces re-render after on-demand translation completes
  const _tv = translationVersion; // used to trigger re-render

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!q || !currentQuestion) return null;

  const progressPct = ((q.current + (q.answered ? 1 : 0)) / q.questions.length) * 100;

  // Determine the correct answer text for feedback
  const correctAnswerText = currentQuestion.answer
    ? (lang === 'it' ? 'Vero' : 'Verdadero')
    : (lang === 'it' ? 'Falso' : 'Falso');

  const selectedText = q.selected !== null
    ? (q.selected ? (lang === 'it' ? 'Vero' : 'Verdadero') : (lang === 'it' ? 'Falso' : 'Falso'))
    : null;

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
        <div className="text-sm sm:text-lg font-black text-white">
          {q.mode === 'simulation'
            ? t('quiz_mode_sim', lang)
            : q.mode === 'thematic'
            ? (lang === 'it' ? 'Quiz Tematico' : 'Quiz Temático')
            : q.mode === 'study'
            ? (lang === 'it' ? 'Modalità Studio' : 'Modo Estudio')
            : (lang === 'it' ? 'Quiz' : 'Quiz')
          }
        </div>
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
              backgroundImage: 'linear-gradient(180deg, #58cc02 0%, #46a302 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
            }}
          />
        </div>
      </div>

      {/* Quiz body */}
      <div className="flex-1 bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18] px-3 sm:px-5 py-4 sm:py-5 max-w-[640px] mx-auto w-full pb-28 sm:pb-32">
        {/* Subcategory label */}
        {currentQuestion.sub && (
          <div className="text-[10px] sm:text-[11px] font-bold text-[#1cb0f6]/70 uppercase tracking-wider mb-3 text-left">
            {getSubName(currentQuestion, lang)}
          </div>
        )}

        {/* Translation indicator */}
        {isTranslating && (
          <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold text-[#ff9600] mb-3">
            <div className="w-3 h-3 border-2 border-[#ff9600] border-t-transparent rounded-full animate-spin" />
            {lang === 'it' ? 'Traduzione in corso...' : 
              translationProgress 
                ? `Traduciendo al español... (${translationProgress.done}/${translationProgress.total})`
                : 'Traduciendo al español...'}
          </div>
        )}
        {/* Show badge when current question is in Italian but translation is not yet available */}
        {lang === 'es' && !currentQuestion.text_es && !isTranslating && (
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-[#afafaf] mb-3">
            <span className="text-[9px] bg-[#e8f4ff] dark:bg-[#252540] text-[#1cb0f6] px-1.5 py-0.5 rounded-full font-black">IT</span>
            {lang === 'es' ? 'Pregunta en italiano (traducción pendiente)' : 'Domanda in italiano'}
          </div>
        )}

        {/* Question card - glass morphism */}
        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 sm:p-6 shadow-[0_3px_0_#e0e8f0] dark:shadow-[0_3px_0_#333] mb-5 text-left">
          {/* Sign image(s) */}
          {hasImage(currentQuestion) && (
            <div className="flex justify-center gap-3 mb-4">
              {getQuestionImages(currentQuestion).map((src, idx) => (
                <div
                  key={idx}
                  className="relative bg-white dark:bg-[#1a1a2e] rounded-2xl border-2 border-[#1cb0f6]/30 shadow-lg overflow-hidden"
                  style={{ maxWidth: idx === 0 && getQuestionImages(currentQuestion).length > 1 ? '180px' : '240px' }}
                >
                  <img
                    src={src}
                    alt={lang === 'it' ? 'Segnale raffigurato' : 'Señal raffigurata'}
                    className="w-full h-auto object-contain"
                    style={{ maxHeight: '200px' }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  {/* Image badge */}
                  <div className="absolute top-1.5 left-1.5 bg-[#1cb0f6] text-white text-[8px] font-black px-1.5 py-0.5 rounded-full border border-white/30 shadow-sm">
                    {lang === 'it' ? 'FIG.' : 'FIG.'}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="text-base sm:text-lg font-extrabold leading-relaxed text-[#3c3c3c] dark:text-[#e0e0e0] mb-6 sm:mb-8">
            {getQuestionText(currentQuestion, lang)}
          </div>

          {/* Vero / Falso buttons */}
          <div className="flex gap-3 sm:gap-4">
            {/* VERO button */}
            <button
              onClick={() => !q.answered && selectAnswer(true)}
              disabled={q.answered}
              className={`flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-4 sm:py-5 border-2 rounded-2xl font-black text-base sm:text-lg transition-all active:translate-y-1 active:shadow-none ${
                q.answered
                  ? currentQuestion.answer === true
                    ? 'border-[#a8e6c0] bg-[#e2f8ec] dark:bg-[#1a3020] shadow-[0_3px_0_#a8e6c0] dark:shadow-[0_3px_0_#2d6b30] text-[#257a00]'
                    : q.selected === true
                    ? 'border-[#f5c0c0] bg-[#ffeded] dark:bg-[#3a1a1a] shadow-[0_3px_0_#f5c0c0] dark:shadow-[0_3px_0_#8b1a1a] text-[#ea2b2b]'
                    : 'border-[#e5e5e5] dark:border-[#333] bg-white/50 dark:bg-[#1a1a2e]/50 text-[#afafaf]'
                  : q.selected === true
                  ? 'border-[#bce6f9] bg-[#f0fafb] dark:bg-[#1a2a3e] shadow-[0_3px_0_#bce6f9] dark:shadow-[0_3px_0_#1a3a4e] text-[#1cb0f6] scale-105'
                  : 'border-[#58cc02] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#46a302] dark:shadow-[0_3px_0_#2d6b30] text-[#58cc02] cursor-pointer hover:bg-[#e2f8ec] dark:hover:bg-[#1a3020] hover:scale-105'
              } ${q.answered ? 'cursor-default' : ''}`}
            >
              <span className="text-xl sm:text-2xl">✓</span>
              <span>{lang === 'it' ? 'VERO' : 'VERDADERO'}</span>
            </button>

            {/* FALSO button */}
            <button
              onClick={() => !q.answered && selectAnswer(false)}
              disabled={q.answered}
              className={`flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-4 sm:py-5 border-2 rounded-2xl font-black text-base sm:text-lg transition-all active:translate-y-1 active:shadow-none ${
                q.answered
                  ? currentQuestion.answer === false
                    ? 'border-[#a8e6c0] bg-[#e2f8ec] dark:bg-[#1a3020] shadow-[0_3px_0_#a8e6c0] dark:shadow-[0_3px_0_#2d6b30] text-[#257a00]'
                    : q.selected === false
                    ? 'border-[#f5c0c0] bg-[#ffeded] dark:bg-[#3a1a1a] shadow-[0_3px_0_#f5c0c0] dark:shadow-[0_3px_0_#8b1a1a] text-[#ea2b2b]'
                    : 'border-[#e5e5e5] dark:border-[#333] bg-white/50 dark:bg-[#1a1a2e]/50 text-[#afafaf]'
                  : q.selected === false
                  ? 'border-[#bce6f9] bg-[#f0fafb] dark:bg-[#1a2a3e] shadow-[0_3px_0_#bce6f9] dark:shadow-[0_3px_0_#1a3a4e] text-[#1cb0f6] scale-105'
                  : 'border-[#ff4b4b] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#e53e3e] dark:shadow-[0_3px_0_#8b1a1a] text-[#ff4b4b] cursor-pointer hover:bg-[#ffeded] dark:hover:bg-[#3a1a1a] hover:scale-105'
              } ${q.answered ? 'cursor-default' : ''}`}
            >
              <span className="text-xl sm:text-2xl">✗</span>
              <span>{lang === 'it' ? 'FALSO' : 'FALSO'}</span>
            </button>
          </div>
        </div>

        {/* Answer feedback - inline */}
        {q.answered && (
          <div className={`glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 sm:p-5 border-2 ${
            isCorrectAnswer
              ? 'border-[#a8e6c0] bg-[#e2f8ec]/50 dark:bg-[#1a3020]/50'
              : 'border-[#f5c0c0] bg-[#ffeded]/50 dark:bg-[#3a1a1a]/50'
          }`}>
            <div className="flex items-center gap-3 mb-2">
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
            {!isCorrectAnswer && (
              <div className="text-xs sm:text-sm leading-relaxed font-bold text-left text-[#2a5e00] dark:text-[#a8e6c0]">
                {lang === 'it'
                  ? `La risposta corretta è: ${correctAnswerText}`
                  : `La respuesta correcta es: ${correctAnswerText}`
                }
              </div>
            )}
            <div className="text-[10px] sm:text-[11px] font-bold text-[#afafaf] mt-1">
              {lang === 'it' ? 'Blocco' : 'Bloque'}: {currentQuestion.blocco}
            </div>
          </div>
        )}
      </div>

      {/* Bottom nav - frosted glass */}
      <div className="fixed bottom-0 left-0 right-0 glass dark:bg-[rgba(26,26,46,0.85)] border-t border-white/20 dark:border-white/5 p-3 sm:p-5 z-50 flex gap-2 sm:gap-3 items-center justify-center safe-bottom">
        <div className="max-w-[640px] w-full flex gap-2 sm:gap-3 items-center">
          <button
            onClick={() => currentQuestion && toggleBookmark(currentQuestion.id)}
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
