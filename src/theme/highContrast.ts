/**
 * High-contrast colour scheme for improved accessibility.
 *
 * Both the light and dark palettes are designed to exceed WCAG 2.1 AA
 * contrast requirements (4.5:1 for normal text, 3:1 for large text and
 * UI components).  The token names intentionally mirror `lightTheme` and
 * `darkTheme` from `./colors.ts` so they can be used as drop-in
 * replacements.
 */

import type { Theme } from './colors';

export const highContrastColors: { light: Theme; dark: Theme } = {
  // ------------------------------------------------------------------
  // High Contrast Light
  // ------------------------------------------------------------------
  light: {
    background: '#FFFFFF',
    backgroundSecondary: '#F0F0F0',
    surface: '#FFFFFF',
    surfaceVariant: '#E6E6E6',
    text: '#000000',
    textSecondary: '#333333',
    textTertiary: '#4D4D4D',
    border: '#000000',
    divider: '#000000',
    primary: '#006400',
    primaryVariant: '#004D00',
    secondary: '#B8860B',
    onPrimary: '#FFFFFF',
    onSecondary: '#000000',
    arabicText: '#000000',
    cardBackground: '#F5F5F5',
    tabBarBackground: '#FFFFFF',
    tabBarActive: '#006400',
    tabBarInactive: '#333333',
  },

  // ------------------------------------------------------------------
  // High Contrast Dark
  // ------------------------------------------------------------------
  dark: {
    background: '#000000',
    backgroundSecondary: '#0D0D0D',
    surface: '#121212',
    surfaceVariant: '#1A1A1A',
    text: '#FFFFFF',
    textSecondary: '#CCCCCC',
    textTertiary: '#AAAAAA',
    border: '#FFFFFF',
    divider: '#FFFFFF',
    primary: '#00FF00',
    primaryVariant: '#66FF66',
    secondary: '#FFD700',
    onPrimary: '#000000',
    onSecondary: '#000000',
    arabicText: '#FFFFFF',
    cardBackground: '#1A1A1A',
    tabBarBackground: '#000000',
    tabBarActive: '#00FF00',
    tabBarInactive: '#CCCCCC',
  },
};
