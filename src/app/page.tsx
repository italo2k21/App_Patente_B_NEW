'use client';

import { useAppStore } from '@/lib/store';
import HomeScreen from '@/components/quiz/HomeScreen';
import QuizScreen from '@/components/quiz/QuizScreen';
import ResultsScreen from '@/components/quiz/ResultsScreen';
import StudyScreen from '@/components/quiz/StudyScreen';
import DictionaryScreen from '@/components/quiz/DictionaryScreen';
import { SettingsScreen, GameOverScreen } from '@/components/quiz/SettingsScreen';

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white dark:bg-[#0f0f1a]">
      <div className="text-5xl mb-4 animate-bounce">🚗</div>
      <div className="text-base font-black text-[#3c3c3c] dark:text-[#e0e0e0] mb-2">Quiz Patente B</div>
      <div className="text-sm text-[#afafaf] font-bold">Caricamento...</div>
      <div className="mt-4 flex gap-1">
        <div className="w-2 h-2 rounded-full bg-[#1cb0f6] animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 rounded-full bg-[#1cb0f6] animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 rounded-full bg-[#1cb0f6] animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}

export default function Home() {
  const screen = useAppStore((s) => s.screen);
  const hasHydrated = useAppStore((s) => s._hasHydrated);

  // Don't render app screens until Zustand has rehydrated from localStorage
  // This prevents hydration mismatches between server and client
  if (!hasHydrated) {
    return <LoadingScreen />;
  }

  return (
    <main className="min-h-screen bg-white dark:bg-[#0f0f1a]">
      {screen === 'home' && <HomeScreen />}
      {screen === 'quiz' && <QuizScreen />}
      {screen === 'results' && <ResultsScreen />}
      {screen === 'study' && <StudyScreen />}
      {screen === 'dictionary' && <DictionaryScreen />}
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'gameover' && <GameOverScreen />}
    </main>
  );
}
