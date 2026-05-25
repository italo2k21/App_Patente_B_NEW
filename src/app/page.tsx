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

  // Don't render app screens until Zustand has rehydrated from localStorage
  // This prevents hydration mismatches between server and client
  if (!hasHydrated) {
    return <LoadingScreen />;
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f0f4f8] to-[#e8eef5] dark:from-[#0f0f1a] dark:to-[#0a0a18]">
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
