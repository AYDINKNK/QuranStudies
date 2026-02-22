/**
 * Accessibility utilities for Quran app
 * VoiceOver / TalkBack support, high contrast, screen reader labels
 */

import { Platform, AccessibilityInfo } from "react-native";

/**
 * Generate accessibility label for a verse
 */
export function verseAccessibilityLabel(
  surahName: string,
  verseNumber: number,
  translationText?: string
): string {
  const base = `${surahName}, Ayet ${verseNumber}`;
  if (translationText) {
    return `${base}. ${translationText}`;
  }
  return base;
}

/**
 * Generate accessibility hint for interactive verse elements
 */
export function verseAccessibilityHint(hasAudio: boolean): string {
  const hints = ["Secmek icin dokunun"];
  if (hasAudio) {
    hints.push("dinlemek icin cift dokunun");
  }
  return hints.join(", ");
}

/**
 * Generate accessibility label for surah list item
 */
export function surahAccessibilityLabel(
  surahNumber: number,
  nameTurkish: string,
  totalVerses: number,
  type: string
): string {
  return `Sure ${surahNumber}, ${nameTurkish}, ${totalVerses} ayet, ${type === "meccan" ? "Mekki" : "Medeni"}`;
}

/**
 * Generate accessibility label for audio player
 */
export function audioAccessibilityLabel(
  isPlaying: boolean,
  reciterName: string,
  currentVerse?: string
): string {
  const state = isPlaying ? "Caliniyor" : "Durdu";
  const verse = currentVerse ? `, Ayet ${currentVerse}` : "";
  return `Ses oynatici: ${state}, Hafiz: ${reciterName}${verse}`;
}

/**
 * Generate accessibility label for bookmark
 */
export function bookmarkAccessibilityLabel(
  surahName: string,
  verseNumber: number,
  isBookmarked: boolean
): string {
  const status = isBookmarked ? "Yer imi eklenmis" : "Yer imi eklenmemis";
  return `${surahName} ${verseNumber}. ayet, ${status}`;
}

/**
 * Generate accessibility label for learning card
 */
export function learningCardAccessibilityLabel(
  arabic: string,
  translation: string,
  isRevealed: boolean
): string {
  if (isRevealed) {
    return `Kelime: ${arabic}, Anlami: ${translation}`;
  }
  return `Kelime: ${arabic}, Anlami gizli, gostermek icin dokunun`;
}

/**
 * Generate accessibility label for progress bar
 */
export function progressAccessibilityLabel(
  current: number,
  total: number,
  label: string
): string {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;
  return `${label}: yuzde ${percent}, ${current} / ${total}`;
}

/**
 * Minimum touch target size (44x44 pt per WCAG 2.1)
 */
export const MIN_TOUCH_TARGET = 44;

/**
 * Check if screen reader is active
 */
export async function isScreenReaderActive(): Promise<boolean> {
  return AccessibilityInfo.isScreenReaderEnabled();
}

/**
 * Announce a message to screen reader
 */
export function announceForAccessibility(message: string): void {
  if (Platform.OS !== "web") {
    AccessibilityInfo.announceForAccessibility(message);
  }
}

/**
 * High contrast color set
 */
export interface HighContrastColors {
  text: string;
  background: string;
  primary: string;
  border: string;
  cardBackground: string;
}

export function getHighContrastColors(isDark: boolean): HighContrastColors {
  if (isDark) {
    return {
      text: "#FFFFFF",
      background: "#000000",
      primary: "#66FF66",
      border: "#FFFFFF",
      cardBackground: "#1A1A1A",
    };
  }
  return {
    text: "#000000",
    background: "#FFFFFF",
    primary: "#006600",
    border: "#000000",
    cardBackground: "#F5F5F5",
  };
}

/**
 * Accessible props helper for Pressable / TouchableOpacity
 */
export function accessibleProps(
  label: string,
  hint?: string,
  role: string = "button"
) {
  return {
    accessible: true,
    accessibilityLabel: label,
    accessibilityHint: hint,
    accessibilityRole: role as any,
    ...(Platform.OS === "web"
      ? { role: role === "button" ? ("button" as any) : undefined, "aria-label": label }
      : {}),
  };
}
