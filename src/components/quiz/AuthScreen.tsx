'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { T } from '@/lib/data/translations';
import { Loader2, Eye, EyeOff, Car } from 'lucide-react';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

export default function AuthScreen() {
  const { lang, setScreen, setUser, loadFromServer } = useAppStore();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Login form
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!loginUsername || !loginPassword) {
      setError(lang === 'it' ? 'Compila tutti i campi' : 'Completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === 'Invalid credentials') {
          setError(t('auth_invalid_credentials', lang));
        } else {
          setError(data.error || 'Error');
        }
        return;
      }

      setUser(data.user, data.token);
      await loadFromServer();
      setScreen('home');
    } catch {
      setError(lang === 'it' ? 'Errore di connessione' : 'Error de conexión');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!regUsername || !regPassword) {
      setError(lang === 'it' ? 'Compila tutti i campi' : 'Completa todos los campos');
      return;
    }
    if (regUsername.length < 3) {
      setError(t('auth_username_short', lang));
      return;
    }
    if (regPassword.length < 6) {
      setError(t('auth_password_short', lang));
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError(t('auth_password_mismatch', lang));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: regUsername,
          password: regPassword,
          email: regEmail || undefined,
          displayName: regDisplayName || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error?.includes('already taken') || data.error?.includes('unique')) {
          setError(t('auth_username_taken', lang));
        } else {
          setError(data.error || 'Error');
        }
        return;
      }

      setUser(data.user, data.token);
      await loadFromServer();
      setScreen('home');
    } catch {
      setError(lang === 'it' ? 'Errore di connessione' : 'Error de conexión');
    } finally {
      setLoading(false);
    }
  }

  function handleGuest() {
    setScreen('home');
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18]">
      {/* Italian Flag Bar */}
      <div className="h-3 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] flex-shrink-0 relative">
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c9a84c] via-[#f0d678] to-[#c9a84c]" />
      </div>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-[#1cb0f6] via-[#1899d6] to-[#009246] dark:from-[#0a1628] dark:via-[#1a1a2e] dark:to-[#0a1628] text-white py-10 sm:py-14 px-4 text-center overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 left-0 w-40 h-40 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-60 h-60 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-[#CE2B37]/10 rounded-full" />

        {/* Logo */}
        <div className="relative z-10">
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 bg-white/20 backdrop-blur rounded-full flex items-center justify-center border-2 border-white/30">
            <Car className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mb-1">
            Quiz Patente B
          </h1>
          <p className="text-sm sm:text-base text-white/80 font-bold">
            {tab === 'login' ? t('auth_subtitle', lang) : t('auth_register_subtitle', lang)}
          </p>
        </div>
      </div>

      {/* Auth Form Card */}
      <div className="flex-1 px-4 sm:px-5 -mt-4 relative z-10 max-w-[460px] mx-auto w-full">
        <div className="glass dark:bg-[rgba(26,26,46,0.9)] rounded-2xl shadow-xl border border-white/30 dark:border-[#333] overflow-hidden">
          {/* Tab Selector - Italian colors */}
          <div className="flex">
            <button
              onClick={() => { setTab('login'); setError(''); }}
              className={`flex-1 py-3.5 text-sm font-extrabold transition-all relative ${
                tab === 'login'
                  ? 'text-[#1cb0f6] dark:text-[#1cb0f6] bg-white dark:bg-[#1a1a2e]'
                  : 'text-[#777] dark:text-[#888] bg-[#f5f5f5] dark:bg-[#0f0f1a] hover:bg-[#eee] dark:hover:bg-[#1a1a2e]'
              }`}
            >
              {t('auth_login', lang)}
              {tab === 'login' && (
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#009246] via-[#1cb0f6] to-[#CE2B37]" />
              )}
            </button>
            <button
              onClick={() => { setTab('register'); setError(''); }}
              className={`flex-1 py-3.5 text-sm font-extrabold transition-all relative ${
                tab === 'register'
                  ? 'text-[#1cb0f6] dark:text-[#1cb0f6] bg-white dark:bg-[#1a1a2e]'
                  : 'text-[#777] dark:text-[#888] bg-[#f5f5f5] dark:bg-[#0f0f1a] hover:bg-[#eee] dark:hover:bg-[#1a1a2e]'
              }`}
            >
              {t('auth_register', lang)}
              {tab === 'register' && (
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#009246] via-[#1cb0f6] to-[#CE2B37]" />
              )}
            </button>
          </div>

          {/* Form Content */}
          <div className="p-5 sm:p-6">
            {/* Error Message */}
            {error && (
              <div className="mb-4 bg-[#ffeded] dark:bg-[#3a1a1a] border-2 border-[#ff4b4b] rounded-xl p-3 text-center">
                <p className="text-[13px] font-bold text-[#ff4b4b]">{error}</p>
              </div>
            )}

            {tab === 'login' ? (
              /* Login Form */
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[12px] font-extrabold text-[#4b4b4b] dark:text-[#ccc] mb-1.5 text-left">
                    {t('auth_username', lang)}
                  </label>
                  <input
                    type="text"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border-2 border-[#e0e8f0] dark:border-[#333] bg-white dark:bg-[#0f0f1a] text-[#1a1a2e] dark:text-[#e0e0e0] text-sm font-bold focus:border-[#1cb0f6] focus:outline-none transition-colors"
                    placeholder={lang === 'it' ? 'Inserisci nome utente' : 'Ingresa nombre de usuario'}
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-extrabold text-[#4b4b4b] dark:text-[#ccc] mb-1.5 text-left">
                    {t('auth_password', lang)}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full h-11 px-4 pr-11 rounded-xl border-2 border-[#e0e8f0] dark:border-[#333] bg-white dark:bg-[#0f0f1a] text-[#1a1a2e] dark:text-[#e0e0e0] text-sm font-bold focus:border-[#1cb0f6] focus:outline-none transition-colors"
                      placeholder={lang === 'it' ? 'Inserisci password' : 'Ingresa contraseña'}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#afafaf] hover:text-[#1cb0f6] transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#1cb0f6] to-[#1899d6] text-white font-black text-[15px] uppercase tracking-wide shadow-[0_4px_0_#1899d6] active:translate-y-1 active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 border-2 border-[#1899d6]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {t('auth_logging_in', lang)}
                    </>
                  ) : (
                    t('auth_login_btn', lang)
                  )}
                </button>

                <p className="text-center text-[12px] text-[#afafaf] font-bold">
                  {t('auth_no_account', lang)}{' '}
                  <button
                    type="button"
                    onClick={() => { setTab('register'); setError(''); }}
                    className="text-[#1cb0f6] font-extrabold hover:underline"
                  >
                    {t('auth_register_btn', lang)}
                  </button>
                </p>
              </form>
            ) : (
              /* Register Form */
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="block text-[12px] font-extrabold text-[#4b4b4b] dark:text-[#ccc] mb-1.5 text-left">
                    {t('auth_username', lang)} *
                  </label>
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border-2 border-[#e0e8f0] dark:border-[#333] bg-white dark:bg-[#0f0f1a] text-[#1a1a2e] dark:text-[#e0e0e0] text-sm font-bold focus:border-[#009246] focus:outline-none transition-colors"
                    placeholder={lang === 'it' ? 'Scegli un nome utente' : 'Elige un nombre de usuario'}
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-extrabold text-[#4b4b4b] dark:text-[#ccc] mb-1.5 text-left">
                    {t('auth_email', lang)}
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border-2 border-[#e0e8f0] dark:border-[#333] bg-white dark:bg-[#0f0f1a] text-[#1a1a2e] dark:text-[#e0e0e0] text-sm font-bold focus:border-[#009246] focus:outline-none transition-colors"
                    placeholder="email@esempio.com"
                    autoComplete="email"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-extrabold text-[#4b4b4b] dark:text-[#ccc] mb-1.5 text-left">
                    {t('auth_display_name', lang)}
                  </label>
                  <input
                    type="text"
                    value={regDisplayName}
                    onChange={(e) => setRegDisplayName(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border-2 border-[#e0e8f0] dark:border-[#333] bg-white dark:bg-[#0f0f1a] text-[#1a1a2e] dark:text-[#e0e0e0] text-sm font-bold focus:border-[#009246] focus:outline-none transition-colors"
                    placeholder={lang === 'it' ? 'Il tuo nome' : 'Tu nombre'}
                    autoComplete="name"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-extrabold text-[#4b4b4b] dark:text-[#ccc] mb-1.5 text-left">
                    {t('auth_password', lang)} *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full h-11 px-4 pr-11 rounded-xl border-2 border-[#e0e8f0] dark:border-[#333] bg-white dark:bg-[#0f0f1a] text-[#1a1a2e] dark:text-[#e0e0e0] text-sm font-bold focus:border-[#009246] focus:outline-none transition-colors"
                      placeholder={lang === 'it' ? 'Minimo 6 caratteri' : 'Mínimo 6 caracteres'}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#afafaf] hover:text-[#009246] transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-extrabold text-[#4b4b4b] dark:text-[#ccc] mb-1.5 text-left">
                    {t('auth_confirm_password', lang)} *
                  </label>
                  <input
                    type="password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border-2 border-[#e0e8f0] dark:border-[#333] bg-white dark:bg-[#0f0f1a] text-[#1a1a2e] dark:text-[#e0e0e0] text-sm font-bold focus:border-[#009246] focus:outline-none transition-colors"
                    placeholder={lang === 'it' ? 'Ripeti la password' : 'Repite la contraseña'}
                    autoComplete="new-password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#009246] to-[#58cc02] text-white font-black text-[15px] uppercase tracking-wide shadow-[0_4px_0_#46a302] active:translate-y-1 active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 border-2 border-[#46a302]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {t('auth_registering', lang)}
                    </>
                  ) : (
                    t('auth_register_btn', lang)
                  )}
                </button>

                <p className="text-center text-[12px] text-[#afafaf] font-bold">
                  {t('auth_has_account', lang)}{' '}
                  <button
                    type="button"
                    onClick={() => { setTab('login'); setError(''); }}
                    className="text-[#1cb0f6] font-extrabold hover:underline"
                  >
                    {t('auth_login_btn', lang)}
                  </button>
                </p>
              </form>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-[#e0e8f0] dark:bg-[#333]" />
              <span className="text-[11px] text-[#afafaf] font-bold uppercase">{t('auth_or', lang)}</span>
              <div className="flex-1 h-px bg-[#e0e8f0] dark:bg-[#333]" />
            </div>

            {/* Guest Access */}
            <button
              onClick={handleGuest}
              className="w-full h-11 rounded-2xl border-2 border-[#e0e8f0] dark:border-[#333] bg-white dark:bg-[#1a1a2e] text-[#4b4b4b] dark:text-[#ccc] font-extrabold text-[13px] shadow-[0_3px_0_#e0e8f0] dark:shadow-[0_3px_0_#333] active:translate-y-1 active:shadow-none transition-all hover:bg-[#f5f5f5] dark:hover:bg-[#252540]"
            >
              {t('auth_guest', lang)}
            </button>
            <p className="text-center text-[10px] text-[#afafaf] font-bold mt-1.5">
              {t('auth_guest_desc', lang)}
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-4 px-4">
        <div className="h-0.5 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] mx-auto mb-3 max-w-[200px] rounded-full" />
        <div className="text-[10px] sm:text-xs text-[#afafaf] opacity-80 font-bold leading-relaxed">
          {t('law_footer', lang)}
        </div>
      </div>
    </div>
  );
}
