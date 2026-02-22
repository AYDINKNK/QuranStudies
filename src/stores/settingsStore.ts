import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { SupportedLanguage } from "../types";
import type { ArabicFontFamily } from "../theme/typography";

interface SettingsState {
  // Appearance
  theme: "light" | "dark" | "sepia" | "system";
  fontSize: "small" | "medium" | "large";
  arabicFontSize: number; // Independent Arabic font size (18-48)
  translationFontSize: number; // Independent translation font size (12-24)
  arabicFont: ArabicFontFamily; // Arabic font family selection

  // Reading comfort settings
  commentaryFontSize: number; // 14-26, default 18
  commentaryLineHeight: number; // 1.5-2.2 multiplier, default 1.8
  paragraphSpacing: number; // 8-32, default 20
  readingMaxWidth: number; // 500-1200, default 720

  // Language
  primaryLanguage: SupportedLanguage;
  secondaryLanguage: SupportedLanguage | null;

  // Quran Settings
  showTranslation: boolean;
  showCommentary: boolean;
  showTajweed: boolean; // Tajweed color coding
  autoAdvance: boolean;
  playbackSpeed: number;
  repeatMode: "none" | "ayah" | "page" | "range";
  repeatCount: number; // 1, 2, 3, 5, 10, 0 (infinite)
  viewMode: "list" | "mushaf"; // Reading view mode

  // Audio Settings
  selectedReciterId: number;
  abLoopStart: string | null; // verse key for A-B loop start
  abLoopEnd: string | null; // verse key for A-B loop end
  autoSurahAdvance: boolean; // Continue to next surah automatically

  // General
  hapticFeedback: boolean;
  onboardingCompleted: boolean;

  // Learning / Hifz
  dailyGoal: number;
  dailyHifzGoal: number; // Daily memorization target (verses)

  // Actions
  setTheme: (theme: "light" | "dark" | "sepia" | "system") => void;
  setFontSize: (size: "small" | "medium" | "large") => void;
  setArabicFontSize: (size: number) => void;
  setTranslationFontSize: (size: number) => void;
  setArabicFont: (font: ArabicFontFamily) => void;
  setPrimaryLanguage: (lang: SupportedLanguage) => void;
  setSecondaryLanguage: (lang: SupportedLanguage | null) => void;
  setShowTranslation: (show: boolean) => void;
  setShowCommentary: (show: boolean) => void;
  setShowTajweed: (show: boolean) => void;
  setAutoAdvance: (auto: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
  setRepeatMode: (mode: "none" | "ayah" | "page" | "range") => void;
  setRepeatCount: (count: number) => void;
  setViewMode: (mode: "list" | "mushaf") => void;
  setSelectedReciterId: (id: number) => void;
  setAbLoop: (start: string | null, end: string | null) => void;
  setAutoSurahAdvance: (auto: boolean) => void;
  setHapticFeedback: (enabled: boolean) => void;
  setOnboardingCompleted: (completed: boolean) => void;
  setDailyGoal: (goal: number) => void;
  setDailyHifzGoal: (goal: number) => void;
  setCommentaryFontSize: (size: number) => void;
  setCommentaryLineHeight: (height: number) => void;
  setParagraphSpacing: (spacing: number) => void;
  setReadingMaxWidth: (width: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Default values
      theme: "system",
      fontSize: "medium",
      arabicFontSize: 28,
      translationFontSize: 17,
      arabicFont: "KFGQPC-Hafs" as ArabicFontFamily,
      commentaryFontSize: 18,
      commentaryLineHeight: 1.8,
      paragraphSpacing: 20,
      readingMaxWidth: 720,
      primaryLanguage: "tr",
      secondaryLanguage: "en",
      showTranslation: true,
      showCommentary: false,
      showTajweed: true,
      autoAdvance: true,
      playbackSpeed: 1.0,
      repeatMode: "none",
      repeatCount: 1,
      viewMode: "list",
      selectedReciterId: 7,
      abLoopStart: null,
      abLoopEnd: null,
      autoSurahAdvance: false,
      hapticFeedback: true,
      onboardingCompleted: false,
      dailyGoal: 20,
      dailyHifzGoal: 3,

      // Actions
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      setArabicFontSize: (arabicFontSize) => set({ arabicFontSize }),
      setTranslationFontSize: (translationFontSize) => set({ translationFontSize }),
      setArabicFont: (arabicFont) => set({ arabicFont }),
      setPrimaryLanguage: (primaryLanguage) => set({ primaryLanguage }),
      setSecondaryLanguage: (secondaryLanguage) => set({ secondaryLanguage }),
      setShowTranslation: (showTranslation) => set({ showTranslation }),
      setShowCommentary: (showCommentary) => set({ showCommentary }),
      setShowTajweed: (showTajweed) => set({ showTajweed }),
      setAutoAdvance: (autoAdvance) => set({ autoAdvance }),
      setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
      setRepeatMode: (repeatMode) => set({ repeatMode }),
      setRepeatCount: (repeatCount) => set({ repeatCount }),
      setViewMode: (viewMode) => set({ viewMode }),
      setSelectedReciterId: (selectedReciterId) => set({ selectedReciterId }),
      setAbLoop: (abLoopStart, abLoopEnd) => set({ abLoopStart, abLoopEnd }),
      setAutoSurahAdvance: (autoSurahAdvance) => set({ autoSurahAdvance }),
      setHapticFeedback: (hapticFeedback) => set({ hapticFeedback }),
      setOnboardingCompleted: (onboardingCompleted) =>
        set({ onboardingCompleted }),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),
      setDailyHifzGoal: (dailyHifzGoal) => set({ dailyHifzGoal }),
      setCommentaryFontSize: (commentaryFontSize) => set({ commentaryFontSize }),
      setCommentaryLineHeight: (commentaryLineHeight) => set({ commentaryLineHeight }),
      setParagraphSpacing: (paragraphSpacing) => set({ paragraphSpacing }),
      setReadingMaxWidth: (readingMaxWidth) => set({ readingMaxWidth }),
    }),
    {
      name: "settings-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
