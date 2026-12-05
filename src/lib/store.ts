'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface Issue {
  type: string;
  span: string;
  hint: string;
  severity: 'high' | 'medium' | 'low';
}

export interface Correction {
  hasError: boolean;
  issues: Issue[];
  original: string;
  simple: string;
  business: string;
  pronunciation?: { word: string; ipa?: string; tip: string } | null;
  praise?: string | null;
}

export interface Turn {
  seq: number;
  userText: string;
  aiText: string;
  correction: Correction | null;
  at: number;
}

export interface Session {
  id: string;
  roleId: string;
  source: 'home' | 'role' | 'scene' | 'course' | 'tool' | 'topic';
  sceneId?: string;
  lessonId?: string;
  courseId?: string;
  startedAt: number;
  endedAt: number;
  turns: Turn[];
}

export interface Favorite {
  id: string;
  type: 'sentence' | 'role';
  text: string;
  meta?: string;
  roleId?: string;
  at: number;
}

export interface WordProgress {
  state: 0 | 1 | 2;
  correct: number;
  wrong: number;
  due: number;
  last: number;
}

export type Settings = {
  blindMode: boolean;
  speed: 0.8 | 1 | 1.2;
  accent: 'en-US' | 'en-GB' | 'en-AU';
  difficulty: '入门' | '初级' | '中级' | '高级';
  correctionFreq: 'every' | 'three' | 'off';
  autoPlay: boolean;
  minorMode: boolean;
  notify: boolean;
  keepAudio: boolean;
};

interface User {
  nickname: string;
  joinedDays: number;
  goal: string;
  level: string;
  accent: string;
  loggedIn: boolean;
}

interface AppState {
  hydrated: boolean;
  onboarded: boolean;
  user: User;
  isPro: boolean;
  proExpire: string | null;
  quotaDate: string;
  chatRemaining: number;
  settings: Settings;
  favorites: Favorite[];
  sessions: Session[];
  wordProgress: Record<string, WordProgress>;
  activeBook: string;
  dailyTopicDone: number;
  dailyWordDone: number;
  streak: number;
  coin: number;
  lastCheckin: string | null;
  courseProgress: Record<string, number>;
  setHydrated: () => void;
  setOnboarded: (v: boolean) => void;
  updateUser: (u: Partial<User>) => void;
  setSettings: (s: Partial<Settings>) => void;
  addFavorite: (f: Omit<Favorite, 'id' | 'at'>) => void;
  removeFavorite: (id: string) => void;
  addSession: (s: Session) => void;
  useQuota: () => void;
  refreshDaily: () => void;
  buyPro: () => void;
  learnWord: (id: string, correct: boolean) => void;
  setBook: (id: string) => void;
  completeTopic: () => void;
  completeWord: (n: number) => void;
  checkin: () => void;
  setCourseProgress: (id: string, v: number) => void;
  addCoin: (n: number) => void;
}

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const defaultSettings: Settings = {
  blindMode: true,
  speed: 1,
  accent: 'en-US',
  difficulty: '初级',
  correctionFreq: 'every',
  autoPlay: true,
  minorMode: false,
  notify: true,
  keepAudio: false,
};

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      onboarded: false,
      user: {
        nickname: '用户SZEFKN',
        joinedDays: 643,
        goal: '雅思',
        level: '初级',
        accent: 'en-US',
        loggedIn: true,
      },
      isPro: false,
      proExpire: null,
      quotaDate: todayKey(),
      chatRemaining: 20,
      settings: defaultSettings,
      favorites: [],
      sessions: [],
      wordProgress: {},
      activeBook: 'ielts-core',
      dailyTopicDone: 0,
      dailyWordDone: 0,
      streak: 0,
      coin: 0,
      lastCheckin: null,
      courseProgress: {},

      setHydrated: () => set({ hydrated: true }),
      setOnboarded: (v) => set({ onboarded: v }),
      updateUser: (u) => set((s) => ({ user: { ...s.user, ...u } })),
      setSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
      addFavorite: (f) =>
        set((s) => {
          if (s.favorites.some((x) => x.text === f.text && x.type === f.type)) return s;
          return {
            favorites: [
              { ...f, id: `${Date.now()}`, at: Date.now() },
              ...s.favorites,
            ],
          };
        }),
      removeFavorite: (id) => set((s) => ({ favorites: s.favorites.filter((f) => f.id !== id) })),
      addSession: (session) =>
        set((s) => {
          const addedTurns = session.turns.length;
          const today = todayKey();
          const streak = s.lastCheckin === today ? s.streak : s.streak + 1;
          return {
            sessions: [session, ...s.sessions].slice(0, 30),
            streak,
            lastCheckin: today,
            dailyTopicDone: Math.min(2, s.dailyTopicDone + 1),
            coin: s.coin + addedTurns * 2,
          };
        }),
      useQuota: () => set((s) => ({ chatRemaining: s.isPro ? 999 : Math.max(0, s.chatRemaining - 1) })),
      refreshDaily: () =>
        set((s) => (s.quotaDate === todayKey() ? s : { quotaDate: todayKey(), chatRemaining: 20, dailyTopicDone: 0, dailyWordDone: 0 })),
      buyPro: () =>
        set({
          isPro: true,
          proExpire: (() => {
            const d = new Date();
            d.setFullYear(d.getFullYear() + 1);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          })(),
        }),
      learnWord: (id, correct) =>
        set((s) => {
          const prev = s.wordProgress[id] ?? { state: 0, correct: 0, wrong: 0, due: 0, last: 0 };
          const nextCorrect = correct ? prev.correct + 1 : 0;
          const state: 0 | 1 | 2 = correct && nextCorrect >= 2 ? 2 : 1;
          const interval = state === 2 ? 30 : correct ? (prev.state === 1 ? 2 : 1) : 0;
          return {
            wordProgress: {
              ...s.wordProgress,
              [id]: {
                state,
                correct: nextCorrect,
                wrong: correct ? prev.wrong : prev.wrong + 1,
                due: Date.now() + interval * 86400000,
                last: Date.now(),
              },
            },
          };
        }),
      setBook: (id) => set({ activeBook: id }),
      completeTopic: () => set((s) => ({ dailyTopicDone: Math.min(2, s.dailyTopicDone + 1) })),
      completeWord: (n) => set((s) => ({ dailyWordDone: Math.min(10, s.dailyWordDone + n) })),
      checkin: () => set({ streak: get().streak + 1, lastCheckin: todayKey() }),
      setCourseProgress: (id, v) =>
        set((s) => ({ courseProgress: { ...s.courseProgress, [id]: Math.max(s.courseProgress[id] ?? 0, v) } })),
      addCoin: (n) => set((s) => ({ coin: s.coin + n })),
    }),
    {
      name: 'saymore-store-v1',
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => {
        const { hydrated, ...rest } = s;
        return rest;
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);

export const selectIsPro = (s: AppState) => s.isPro;
