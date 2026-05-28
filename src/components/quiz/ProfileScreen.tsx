'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { T } from '@/lib/data/translations';
import { Loader2, LogOut, Pencil, Check, X, Trophy, Flame, Target, BookOpen, BarChart3 } from 'lucide-react';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

interface QuizHistoryEntry {
  id: string;
  mode: string;
  totalQuestions: number;
  correctAnswers: number;
  errors: number;
  timeTaken: number;
  passed: boolean;
  completedAt: string;
}

export default function ProfileScreen() {
  const { lang, setScreen, user, token, logout, xp, streak, progress, learnedSigns, syncToServer } = useAppStore();
  const [history, setHistory] = useState<QuizHistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [editName, setEditName] = useState(user?.displayName || '');
  const [savingName, setSavingName] = useState(false);
  const [memberSince, setMemberSince] = useState('');

  useEffect(() => {
    if (token) {
      loadHistory();
      loadMemberSince();
    }
  }, [token]);

  async function loadHistory() {
    try {
      const res = await fetch('/api/quiz-history', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
      }
    } catch {
      // Silent fail
    } finally {
      setLoadingHistory(false);
    }
  }

  async function loadMemberSince() {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user?.createdAt) {
          const date = new Date(data.user.createdAt);
          setMemberSince(date.toLocaleDateString(lang === 'it' ? 'it-IT' : 'es-ES', {
            year: 'numeric', month: 'long', day: 'numeric',
          }));
        }
      }
    } catch {
      // Silent fail
    }
  }

  async function handleSaveName() {
    if (!token) return;
    setSavingName(true);
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        // We'll just update the local state for simplicity
        // In a full implementation, we'd have a PATCH endpoint
        useAppStore.setState((s) => ({
          user: s.user ? { ...s.user, displayName: editName || s.user.username } : s.user,
        }));
        setEditingName(false);
        await syncToServer();
      }
    } catch {
      // Silent fail
    } finally {
      setSavingName(false);
    }
  }

  function handleLogout() {
    logout();
    setScreen('home');
  }

  const displayName = user?.displayName || user?.username || '';
  const initial = displayName.charAt(0).toUpperCase();
  const accuracyPct = progress.answered > 0 ? Math.round((progress.correct / progress.answered) * 100) : 0;
  const readinessPct = Math.min(100, Math.round((progress.answered / progress.total) * 100));

  function getModeLabel(mode: string): string {
    switch (mode) {
      case 'simulation': return t('profile_mode_exam', lang);
      case 'practice': return t('profile_mode_practice', lang);
      case 'study': return t('profile_mode_study', lang);
      case 'thematic': return t('profile_mode_practice', lang);
      case 'saved': return t('profile_mode_study', lang);
      default: return mode;
    }
  }

  function getTimeAgo(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return t('profile_today', lang);
    if (diffDays === 1) return t('profile_yesterday', lang);
    return t('profile_days_ago', lang).replace('{n}', String(diffDays));
  }

  // Generate avatar color from username
  const avatarColors = [
    'from-[#1cb0f6] to-[#1899d6]',
    'from-[#009246] to-[#58cc02]',
    'from-[#ff9600] to-[#ffc800]',
    'from-[#CE2B37] to-[#ff4b4b]',
    'from-[#9c27b0] to-[#ce93d8]',
  ];
  const colorIndex = user?.username ? user.username.charCodeAt(0) % avatarColors.length : 0;
  const avatarGradient = avatarColors[colorIndex];

  return (
    <div className="flex flex-col min-h-screen">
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
        <div className="text-sm sm:text-lg font-black text-white">{t('profile_title', lang)}</div>
        <div className="w-12" />
      </nav>

      <div className="flex-1 bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18] px-4 sm:px-5 py-5 max-w-[640px] mx-auto w-full">
        {/* Profile Header */}
        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-5 sm:p-6 mb-4 shadow-sm text-center">
          {/* Avatar */}
          <div className={`w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white text-3xl sm:text-4xl font-black shadow-lg border-4 border-white dark:border-[#1a1a2e]`}>
            {initial}
          </div>

          {/* Display Name */}
          {editingName ? (
            <div className="flex items-center justify-center gap-2 mb-1">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-9 px-3 rounded-xl border-2 border-[#1cb0f6] bg-white dark:bg-[#0f0f1a] text-[#1a1a2e] dark:text-[#e0e0e0] text-sm font-bold focus:outline-none w-40"
                autoFocus
              />
              <button
                onClick={handleSaveName}
                disabled={savingName}
                className="w-9 h-9 rounded-xl bg-[#58cc02] flex items-center justify-center text-white border-2 border-[#46a302]"
              >
                {savingName ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setEditingName(false)}
                className="w-9 h-9 rounded-xl bg-[#ff4b4b] flex items-center justify-center text-white border-2 border-[#ea2b2b]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 mb-1">
              <h2 className="text-xl sm:text-2xl font-black text-[#1a1a2e] dark:text-[#e0e0e0]">
                {displayName}
              </h2>
              <button
                onClick={() => { setEditName(displayName); setEditingName(true); }}
                className="w-7 h-7 rounded-lg bg-[#1cb0f6]/10 flex items-center justify-center text-[#1cb0f6] hover:bg-[#1cb0f6]/20 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <p className="text-[12px] text-[#afafaf] font-bold">@{user?.username}</p>
          {memberSince && (
            <p className="text-[11px] text-[#afafaf] font-bold mt-1">
              {t('profile_member_since', lang)}: {memberSince}
            </p>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          {/* XP */}
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3.5 sm:p-4 text-center shadow-sm">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-[#ffc800] to-[#ff9600] flex items-center justify-center">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#ffc800]">{xp}</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('profile_total_xp', lang)}</div>
          </div>

          {/* Streak */}
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3.5 sm:p-4 text-center shadow-sm">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-[#ff9600] to-[#ff4b4b] flex items-center justify-center">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#ff9600]">{streak}</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('profile_streak', lang)}</div>
          </div>

          {/* Pass Rate */}
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3.5 sm:p-4 text-center shadow-sm">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-[#1cb0f6] to-[#1899d6] flex items-center justify-center">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#1cb0f6]">{accuracyPct}%</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('profile_pass_rate', lang)}</div>
          </div>

          {/* Signs Learned */}
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3.5 sm:p-4 text-center shadow-sm">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-[#58cc02] to-[#009246] flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#58cc02]">{learnedSigns.length}</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('profile_signs_learned', lang)}</div>
          </div>

          {/* Quizzes Completed */}
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3.5 sm:p-4 text-center shadow-sm">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-[#9c27b0] to-[#ce93d8] flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#9c27b0]">{history.length}</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('profile_quizzes_completed', lang)}</div>
          </div>

          {/* Exam Readiness */}
          <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-3.5 sm:p-4 text-center shadow-sm">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-[#CE2B37] to-[#ff6b6b] flex items-center justify-center">
              <span className="text-lg">🎯</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#CE2B37]">{readinessPct}%</div>
            <div className="text-[10px] sm:text-[11px] text-[#afafaf] font-extrabold">{t('profile_exam_readiness', lang)}</div>
          </div>
        </div>

        {/* Exam Readiness Progress Bar */}
        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 mb-4 shadow-sm">
          <div className="text-[12px] sm:text-[13px] text-[#4b4b4b] dark:text-[#ccc] mb-2 font-extrabold text-left">
            {t('profile_exam_readiness', lang)}
          </div>
          <div className="h-4 bg-[#e5e5e5] dark:bg-[#333] rounded-xl overflow-hidden relative">
            <div
              className="h-full rounded-xl transition-all duration-700"
              style={{
                width: `${readinessPct}%`,
                backgroundImage: readinessPct >= 80
                  ? 'linear-gradient(180deg, #58cc02 0%, #46a302 100%)'
                  : readinessPct >= 50
                    ? 'linear-gradient(180deg, #1cb0f6 0%, #1899d6 100%)'
                    : 'linear-gradient(180deg, #ff9600 0%, #e68500 100%)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] sm:text-xs text-[#afafaf] font-extrabold">
            <span>{progress.answered}/{progress.total}</span>
            <span>{readinessPct}%</span>
          </div>
        </div>

        {/* Recent Quiz History */}
        <div className="glass dark:bg-[rgba(26,26,46,0.75)] rounded-2xl p-4 mb-4 shadow-sm">
          <div className="text-[12px] sm:text-[13px] text-[#4b4b4b] dark:text-[#ccc] mb-3 font-extrabold text-left flex items-center gap-2">
            <span className="w-1 h-5 bg-gradient-to-b from-[#009246] via-white to-[#CE2B37] rounded-full" />
            {t('profile_recent_quizzes', lang)}
          </div>

          {loadingHistory ? (
            <div className="flex justify-center py-6">
              <Loader2 className="w-6 h-6 text-[#1cb0f6] animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-3xl mb-2">📝</div>
              <p className="text-[12px] text-[#afafaf] font-bold">{t('profile_no_history', lang)}</p>
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
              {history.slice(0, 10).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#f8f9fa] dark:bg-[#0f0f1a] border border-[#e0e8f0] dark:border-[#333]"
                >
                  {/* Pass/Fail indicator */}
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    entry.passed
                      ? 'bg-[#e2f8ec] dark:bg-[#1a3020] text-[#58cc02]'
                      : 'bg-[#ffeded] dark:bg-[#3a1a1a] text-[#ff4b4b]'
                  }`}>
                    {entry.passed ? '✓' : '✗'}
                  </div>

                  {/* Quiz info */}
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-[12px] font-extrabold text-[#1a1a2e] dark:text-[#e0e0e0]">
                      {getModeLabel(entry.mode)}
                    </div>
                    <div className="text-[10px] text-[#afafaf] font-bold">
                      {entry.correctAnswers}/{entry.totalQuestions} · {getTimeAgo(entry.completedAt)}
                    </div>
                  </div>

                  {/* Score */}
                  <div className={`text-[13px] font-black flex-shrink-0 ${
                    entry.passed ? 'text-[#58cc02]' : 'text-[#ff4b4b]'
                  }`}>
                    {Math.round((entry.correctAnswers / entry.totalQuestions) * 100)}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full inline-flex items-center justify-center gap-2 font-black uppercase rounded-2xl py-3 sm:py-3.5 px-4 sm:px-5 text-[13px] sm:text-[15px] transition-all border-2 border-[#ea2b2b] bg-[#ff4b4b] shadow-[0_3px_0_#ea2b2b] text-white active:translate-y-1 active:shadow-none"
        >
          <LogOut className="w-4 h-4" />
          {t('profile_logout', lang)}
        </button>

        {/* Footer */}
        <div className="text-center pt-4 pb-6">
          <div className="h-0.5 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] mx-auto mb-3 max-w-[200px] rounded-full" />
          <div className="text-[10px] sm:text-xs text-[#afafaf] opacity-80 font-bold leading-relaxed whitespace-pre-line">
            {t('law_footer', lang)}
          </div>
        </div>
      </div>
    </div>
  );
}
