export type ReadingContext = "quran" | "tefsir";

export interface LastReadPosition {
  context: ReadingContext;
  surahId: number;
  surahName: string;
  verseNumber: number;
  scrollOffset: number;
  tefsirSource?: string;
  timestamp: number;
}

export interface AutoReadingSession {
  id: string;
  context: ReadingContext;
  surahId: number;
  surahName: string;
  startVerse: number;
  endVerse: number;
  verseCount: number;
  tefsirSource?: string;
  startedAt: number;
  endedAt: number;
  durationSeconds: number;
  date: string; // "2026-02-22"
}

export interface DailyReadingPlan {
  id: string;
  context: ReadingContext;
  targetVersesPerDay: number;
  nextSurahId: number;
  nextVerseNumber: number;
  isActive: boolean;
  createdAt: number;
}
