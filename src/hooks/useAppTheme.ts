import { useColorScheme } from "react-native";
import { useMemo } from "react";
import { colors, lightTheme, darkTheme } from "../theme/colors";
import { spacing, borderRadius, shadows } from "../theme/spacing";
import { useSettingsStore } from "../stores/settingsStore";

// Extended theme interface for modern UI
export interface AppThemeColors {
  // Base colors
  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceElevated: string;

  // Card colors
  cardBackground: string;
  cardBackgroundHover: string;
  cardBorder: string;

  // Text colors
  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  // Primary colors
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryGradientStart: string;
  primaryGradientEnd: string;

  // Secondary/Accent colors
  accent: string;
  accentLight: string;

  // Semantic colors
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  error: string;
  errorLight: string;
  info: string;
  infoLight: string;

  // UI elements
  border: string;
  borderLight: string;
  divider: string;
  inputBackground: string;
  placeholder: string;

  // Special colors
  overlay: string;
  shadowColor: string;

  // Tab bar
  tabBarBackground: string;
  tabBarActive: string;
  tabBarInactive: string;

  // Arabic text
  arabicText: string;

  // Badge colors
  mekkiBg: string;
  mekkiText: string;
  medeniBg: string;
  medeniText: string;
}

const lightColors: AppThemeColors = {
  // Base
  background: "#FAFBFC",
  backgroundSecondary: "#F3F4F6",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",

  // Cards
  cardBackground: "#FFFFFF",
  cardBackgroundHover: "#F9FAFB",
  cardBorder: "rgba(0, 0, 0, 0.06)",

  // Text
  text: "#111827",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",
  textInverse: "#FFFFFF",

  // Primary - Modern emerald green
  primary: "#059669",
  primaryLight: "#D1FAE5",
  primaryDark: "#047857",
  primaryGradientStart: "#10B981",
  primaryGradientEnd: "#059669",

  // Accent - Warm amber
  accent: "#F59E0B",
  accentLight: "#FEF3C7",

  // Semantic
  success: "#10B981",
  successLight: "#D1FAE5",
  warning: "#F59E0B",
  warningLight: "#FEF3C7",
  error: "#EF4444",
  errorLight: "#FEE2E2",
  info: "#3B82F6",
  infoLight: "#DBEAFE",

  // UI Elements
  border: "#E5E7EB",
  borderLight: "#F3F4F6",
  divider: "#E5E7EB",
  inputBackground: "#F9FAFB",
  placeholder: "#9CA3AF",

  // Special
  overlay: "rgba(0, 0, 0, 0.5)",
  shadowColor: "#000000",

  // Tab bar
  tabBarBackground: "rgba(255, 255, 255, 0.95)",
  tabBarActive: "#059669",
  tabBarInactive: "#9CA3AF",

  // Arabic
  arabicText: "#1F2937",

  // Badges
  mekkiBg: "rgba(139, 92, 246, 0.12)",
  mekkiText: "#7C3AED",
  medeniBg: "rgba(16, 185, 129, 0.12)",
  medeniText: "#059669",
};

const sepiaColors: AppThemeColors = {
  // Base - warm cream/parchment tones
  background: "#F8F1E4",
  backgroundSecondary: "#F0E8D8",
  surface: "#FFFBF2",
  surfaceElevated: "#FFFBF2",

  // Cards
  cardBackground: "#FFFBF2",
  cardBackgroundHover: "#F8F1E4",
  cardBorder: "rgba(160, 140, 110, 0.15)",

  // Text - warm soft tones
  text: "#2D2A24",
  textSecondary: "#6B6356",
  textTertiary: "#9C9282",
  textInverse: "#FFFBF2",

  // Primary - emerald green preserved
  primary: "#047857",
  primaryLight: "rgba(4, 120, 87, 0.12)",
  primaryDark: "#065F46",
  primaryGradientStart: "#10B981",
  primaryGradientEnd: "#047857",

  // Accent
  accent: "#B45309",
  accentLight: "rgba(180, 83, 9, 0.12)",

  // Semantic
  success: "#059669",
  successLight: "rgba(5, 150, 105, 0.12)",
  warning: "#D97706",
  warningLight: "rgba(217, 119, 6, 0.12)",
  error: "#DC2626",
  errorLight: "rgba(220, 38, 38, 0.12)",
  info: "#2563EB",
  infoLight: "rgba(37, 99, 235, 0.12)",

  // UI Elements
  border: "#E0D5C3",
  borderLight: "#EDE6D8",
  divider: "#E0D5C3",
  inputBackground: "#F0E8D8",
  placeholder: "#9C9282",

  // Special
  overlay: "rgba(45, 42, 36, 0.5)",
  shadowColor: "#2D2A24",

  // Tab bar
  tabBarBackground: "rgba(248, 241, 228, 0.95)",
  tabBarActive: "#047857",
  tabBarInactive: "#9C9282",

  // Arabic - warm dark
  arabicText: "#1A1714",

  // Badges
  mekkiBg: "rgba(139, 92, 246, 0.12)",
  mekkiText: "#7C3AED",
  medeniBg: "rgba(5, 150, 105, 0.12)",
  medeniText: "#059669",
};

const darkColors: AppThemeColors = {
  // Base
  background: "#0F172A",
  backgroundSecondary: "#1E293B",
  surface: "#1E293B",
  surfaceElevated: "#334155",

  // Cards
  cardBackground: "#1E293B",
  cardBackgroundHover: "#334155",
  cardBorder: "rgba(255, 255, 255, 0.08)",

  // Text
  text: "#F9FAFB",
  textSecondary: "#D1D5DB",
  textTertiary: "#9CA3AF",
  textInverse: "#111827",

  // Primary - Brighter for dark mode
  primary: "#34D399",
  primaryLight: "rgba(52, 211, 153, 0.15)",
  primaryDark: "#10B981",
  primaryGradientStart: "#6EE7B7",
  primaryGradientEnd: "#34D399",

  // Accent
  accent: "#FBBF24",
  accentLight: "rgba(251, 191, 36, 0.15)",

  // Semantic
  success: "#34D399",
  successLight: "rgba(52, 211, 153, 0.15)",
  warning: "#FBBF24",
  warningLight: "rgba(251, 191, 36, 0.15)",
  error: "#F87171",
  errorLight: "rgba(248, 113, 113, 0.15)",
  info: "#60A5FA",
  infoLight: "rgba(96, 165, 250, 0.15)",

  // UI Elements
  border: "#334155",
  borderLight: "#475569",
  divider: "#334155",
  inputBackground: "#334155",
  placeholder: "#6B7280",

  // Special
  overlay: "rgba(0, 0, 0, 0.7)",
  shadowColor: "#000000",

  // Tab bar
  tabBarBackground: "rgba(15, 23, 42, 0.95)",
  tabBarActive: "#34D399",
  tabBarInactive: "#64748B",

  // Arabic
  arabicText: "#F9FAFB",

  // Badges
  mekkiBg: "rgba(167, 139, 250, 0.2)",
  mekkiText: "#A78BFA",
  medeniBg: "rgba(52, 211, 153, 0.2)",
  medeniText: "#34D399",
};

export interface AppTheme {
  colors: AppThemeColors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  shadows: typeof shadows;
  isDark: boolean;
  isSepia: boolean;
}

export function useAppTheme(): AppTheme {
  const colorScheme = useColorScheme();
  const themeSetting = useSettingsStore((s) => s.theme);

  const theme = useMemo(() => {
    // Resolve theme: system follows OS, others are direct
    let resolvedColors: AppThemeColors;
    let isDark = false;
    let isSepia = false;

    switch (themeSetting) {
      case "dark":
        resolvedColors = darkColors;
        isDark = true;
        break;
      case "sepia":
        resolvedColors = sepiaColors;
        isSepia = true;
        break;
      case "light":
        resolvedColors = lightColors;
        break;
      case "system":
      default:
        isDark = colorScheme === "dark";
        resolvedColors = isDark ? darkColors : lightColors;
        break;
    }

    return {
      colors: resolvedColors,
      spacing,
      borderRadius,
      shadows,
      isDark,
      isSepia,
    };
  }, [themeSetting, colorScheme]);

  return theme;
}

// Export colors for direct use
export { lightColors, darkColors, sepiaColors };
