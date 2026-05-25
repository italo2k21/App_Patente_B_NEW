'use client';

import { useAppStore } from '@/lib/store';
import { CATS } from '@/lib/data/categories';
import { QUESTIONS } from '@/lib/data/questions';
import { T } from '@/lib/data/translations';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

export default function HomeScreen() {
  const { lang, setLang, setScreen, startQuiz, xp, streak, lives, progress, bookmarks } = useAppStore();

  const accuracyPct = progress.answered > 0 ? Math.round((progress.correct / progress.answered) * 100) : 0;
  const completedPct = Math.min(100, Math.round((progress.answered / progress.total) * 100));

  function startSimulation() {
    const shuffled = settings_shuffle ? [...QUESTIONS].sort(() => Math.random() - 0.5) : [...QUESTIONS];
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

  const settings_shuffle = useAppStore((s) => s.settings.shuffle);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Flag bar */}
      <div className="h-1 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0" />

      {/* Top nav */}
      <nav className="bg-white border-b-2 border-[#e5e5e5] px-5 py-3.5 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3 text-[#3c3c3c]">
          <span className="text-2xl drop-shadow-sm">🚗</span>
          <div>
            <div className="text-lg font-black tracking-tight text-[#3c3c3c]">{t('brand_title', lang)}</div>
            <div className="text-[11px] text-[#afafaf] font-bold">{t('brand_sub', lang)}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1 bg-[#f1f1f1] p-1 rounded-3xl border-2 border-[#e5e5e5]">
            <button
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-extrabold transition-all ${lang === 'it' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
              onClick={() => setLang('it')}
            >
              🇮🇹 IT
            </button>
            <button
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-extrabold transition-all ${lang === 'es' ? 'bg-white text-[#1cb0f6] shadow-sm' : 'text-[#afafaf]'}`}
              onClick={() => setLang('es')}
            >
              🇪🇸 ES
            </button>
          </div>
          <button
            className="w-[38px] h-[38px] rounded-full border-2 border-[#e5e5e5] shadow-[0_2px_0_#e5e5e5] bg-white flex items-center justify-center text-lg active:translate-y-[2px] active:shadow-none transition-all"
            onClick={() => setScreen('settings')}
          >
            ⚙️
          </button>
        </div>
      </nav>

      {/* Stats header */}
      <div className="flex justify-around items-center bg-white border-b-2 border-[#e5e5e5] py-2.5 px-4 text-sm font-extrabold">
        <div className="flex items-center gap-1.5 cursor-default">
          <span className="text-lg text-[#ff9600] animate-pulse">🔥</span>
          <span>{streak === 1 ? t('streak_day', lang).replace('{n}', '1') : t('streak_days', lang).replace('{n}', String(streak))}</span>
        </div>
        <div className="flex items-center gap-1.5 cursor-default">
          <span className="text-lg text-[#ffc800]">⭐</span>
          <span>{t('xp_count', lang).replace('{n}', String(xp))}</span>
        </div>
        <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => setScreen('gameover')}>
          <span className="text-lg text-[#ff4b4b] inline-block animate-pulse">❤️</span>
          <span>{t('hearts_count', lang).replace('{n}', String(lives)).replace('{max}', '5')}</span>
        </div>
      </div>

      {/* Hero section */}
      <div className="bg-white text-[#3c3c3c] py-8 px-5 text-center border-b-2 border-[#e5e5e5]">
        <div className="flex items-center justify-center gap-4 max-w-[480px] mx-auto mb-4 bg-[#f7f7f7] p-4 rounded-2xl border-2 border-[#e5e5e5]">
          <div className="w-[90px] h-[90px] flex-shrink-0 flex items-center justify-center text-6xl animate-bounce">
            🚗
          </div>
          <div className="bg-white border-2 border-[#e5e5e5] p-2.5 px-3.5 rounded-xl text-left text-[13px] font-bold leading-snug text-[#3c3c3c] relative flex-grow">
            {t('mascot_greeting', lang)}
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 bg-[#e5f6fd] text-[#1cb0f6] border-2 border-[#bce6f9] px-3.5 py-1.5 rounded-3xl text-[11px] font-extrabold mb-3 tracking-wider uppercase">
          {t('hero_badge', lang)}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold mb-2 leading-tight tracking-tight whitespace-pre-line">
          {t('hero_title', lang)}
        </h1>

        <p className="text-sm text-[#afafaf] leading-relaxed max-w-[380px] mx-auto mb-4 font-semibold">
          {t('hero_sub', lang)}
        </p>

        <div className="flex justify-center gap-6">
          <div className="text-center">
            <div className="text-2xl font-black">{t('hero_700plus', lang)}</div>
            <div className="text-[11px] text-[#afafaf] font-extrabold">{t('hero_questions', lang)}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black">{t('hero_13', lang)}</div>
            <div className="text-[11px] text-[#afafaf] font-extrabold">{t('hero_categories', lang)}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black">{t('hero_it_es', lang)}</div>
            <div className="text-[11px] text-[#afafaf] font-extrabold">{t('hero_languages', lang)}</div>
          </div>
        </div>
      </div>

      {/* Home body */}
      <div className="flex-1 px-5 py-5 max-w-[640px] mx-auto w-full">
        <h2 className="text-base font-black text-[#3c3c3c] tracking-wide mb-3.5 mt-6 text-left">
          {t('sec_modes', lang)}
        </h2>

        <div className="grid grid-cols-2 gap-4">
          {/* Simulazione Esame */}
          <button
            onClick={startSimulation}
            className="bg-white rounded-2xl p-5 border-2 border-[#bce6f9] shadow-[0_4px_0_#bce6f9] text-left flex flex-col min-h-[120px] active:translate-y-1 active:shadow-none transition-all relative overflow-hidden hover:bg-[#e2f5f7]"
          >
            <span className="absolute top-2 right-2 bg-[#1cb0f6] text-white text-[9px] font-black px-2 py-1 rounded-xl border border-[#1899d6]">
              {t('badge_official', lang)}
            </span>
            <div className="text-3xl mb-2 drop-shadow-sm">🎯</div>
            <div className="text-base font-black text-[#3c3c3c]">{t('mode_sim_title', lang)}</div>
            <div className="text-xs text-[#afafaf] mt-1.5 leading-snug font-bold">{t('mode_sim_desc', lang)}</div>
          </button>

          {/* Modalità Studio */}
          <button
            onClick={() => setScreen('study')}
            className="bg-white rounded-2xl p-5 border-2 border-[#e5e5e5] shadow-[0_4px_0_#e5e5e5] text-left flex flex-col min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:bg-[#f7f7f7]"
          >
            <div className="text-3xl mb-2 drop-shadow-sm">📚</div>
            <div className="text-base font-black text-[#3c3c3c]">{t('mode_study_title', lang)}</div>
            <div className="text-xs text-[#afafaf] mt-1.5 leading-snug font-bold">{t('mode_study_desc', lang)}</div>
          </button>

          {/* Quiz Tematico */}
          <button
            onClick={() => {
              const catQs = CATS.map((c) => QUESTIONS.filter((q) => q.cat === c.id));
              const firstWithQs = catQs.findIndex((qs) => qs.length > 0);
              if (firstWithQs >= 0) startThematic(CATS[firstWithQs].id);
            }}
            className="bg-white rounded-2xl p-5 border-2 border-[#e5e5e5] shadow-[0_4px_0_#e5e5e5] text-left flex flex-col min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:bg-[#f7f7f7]"
          >
            <div className="text-3xl mb-2 drop-shadow-sm">🗂️</div>
            <div className="text-base font-black text-[#3c3c3c]">{t('mode_thematic_title', lang)}</div>
            <div className="text-xs text-[#afafaf] mt-1.5 leading-snug font-bold">{t('mode_thematic_desc', lang)}</div>
          </button>

          {/* Domande Salvate */}
          <button
            onClick={startSaved}
            className="bg-white rounded-2xl p-5 border-2 border-[#e5e5e5] shadow-[0_4px_0_#e5e5e5] text-left flex flex-col min-h-[120px] active:translate-y-1 active:shadow-none transition-all hover:bg-[#f7f7f7]"
          >
            <div className="text-3xl mb-2 drop-shadow-sm">🔖</div>
            <div className="text-base font-black text-[#3c3c3c]">{t('mode_saved_title', lang)}</div>
            <div className="text-xs text-[#afafaf] mt-1.5 leading-snug font-bold">{t('mode_saved_desc', lang)}</div>
          </button>
        </div>

        {/* Category pills */}
        <h2 className="text-base font-black text-[#3c3c3c] tracking-wide mb-3.5 mt-6 text-left">
          {t('sec_categories', lang)}
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-2.5 scrollbar-none">
          {CATS.map((cat) => (
            <button
              key={cat.id}
              onClick={() => startThematic(cat.id)}
              className="flex-shrink-0 border-2 border-[#e5e5e5] bg-white px-4 py-2 rounded-3xl text-[13px] font-extrabold cursor-pointer transition-all text-[#3c3c3c] whitespace-nowrap shadow-[0_2px_0_#e5e5e5] active:translate-y-0.5 active:shadow-none hover:bg-[#f7f7f7]"
            >
              {cat.icon} {lang === 'it' ? cat.it : cat.es}
            </button>
          ))}
        </div>

        {/* Progress */}
        <h2 className="text-base font-black text-[#3c3c3c] tracking-wide mb-3.5 mt-6 text-left">
          {t('sec_progress', lang)}
        </h2>

        <div className="bg-white rounded-2xl p-4 border-2 border-[#e5e5e5] mb-3 shadow-[0_2px_0_#e5e5e5]">
          <div className="text-[13px] text-[#4b4b4b] mb-2 font-extrabold text-left">{t('prog_completed', lang)}</div>
          <div className="h-4 bg-[#e5e5e5] rounded-xl overflow-hidden relative">
            <div
              className="h-full rounded-xl transition-all duration-700"
              style={{
                width: `${completedPct}%`,
                background: 'linear-gradient(180deg, #58cc02 0%, #46a302 100%)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-[#afafaf] font-extrabold">
            <span>{progress.answered}</span>
            <span>{progress.total}+</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border-2 border-[#e5e5e5] mb-3 shadow-[0_2px_0_#e5e5e5]">
          <div className="text-[13px] text-[#4b4b4b] mb-2 font-extrabold text-left">{t('prog_accuracy', lang)}</div>
          <div className="h-4 bg-[#e5e5e5] rounded-xl overflow-hidden relative">
            <div
              className="h-full rounded-xl transition-all duration-700"
              style={{
                width: `${accuracyPct}%`,
                background: 'linear-gradient(90deg, #ff4b4b, #ffc800)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-[#afafaf] font-extrabold">
            <span>{accuracyPct}%</span>
            <span>{t('prog_accuracy_label', lang)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-6 text-xs text-[#afafaf] opacity-80 font-bold leading-relaxed whitespace-pre-line">
          {t('law_footer', lang)}
        </div>
      </div>
    </div>
  );
}
