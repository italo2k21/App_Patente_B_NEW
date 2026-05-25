import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Question } from '@/lib/data/questions';

export interface QuizAnswer {
  qIdx: number;
  selected: number;
  correct: boolean;
}

export interface QuizState {
  questions: Question[];
  mode: string;
  current: number;
  selected: number | null;
  answered: boolean;
  answers: QuizAnswer[];
  errors: number;
  startTime: number;
  totalTime: number;
  timeLeft: number;
  finished: boolean;
}

export type Screen = 'home' | 'quiz' | 'results' | 'study' | 'settings' | 'gameover' | 'dictionary';

interface AppState {
  // Language
  lang: 'it' | 'es';
  setLang: (l: 'it' | 'es') => void;

  // Settings
  settings: { timer: boolean; explanations: boolean; vibration: boolean; shuffle: boolean };
  toggleSetting: (key: keyof AppState['settings']) => void;

  // Game stats
  xp: number;
  streak: number;
  lives: number;
  addXp: (n: number) => void;
  loseHeart: () => void;
  gainHeart: () => void;

  // Bookmarks
  bookmarks: number[];
  toggleBookmark: (idx: number) => void;

  // Learned signs
  learnedSigns: string[];
  markSignLearned: (name: string) => void;
  signQuizScore: number;
  addSignQuizScore: (n: number) => void;

  // Progress
  progress: { answered: number; correct: number; total: number };
  recordAnswer: (correct: boolean) => void;

  // Category stars
  stars: Record<string, number>;
  setStars: (catId: string, n: number) => void;

  // Current quiz
  quiz: QuizState | null;
  startQuiz: (questions: Question[], mode: string, totalTime: number) => void;
  selectOption: (optIdx: number) => void;
  checkAnswer: () => void;
  nextQuestion: () => void;
  finishQuiz: () => void;
  resetQuiz: () => void;

  // Screen navigation
  screen: Screen;
  setScreen: (s: Screen) => void;

  // Reset progress
  resetProgress: () => void;

  // Hydration tracking
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Language
      lang: 'it',
      setLang: (l) => set({ lang: l }),

      // Settings
      settings: { timer: true, explanations: true, vibration: true, shuffle: true },
      toggleSetting: (key) =>
        set((s) => ({ settings: { ...s.settings, [key]: !s.settings[key] } })),

      // Game stats
      xp: 0,
      streak: 1,
      lives: 5,
      addXp: (n) => set((s) => ({ xp: s.xp + n })),
      loseHeart: () => set((s) => {
        const newLives = Math.max(0, s.lives - 1);
        if (newLives === 0) {
          return { lives: 0 };
        }
        return { lives: newLives };
      }),
      gainHeart: () => set((s) => ({ lives: Math.min(5, s.lives + 1) })),

      // Bookmarks
      bookmarks: [],
      toggleBookmark: (idx) =>
        set((s) => ({
          bookmarks: s.bookmarks.includes(idx)
            ? s.bookmarks.filter((i) => i !== idx)
            : [...s.bookmarks, idx],
        })),

      // Learned signs
      learnedSigns: [],
      markSignLearned: (name) =>
        set((s) => ({
          learnedSigns: s.learnedSigns.includes(name)
            ? s.learnedSigns
            : [...s.learnedSigns, name],
        })),
      signQuizScore: 0,
      addSignQuizScore: (n) => set((s) => ({ signQuizScore: s.signQuizScore + n })),

      // Progress
      progress: { answered: 0, correct: 0, total: 700 },
      recordAnswer: (correct) =>
        set((s) => ({
          progress: {
            answered: s.progress.answered + 1,
            correct: s.progress.correct + (correct ? 1 : 0),
            total: s.progress.total,
          },
        })),

      // Category stars
      stars: {},
      setStars: (catId, n) => set((s) => ({ stars: { ...s.stars, [catId]: n } })),

      // Current quiz
      quiz: null,
      startQuiz: (questions, mode, totalTime) =>
        set({
          quiz: {
            questions,
            mode,
            current: 0,
            selected: null,
            answered: false,
            answers: [],
            errors: 0,
            startTime: Date.now(),
            totalTime,
            timeLeft: totalTime,
            finished: false,
          },
          screen: 'quiz',
        }),
      selectOption: (optIdx) => {
        const q = get().quiz;
        if (!q || q.answered) return;
        set({ quiz: { ...q, selected: optIdx } });
      },
      checkAnswer: () => {
        const q = get().quiz;
        if (!q || q.answered || q.selected === null) return;
        const question = q.questions[q.current];
        const isCorrect = q.selected === question.correct;
        const newAnswers = [
          ...q.answers,
          { qIdx: q.current, selected: q.selected, correct: isCorrect },
        ];
        const newErrors = isCorrect ? q.errors : q.errors + 1;

        // Update XP and progress
        if (isCorrect) {
          get().addXp(10);
        } else {
          get().loseHeart();
        }
        get().recordAnswer(isCorrect);

        set({
          quiz: {
            ...q,
            answered: true,
            answers: newAnswers,
            errors: newErrors,
          },
        });
      },
      nextQuestion: () => {
        const q = get().quiz;
        if (!q) return;
        const next = q.current + 1;
        if (next >= q.questions.length) {
          get().finishQuiz();
          return;
        }
        set({
          quiz: {
            ...q,
            current: next,
            selected: null,
            answered: false,
          },
        });
      },
      finishQuiz: () => {
        const q = get().quiz;
        if (!q) return;
        set({
          quiz: { ...q, finished: true },
          screen: 'results',
        });
        // Update streak
        const correctCount = q.answers.filter((a) => a.correct).length;
        const passRate = correctCount / q.questions.length;
        if (passRate >= 0.8) {
          set((s) => ({ streak: s.streak + 1 }));
        }
      },
      resetQuiz: () => set({ quiz: null }),

      // Screen navigation
      screen: 'home',
      setScreen: (s) => set({ screen: s }),

      // Reset progress
      resetProgress: () =>
        set({
          xp: 0,
          streak: 1,
          lives: 5,
          bookmarks: [],
          learnedSigns: [],
          signQuizScore: 0,
          progress: { answered: 0, correct: 0, total: 700 },
          stars: {},
          quiz: null,
          screen: 'home',
        }),

      // Hydration tracking
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: 'patente-b-storage',
      partialize: (state) => ({
        lang: state.lang,
        settings: state.settings,
        xp: state.xp,
        streak: state.streak,
        lives: state.lives,
        bookmarks: state.bookmarks,
        learnedSigns: state.learnedSigns,
        signQuizScore: state.signQuizScore,
        progress: state.progress,
        stars: state.stars,
      }),
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
