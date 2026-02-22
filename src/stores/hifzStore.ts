/**
 * Hifz (Memorization) Store
 * Tracks memorization progress, daily goals, and review schedule
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface HifzEntry {
  id: string;
  surahId: number;
  ayahStart: number;
  ayahEnd: number;
  strength: number; // 0-5 (0 = new, 5 = mastered)
  lastReviewed: string | null; // ISO date
  nextReview: string | null; // ISO date
  reviewCount: number;
  createdAt: string;
}

export interface HifzDailyLog {
  date: string; // YYYY-MM-DD
  versesMemorized: number;
  versesReviewed: number;
  timeSpentMinutes: number;
}

interface HifzState {
  // Progress entries
  entries: HifzEntry[];

  // Daily logs
  dailyLogs: HifzDailyLog[];

  // Session state
  activeSession: {
    surahId: number;
    ayahStart: number;
    ayahEnd: number;
    currentAyah: number;
    mode: 'memorize' | 'review' | 'test';
    startedAt: string;
  } | null;

  // Stats
  totalVersesMemorized: number;
  currentStreak: number;
  longestStreak: number;

  // Actions
  addEntry: (surahId: number, ayahStart: number, ayahEnd: number) => void;
  updateStrength: (id: string, strength: number) => void;
  removeEntry: (id: string) => void;

  startSession: (surahId: number, ayahStart: number, ayahEnd: number, mode: 'memorize' | 'review' | 'test') => void;
  advanceSession: () => void;
  endSession: () => void;

  logDailyProgress: (versesMemorized: number, versesReviewed: number, timeMinutes: number) => void;

  getEntriesBySurah: (surahId: number) => HifzEntry[];
  getDueReviews: () => HifzEntry[];
  getSurahProgress: (surahId: number, totalVerses: number) => number; // percentage
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

// SM-2 algorithm for spaced repetition
function getNextReviewDate(strength: number, reviewCount: number): string {
  const intervals = [1, 1, 3, 7, 14, 30]; // days
  const interval = intervals[Math.min(strength, intervals.length - 1)];
  const date = new Date();
  date.setDate(date.getDate() + interval);
  return date.toISOString();
}

export const useHifzStore = create<HifzState>()(
  persist(
    (set, get) => ({
      entries: [],
      dailyLogs: [],
      activeSession: null,
      totalVersesMemorized: 0,
      currentStreak: 0,
      longestStreak: 0,

      addEntry: (surahId, ayahStart, ayahEnd) => {
        const entry: HifzEntry = {
          id: generateId(),
          surahId,
          ayahStart,
          ayahEnd,
          strength: 0,
          lastReviewed: null,
          nextReview: new Date().toISOString(),
          reviewCount: 0,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          entries: [...state.entries, entry],
          totalVersesMemorized: state.totalVersesMemorized + (ayahEnd - ayahStart + 1),
        }));
      },

      updateStrength: (id, strength) => {
        set((state) => ({
          entries: state.entries.map((e) =>
            e.id === id
              ? {
                  ...e,
                  strength: Math.min(5, Math.max(0, strength)),
                  lastReviewed: new Date().toISOString(),
                  nextReview: getNextReviewDate(strength, e.reviewCount + 1),
                  reviewCount: e.reviewCount + 1,
                }
              : e
          ),
        }));
      },

      removeEntry: (id) => {
        set((state) => {
          const entry = state.entries.find((e) => e.id === id);
          const versesToRemove = entry ? (entry.ayahEnd - entry.ayahStart + 1) : 0;
          return {
            entries: state.entries.filter((e) => e.id !== id),
            totalVersesMemorized: Math.max(0, state.totalVersesMemorized - versesToRemove),
          };
        });
      },

      startSession: (surahId, ayahStart, ayahEnd, mode) => {
        set({
          activeSession: {
            surahId,
            ayahStart,
            ayahEnd,
            currentAyah: ayahStart,
            mode,
            startedAt: new Date().toISOString(),
          },
        });
      },

      advanceSession: () => {
        set((state) => {
          if (!state.activeSession) return state;
          const next = state.activeSession.currentAyah + 1;
          if (next > state.activeSession.ayahEnd) {
            return { activeSession: null };
          }
          return {
            activeSession: {
              ...state.activeSession,
              currentAyah: next,
            },
          };
        });
      },

      endSession: () => {
        set({ activeSession: null });
      },

      logDailyProgress: (versesMemorized, versesReviewed, timeMinutes) => {
        const today = getTodayDate();

        set((state) => {
          const existingIdx = state.dailyLogs.findIndex((l) => l.date === today);
          const logs = [...state.dailyLogs];

          if (existingIdx >= 0) {
            logs[existingIdx] = {
              ...logs[existingIdx],
              versesMemorized: logs[existingIdx].versesMemorized + versesMemorized,
              versesReviewed: logs[existingIdx].versesReviewed + versesReviewed,
              timeSpentMinutes: logs[existingIdx].timeSpentMinutes + timeMinutes,
            };
          } else {
            logs.push({
              date: today,
              versesMemorized,
              versesReviewed,
              timeSpentMinutes: timeMinutes,
            });
          }

          // Calculate streak
          let streak = 0;
          const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date));
          const todayMs = new Date(today).getTime();
          for (let i = 0; i < sortedLogs.length; i++) {
            const logDate = new Date(sortedLogs[i].date).getTime();
            const expectedDate = todayMs - (i * 86400000);
            if (Math.abs(logDate - expectedDate) < 86400000) {
              streak++;
            } else {
              break;
            }
          }

          return {
            dailyLogs: logs.slice(-90), // Keep last 90 days
            currentStreak: streak,
            longestStreak: Math.max(state.longestStreak, streak),
          };
        });
      },

      getEntriesBySurah: (surahId) => {
        return get().entries.filter((e) => e.surahId === surahId);
      },

      getDueReviews: () => {
        const now = new Date().toISOString();
        return get().entries.filter(
          (e) => e.nextReview && e.nextReview <= now
        );
      },

      getSurahProgress: (surahId, totalVerses) => {
        const entries = get().entries.filter((e) => e.surahId === surahId);
        const memorizedVerses = new Set<number>();
        for (const entry of entries) {
          for (let v = entry.ayahStart; v <= entry.ayahEnd; v++) {
            memorizedVerses.add(v);
          }
        }
        return totalVerses > 0 ? (memorizedVerses.size / totalVerses) * 100 : 0;
      },
    }),
    {
      name: "hifz-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
