'use client';

import { useAppStore } from '@/lib/store';
import HomeScreen from '@/components/quiz/HomeScreen';
import QuizScreen from '@/components/quiz/QuizScreen';
import ResultsScreen from '@/components/quiz/ResultsScreen';
import StudyScreen from '@/components/quiz/StudyScreen';
import DictionaryScreen from '@/components/quiz/DictionaryScreen';
import { SettingsScreen, GameOverScreen } from '@/components/quiz/SettingsScreen';

export default function Home() {
  const screen = useAppStore((s) => s.screen);

  return (
    <main className="min-h-screen bg-white">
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
