import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  ReadingContext,
  LastReadPosition,
  AutoReadingSession,
  DailyReadingPlan,
} from "../types/reading";

interface ActiveSession {
  context: ReadingContext;
  surahId: number;
  surahName: string;
  startVerse: number;
  currentVerse: number;
  tefsirSource?: string;
  startedAt: number;
}

interface ReadingProgressState {
  lastQuranPosition: LastReadPosition | null;
  lastTefsirPosition: LastReadPosition | null;
  activeSession: ActiveSession | null;
  sessions: AutoReadingSession[];
  quranPlan: DailyReadingPlan | null;
  tefsirPlan: DailyReadingPlan | null;

  updateLastPosition: (
    ctx: ReadingContext,
    surahId: number,
    surahName: string,
    verse: number,
    scroll: number,
    tefsirSrc?: string
  ) => void;
  startSession: (
    ctx: ReadingContext,
    surahId: number,
    surahName: string,
    startVerse: number,
    tefsirSrc?: string
  ) => void;
  updateCurrentVerse: (verseNumber: number) => void;
  endSession: () => void;

  getSessionsForDate: (date: string) => AutoReadingSession[];
  getTodayStats: () => {
    totalVerses: number;
    totalMinutes: number;
    sessions: AutoReadingSession[];
  };

  setDailyPlan: (
    ctx: ReadingContext,
    targetPerDay: number,
    startSurah: number,
    startVerse: number
  ) => void;
  advancePlan: (
    ctx: ReadingContext,
    surahId: number,
    verseNumber: number
  ) => void;
  clearPlan: (ctx: ReadingContext) => void;
}

const generateId = () =>
  `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const getTodayDate = () => new Date().toISOString().split("T")[0];

export const useReadingProgressStore = create<ReadingProgressState>()(
  persist(
    (set, get) => ({
      lastQuranPosition: null,
      lastTefsirPosition: null,
      activeSession: null,
      sessions: [],
      quranPlan: null,
      tefsirPlan: null,

      updateLastPosition: (ctx, surahId, surahName, verse, scroll, tefsirSrc) => {
        const position: LastReadPosition = {
          context: ctx,
          surahId,
          surahName,
          verseNumber: verse,
          scrollOffset: scroll,
          tefsirSource: tefsirSrc,
          timestamp: Date.now(),
        };
        if (ctx === "quran") {
          set({ lastQuranPosition: position });
        } else {
          set({ lastTefsirPosition: position });
        }
      },

      startSession: (ctx, surahId, surahName, startVerse, tefsirSrc) => {
        // End any existing session first
        const { activeSession, sessions } = get();
        let updatedSessions = sessions;

        if (activeSession) {
          const now = Date.now();
          const duration = Math.round((now - activeSession.startedAt) / 1000);
          if (duration >= 5) {
            const completed: AutoReadingSession = {
              id: generateId(),
              context: activeSession.context,
              surahId: activeSession.surahId,
              surahName: activeSession.surahName,
              startVerse: activeSession.startVerse,
              endVerse: activeSession.currentVerse,
              verseCount:
                Math.abs(activeSession.currentVerse - activeSession.startVerse) + 1,
              tefsirSource: activeSession.tefsirSource,
              startedAt: activeSession.startedAt,
              endedAt: now,
              durationSeconds: duration,
              date: getTodayDate(),
            };
            updatedSessions = [completed, ...sessions].slice(0, 200);
          }
        }

        set({
          activeSession: {
            context: ctx,
            surahId,
            surahName,
            startVerse,
            currentVerse: startVerse,
            tefsirSource: tefsirSrc,
            startedAt: Date.now(),
          },
          sessions: updatedSessions,
        });
      },

      updateCurrentVerse: (verseNumber) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: { ...activeSession, currentVerse: verseNumber },
        });
      },

      endSession: () => {
        const { activeSession, sessions } = get();
        if (!activeSession) return;

        const now = Date.now();
        const duration = Math.round((now - activeSession.startedAt) / 1000);

        // Only save sessions longer than 5 seconds
        if (duration < 5) {
          set({ activeSession: null });
          return;
        }

        const completed: AutoReadingSession = {
          id: generateId(),
          context: activeSession.context,
          surahId: activeSession.surahId,
          surahName: activeSession.surahName,
          startVerse: activeSession.startVerse,
          endVerse: activeSession.currentVerse,
          verseCount:
            Math.abs(activeSession.currentVerse - activeSession.startVerse) + 1,
          tefsirSource: activeSession.tefsirSource,
          startedAt: activeSession.startedAt,
          endedAt: now,
          durationSeconds: duration,
          date: getTodayDate(),
        };

        set({
          activeSession: null,
          sessions: [completed, ...sessions].slice(0, 200),
        });
      },

      getSessionsForDate: (date) => {
        return get().sessions.filter((s) => s.date === date);
      },

      getTodayStats: () => {
        const today = getTodayDate();
        const todaySessions = get().sessions.filter((s) => s.date === today);
        const totalVerses = todaySessions.reduce(
          (sum, s) => sum + s.verseCount,
          0
        );
        const totalMinutes = Math.round(
          todaySessions.reduce((sum, s) => sum + s.durationSeconds, 0) / 60
        );
        return { totalVerses, totalMinutes, sessions: todaySessions };
      },

      setDailyPlan: (ctx, targetPerDay, startSurah, startVerse) => {
        const plan: DailyReadingPlan = {
          id: generateId(),
          context: ctx,
          targetVersesPerDay: targetPerDay,
          nextSurahId: startSurah,
          nextVerseNumber: startVerse,
          isActive: true,
          createdAt: Date.now(),
        };
        if (ctx === "quran") {
          set({ quranPlan: plan });
        } else {
          set({ tefsirPlan: plan });
        }
      },

      advancePlan: (ctx, surahId, verseNumber) => {
        const planKey = ctx === "quran" ? "quranPlan" : "tefsirPlan";
        const plan = get()[planKey];
        if (!plan) return;
        set({
          [planKey]: {
            ...plan,
            nextSurahId: surahId,
            nextVerseNumber: verseNumber,
          },
        });
      },

      clearPlan: (ctx) => {
        if (ctx === "quran") {
          set({ quranPlan: null });
        } else {
          set({ tefsirPlan: null });
        }
      },
    }),
    {
      name: "reading-progress-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        lastQuranPosition: state.lastQuranPosition,
        lastTefsirPosition: state.lastTefsirPosition,
        sessions: state.sessions,
        quranPlan: state.quranPlan,
        tefsirPlan: state.tefsirPlan,
      }),
    }
  )
);
