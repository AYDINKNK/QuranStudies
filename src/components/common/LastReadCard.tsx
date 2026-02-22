import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../hooks";
import { useReadingProgressStore } from "../../stores/readingProgressStore";
import { spacing } from "../../theme";
import type { ReadingContext } from "../../types/reading";

function getRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "az önce";
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "dün";
  return `${days} gün önce`;
}

const TEFSIR_SOURCE_NAMES: Record<string, string> = {
  elmalili: "Elmalılı",
  studyquran: "Study Quran",
  kuranyolu: "Kur'an Yolu",
  hayrat: "Hayrat",
  sabuni: "Sâbûnî",
  derveze: "Derveze",
};

interface LastReadCardProps {
  context: ReadingContext;
}

export function LastReadCard({ context }: LastReadCardProps) {
  const { colors } = useAppTheme();
  const position =
    context === "quran"
      ? useReadingProgressStore((s) => s.lastQuranPosition)
      : useReadingProgressStore((s) => s.lastTefsirPosition);

  if (!position) return null;

  const accentColor = context === "quran" ? "#059669" : "#8B5CF6";

  const handleContinue = () => {
    const pathname =
      context === "quran"
        ? "/(tabs)/quran/[surahId]"
        : "/(tabs)/tefsir/[surahId]";

    router.push({
      pathname: pathname as any,
      params: { surahId: position.surahId.toString() },
    });
  };

  return (
    <Pressable
      onPress={handleContinue}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: colors.cardBackground,
          borderColor: colors.cardBorder,
        },
        pressed && { opacity: 0.9 },
      ]}
    >
      {/* Accent top bar */}
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <View style={[styles.iconContainer, { backgroundColor: accentColor + "15" }]}>
            <Ionicons
              name={context === "quran" ? "book-outline" : "document-text-outline"}
              size={20}
              color={accentColor}
            />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            Kaldığınız Yer
          </Text>
        </View>

        <Text style={[styles.surahName, { color: colors.text }]}>
          {position.surahName} Suresi
          {position.verseNumber > 0 && ` \u2022 ${position.verseNumber}. ayet`}
        </Text>

        {position.tefsirSource && (
          <Text style={[styles.meta, { color: accentColor }]}>
            {TEFSIR_SOURCE_NAMES[position.tefsirSource] || position.tefsirSource} Tefsiri
          </Text>
        )}

        <Text style={[styles.timeAgo, { color: colors.textTertiary }]}>
          {getRelativeTime(position.timestamp)}
        </Text>

        <View style={[styles.continueButton, { backgroundColor: accentColor + "12" }]}>
          <Text style={[styles.continueText, { color: accentColor }]}>
            Devam Et
          </Text>
          <Ionicons name="arrow-forward" size={16} color={accentColor} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: spacing.md,
  },
  accentBar: {
    height: 3,
  },
  content: {
    padding: spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  surahName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 4,
  },
  timeAgo: {
    fontSize: 12,
    marginBottom: spacing.md,
  },
  continueButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  continueText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
