'use client';

import { useAppStore } from '@/lib/store';
import { T } from '@/lib/data/translations';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

export function SettingsScreen() {
  const { lang, setScreen, settings, toggleSetting, resetProgress, isAuthenticated, user, logout } = useAppStore();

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
          ← <span>{t('quiz_back', lang)}</span>
        </button>
        <div className="text-sm sm:text-lg font-black text-white">{t('settings_title', lang)}</div>
        <div className="w-12" />
      </nav>

      <div className="flex-1 bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18] px-4 sm:px-5 py-4 sm:py-5 max-w-[640px] mx-auto w-full">
        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 px-4 sm:px-5 mb-4 shadow-sm">
          {[
            { key: 'timer' as const, title: t('settings_timer', lang), desc: t('settings_timer_desc', lang) },
            { key: 'explanations' as const, title: t('settings_explanations', lang), desc: t('settings_explanations_desc', lang) },
            { key: 'vibration' as const, title: t('settings_vibration', lang), desc: t('settings_vibration_desc', lang) },
            { key: 'shuffle' as const, title: t('settings_shuffle', lang), desc: t('settings_shuffle_desc', lang) },
          ].map((item, i) => (
            <div key={item.key} className={`flex items-center justify-between py-3 ${i < 3 ? 'border-b border-[#e0e8f0] dark:border-[#333]' : ''}`}>
              <div>
                <div className="text-[13px] sm:text-[15px] font-extrabold text-[#1a1a2e] dark:text-[#e0e0e0] text-left">{item.title}</div>
                <div className="text-[10px] sm:text-xs text-[#afafaf] mt-0.5 font-bold text-left">{item.desc}</div>
              </div>
              <button
                onClick={() => toggleSetting(item.key)}
                className={`w-[46px] sm:w-[50px] h-[26px] sm:h-[28px] rounded-2xl cursor-pointer relative transition-colors flex-shrink-0 border-2 ${
                  settings[item.key] ? 'bg-[#58cc02] border-[#46a302]' : 'bg-[#e5e5e5] dark:bg-[#333] border-[#e5e5e5] dark:border-[#333]'
                }`}
              >
                <span
                  className={`absolute top-[2px] w-[18px] sm:w-[20px] h-[18px] sm:h-[20px] bg-white rounded-full transition-all shadow-md ${
                    settings[item.key] ? 'left-[22px] sm:left-[24px]' : 'left-[2px]'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            if (confirm(t('settings_reset_confirm', lang))) {
              resetProgress();
            }
          }}
          className="w-full inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#ea2b2b] bg-[#ff4b4b] shadow-[0_3px_0_#ea2b2b] text-white active:translate-y-1 active:shadow-none"
        >
          {t('settings_reset', lang)}
        </button>

        {/* Auth section */}
        <div className="mt-4">
          {isAuthenticated && user ? (
            <button
              onClick={() => {
                if (confirm(t('settings_logout_confirm', lang))) {
                  logout();
                }
              }}
              className="w-full inline-flex items-center justify-center gap-2 font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#e5e5e5] dark:shadow-[0_3px_0_#333] text-[#3c3c3c] dark:text-[#e0e0e0] active:translate-y-1 active:shadow-none"
            >
              {t('settings_logout', lang)}
            </button>
          ) : (
            <button
              onClick={() => setScreen('login')}
              className="w-full inline-flex items-center justify-center gap-2 font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#1cb0f6] bg-[#1cb0f6] shadow-[0_3px_0_#1899d6] text-white active:translate-y-1 active:shadow-none"
            >
              {t('settings_login', lang)}
            </button>
          )}
        </div>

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

export function GameOverScreen() {
  const { lang, setScreen, gainHeart, lives } = useAppStore();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-[#fff3f3] via-[#f0f4f8] to-white dark:from-[#0f0f1a] dark:to-[#0a0a18] p-5 sm:p-6 text-center">
      <div className="text-[100px] sm:text-[160px] mb-4 sm:mb-6 animate-float">😢</div>
      <h1 className="text-2xl sm:text-3xl font-black text-[#ff4b4b] mb-2 sm:mb-3">{t('gameover_title', lang)}</h1>
      <p className="text-[13px] sm:text-[15px] text-[#afafaf] mb-6 sm:mb-8 font-bold max-w-[380px] leading-relaxed">
        {t('gameover_sub', lang)}
      </p>
      <div className="flex flex-col gap-2.5 sm:gap-3 w-full max-w-[320px]">
        <button
          onClick={() => {
            gainHeart();
            if (lives + 1 > 0) setScreen('home');
          }}
          className="w-full inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#46a302] bg-[#58cc02] shadow-[0_3px_0_#46a302] text-white active:translate-y-1 active:shadow-none"
        >
          {t('gameover_practice', lang)}
        </button>
        <button
          onClick={() => setScreen('home')}
          className="w-full inline-flex items-center justify-center font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#e5e5e5] dark:border-[#333] bg-white dark:bg-[#1a1a2e] shadow-[0_3px_0_#e5e5e5] dark:shadow-[0_3px_0_#333] text-[#3c3c3c] dark:text-[#e0e0e0] active:translate-y-1 active:shadow-none"
        >
          {t('gameover_home', lang)}
        </button>
      </div>
    </div>
  );
}
