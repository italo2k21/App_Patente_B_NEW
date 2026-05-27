'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useAppStore } from '@/lib/store';
import HomeScreen from '@/components/quiz/HomeScreen';
import QuizScreen from '@/components/quiz/QuizScreen';
import ResultsScreen from '@/components/quiz/ResultsScreen';
import StudyScreen from '@/components/quiz/StudyScreen';
import DictionaryScreen from '@/components/quiz/DictionaryScreen';
import { SettingsScreen, GameOverScreen } from '@/components/quiz/SettingsScreen';
import AuthScreen from '@/components/quiz/AuthScreen';
import ProfileScreen from '@/components/quiz/ProfileScreen';

// TourGuide uses document.querySelector, window.addEventListener, getBoundingClientRect, etc.
// It MUST be loaded client-only to prevent SSR crashes.
const TourGuide = dynamic(() => import('@/components/quiz/TourGuide'), { ssr: false });

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-[#1cb0f6] to-[#1899d6] dark:from-[#0a1628] dark:to-[#0f0f1a]">
      <div className="text-6xl mb-4 animate-float">🚗</div>
      <div className="text-xl font-black text-white mb-2">Quiz Patente B</div>
      <div className="text-sm text-white/70 font-bold">Caricamento...</div>
      <div className="mt-4 flex gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-[#009246] animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2.5 h-2.5 rounded-full bg-white animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2.5 h-2.5 rounded-full bg-[#CE2B37] animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}

export default function Home() {
  const screen = useAppStore((s) => s.screen);
  const hasHydrated = useAppStore((s) => s._hasHydrated);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const isLoadingAuth = useAppStore((s) => s.isLoadingAuth);
  const token = useAppStore((s) => s.token);
  const setUser = useAppStore((s) => s.setUser);
  const setIsLoadingAuth = useAppStore((s) => s.setIsLoadingAuth);
  const loadFromServer = useAppStore((s) => s.loadFromServer);
  const logout = useAppStore((s) => s.logout);

  // Verify token on app load
  useEffect(() => {
    if (!hasHydrated) return;

    async function verifyAuth() {
      if (token) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user, token);
            await loadFromServer();
          } else {
            // Token invalid, clear auth
            logout();
          }
        } catch {
          // Network error - keep token, try later
          setIsLoadingAuth(false);
        }
      } else {
        // No token, show login/home
        setIsLoadingAuth(false);
      }
    }

    verifyAuth();
  }, [hasHydrated, token, setUser, setIsLoadingAuth, loadFromServer, logout]);

  // Don't render app screens until Zustand has rehydrated from localStorage
  if (!hasHydrated) {
    return <LoadingScreen />;
  }

  // Show loading while verifying auth
  if (isLoadingAuth && token) {
    return <LoadingScreen />;
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18]">
      {screen === 'login' && <AuthScreen />}
      {screen === 'profile' && <ProfileScreen />}
      {screen === 'home' && <HomeScreen />}
      {screen === 'quiz' && <QuizScreen />}
      {screen === 'results' && <ResultsScreen />}
      {screen === 'study' && <StudyScreen />}
      {screen === 'dictionary' && <DictionaryScreen />}
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'gameover' && <GameOverScreen />}
      <TourGuide />
    </main>
  );
}
