import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Question } from '@/lib/data/questions';

export interface QuizAnswer {
  qIdx: number;
  selected: boolean | null;  // true = Vero, false = Falso, null = not answered
  correct: boolean;
}

export interface QuizState {
  questions: Question[];
  mode: string;
  current: number;
  selected: boolean | null;  // true = Vero, false = Falso, null = not selected yet
  answered: boolean;
  answers: QuizAnswer[];
  errors: number;
  startTime: number;
  totalTime: number;
  timeLeft: number;
  finished: boolean;
}

export type Screen = 'home' | 'quiz' | 'results' | 'study' | 'settings' | 'gameover' | 'dictionary' | 'login' | 'profile';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string | null;
}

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

  // Bookmarks (question IDs)
  bookmarks: number[];
  toggleBookmark: (qId: number) => void;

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
  selectAnswer: (answer: boolean) => void;  // Vero (true) or Falso (false)
  checkAnswer: () => void;
  nextQuestion: () => void;
  finishQuiz: () => void;
  resetQuiz: () => void;

  // Screen navigation
  screen: Screen;
  setScreen: (s: Screen) => void;

  // Reset progress
  resetProgress: () => void;

  // Auth state
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoadingAuth: boolean;

  // Auth actions
  setUser: (user: AuthUser, token: string) => void;
  logout: () => void;
  setIsLoadingAuth: (loading: boolean) => void;

  // Sync actions
  syncToServer: () => Promise<void>;
  loadFromServer: () => Promise<void>;
  saveQuizHistory: (mode: string, totalQuestions: number, correctAnswers: number, errors: number, timeTaken: number, passed: boolean) => Promise<void>;

  // Tour guide
  tourCompleted: boolean;
  setTourCompleted: (completed: boolean) => void;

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

      // Bookmarks (now using question IDs instead of indices)
      bookmarks: [],
      toggleBookmark: (qId) =>
        set((s) => ({
          bookmarks: s.bookmarks.includes(qId)
            ? s.bookmarks.filter((id) => id !== qId)
            : [...s.bookmarks, qId],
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
      progress: { answered: 0, correct: 0, total: 7144 },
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
      selectAnswer: (answer: boolean) => {
        const q = get().quiz;
        if (!q || q.answered) return;
        set({ quiz: { ...q, selected: answer } });
      },
      checkAnswer: () => {
        const q = get().quiz;
        if (!q || q.answered || q.selected === null) return;
        const question = q.questions[q.current];
        // In True/False format: answer is correct if selected matches the question's answer
        const isCorrect = q.selected === question.answer;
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

        // If authenticated, save quiz history and sync progress
        const state = get();
        if (state.isAuthenticated && state.token) {
          const elapsed = Math.round((Date.now() - q.startTime) / 1000);
          const correctAnswers = q.answers.filter((a) => a.correct).length;
          const errors = q.answers.filter((a) => !a.correct).length;
          const passed = errors <= 4;

          // Save quiz history (fire and forget)
          fetch('/api/quiz-history', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${state.token}`,
            },
            body: JSON.stringify({
              mode: q.mode,
              totalQuestions: q.questions.length,
              correctAnswers,
              errors,
              timeTaken: elapsed,
              passed,
            }),
          }).catch(() => {});

          // Sync progress to server
          state.syncToServer();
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
          progress: { answered: 0, correct: 0, total: 7144 },
          stars: {},
          quiz: null,
          screen: 'home',
        }),

      // Auth state
      user: null,
      token: null,
      isAuthenticated: false,
      isLoadingAuth: true,

      // Auth actions
      setUser: (user, token) => set({ user, token, isAuthenticated: true, isLoadingAuth: false }),
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoadingAuth: false,
        });
        // Call logout API to clear cookie
        fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
      },
      setIsLoadingAuth: (loading) => set({ isLoadingAuth: loading }),

      // Sync to server
      syncToServer: async () => {
        const state = get();
        if (!state.isAuthenticated || !state.token) return;

        try {
          await fetch('/api/progress/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${state.token}`,
            },
            body: JSON.stringify({
              xp: state.xp,
              streak: state.streak,
              lives: state.lives,
              progress: state.progress,
              learnedSigns: state.learnedSigns,
              signQuizScore: state.signQuizScore,
              stars: state.stars,
              bookmarks: state.bookmarks,
            }),
          });
        } catch {
          // Silent fail - will retry later
        }
      },

      // Load from server
      loadFromServer: async () => {
        const state = get();
        if (!state.isAuthenticated || !state.token) return;

        try {
          const res = await fetch('/api/progress/load', {
            headers: { 'Authorization': `Bearer ${state.token}` },
          });
          if (res.ok) {
            const data = await res.json();
            if (data.progress) {
              const p = data.progress;
              // Merge server progress into local state (server wins if both exist)
              set({
                xp: p.xp,
                streak: p.streak,
                lives: p.lives,
                progress: { answered: p.answered, correct: p.correct, total: p.total },
                learnedSigns: p.learnedSigns,
                signQuizScore: p.signQuizScore,
                stars: p.stars,
                bookmarks: p.bookmarks,
              });
            }
          }
        } catch {
          // Silent fail - use local data
        }
      },

      // Save quiz history
      saveQuizHistory: async (mode, totalQuestions, correctAnswers, errors, timeTaken, passed) => {
        const state = get();
        if (!state.isAuthenticated || !state.token) return;

        try {
          await fetch('/api/quiz-history', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${state.token}`,
            },
            body: JSON.stringify({ mode, totalQuestions, correctAnswers, errors, timeTaken, passed }),
          });
        } catch {
          // Silent fail
        }
      },

      // Tour guide
      tourCompleted: false,
      setTourCompleted: (completed) => set({ tourCompleted: completed }),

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
        user: state.user,
        token: state.token,
        tourCompleted: state.tourCompleted,
      }),
      storage: createJSONStorage(() => {
        // Safe storage for SSR: return a no-op storage on the server
        if (typeof window === 'undefined') {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
            length: 0,
            clear: () => {},
            key: () => null,
          };
        }
        return localStorage;
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        } else {
          // If state is null (error during rehydration), still mark as hydrated
          // to prevent infinite loading screen
          try {
            useAppStore.setState({ _hasHydrated: true });
          } catch {
            // Last resort: if even setState fails, we can't do much
          }
        }
      },
    }
  )
);
