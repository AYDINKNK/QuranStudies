import { useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../../src/hooks";
import { spacing } from "../../../src/theme";
import { useLearningStore } from "../../../src/stores";
import type { LearningCategory } from "../../../src/types";

import wordsData from "../../../src/data/learning/words_300.json";
import wordsExtended from "../../../src/data/learning/words_extended.json";
import twogramData from "../../../src/data/learning/twogram.json";
import thregramData from "../../../src/data/learning/threegram.json";
import rootsData from "../../../src/data/learning/roots.json";

const allWordsData = [...wordsData, ...wordsExtended];

const CATEGORY_DATA: Record<
  LearningCategory,
  { data: unknown[]; count: number }
> = {
  words: { data: allWordsData, count: allWordsData.length },
  twogram: { data: twogramData, count: twogramData.length },
  threegram: { data: thregramData, count: thregramData.length },
  roots: { data: rootsData, count: rootsData.length },
};

// Category colors
const categoryColors = {
  words: {
    gradient: ["#10B981", "#059669"],
    light: "rgba(16, 185, 129, 0.12)",
    text: "#059669",
  },
  twogram: {
    gradient: ["#F59E0B", "#D97706"],
    light: "rgba(245, 158, 11, 0.12)",
    text: "#D97706",
  },
  threegram: {
    gradient: ["#3B82F6", "#2563EB"],
    light: "rgba(59, 130, 246, 0.12)",
    text: "#2563EB",
  },
  roots: {
    gradient: ["#8B5CF6", "#7C3AED"],
    light: "rgba(139, 92, 246, 0.12)",
    text: "#7C3AED",
  },
};

// Modern Category Card
function ModernCategoryCard({
  category,
  title,
  subtitle,
  icon,
  totalCards,
  masteredCards,
  dueCards,
  onPress,
}: {
  category: LearningCategory;
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  totalCards: number;
  masteredCards: number;
  dueCards: number;
  onPress: () => void;
}) {
  const { colors, isDark } = useAppTheme();
  const catColor = categoryColors[category];
  const progress = totalCards > 0 ? (masteredCards / totalCards) * 100 : 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryCard,
        {
          backgroundColor: colors.cardBackground,
          borderColor: colors.cardBorder,
        },
        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
      ]}
    >
      {/* Icon & Title */}
      <View style={styles.categoryHeader}>
        <LinearGradient
          colors={catColor.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.categoryIcon}
        >
          <Ionicons name={icon} size={22} color="#fff" />
        </LinearGradient>
        <View style={styles.categoryTitleContainer}>
          <Text style={[styles.categoryTitle, { color: colors.text }]}>
            {title}
          </Text>
          <Text
            style={[styles.categorySubtitle, { color: colors.textSecondary }]}
          >
            {subtitle}
          </Text>
        </View>
        <View
          style={[
            styles.categoryChevron,
            { backgroundColor: colors.backgroundSecondary },
          ]}
        >
          <Ionicons
            name="chevron-forward"
            size={16}
            color={colors.textTertiary}
          />
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.categoryProgressContainer}>
        <View
          style={[styles.categoryProgressBg, { backgroundColor: catColor.light }]}
        >
          <View
            style={[
              styles.categoryProgressFill,
              {
                width: `${progress}%`,
                backgroundColor: catColor.text,
              },
            ]}
          />
        </View>
      </View>

      {/* Stats */}
      <View style={styles.categoryStats}>
        <View style={styles.categoryStat}>
          <Ionicons name="checkmark-circle" size={14} color={colors.success} />
          <Text style={[styles.categoryStatText, { color: colors.textSecondary }]}>
            {masteredCards} öğrenildi
          </Text>
        </View>
        <View style={styles.categoryStat}>
          <Ionicons name="albums" size={14} color={colors.textTertiary} />
          <Text style={[styles.categoryStatText, { color: colors.textSecondary }]}>
            {totalCards} toplam
          </Text>
        </View>
        {dueCards > 0 && (
          <View
            style={[styles.dueBadge, { backgroundColor: colors.warningLight }]}
          >
            <Text style={[styles.dueBadgeText, { color: colors.warning }]}>
              {dueCards} bekliyor
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function LearnScreen() {
  const { colors, isDark } = useAppTheme();

  const { cardProgress, getCardsForReview, streak, todayReviewed } =
    useLearningStore();

  // Calculate stats for each category
  const categoryStats = useMemo(() => {
    const stats: Record<
      LearningCategory,
      { total: number; mastered: number; due: number }
    > = {
      words: { total: CATEGORY_DATA.words.count, mastered: 0, due: 0 },
      twogram: { total: CATEGORY_DATA.twogram.count, mastered: 0, due: 0 },
      threegram: { total: CATEGORY_DATA.threegram.count, mastered: 0, due: 0 },
      roots: { total: CATEGORY_DATA.roots.count, mastered: 0, due: 0 },
    };

    // Count mastered cards
    Object.values(cardProgress).forEach((card) => {
      if (card.masteryLevel === "mastered") {
        stats[card.category].mastered++;
      }
    });

    // Count due cards
    (["words", "twogram", "threegram", "roots"] as LearningCategory[]).forEach((cat) => {
      stats[cat].due = getCardsForReview(cat, 100).length;
    });

    return stats;
  }, [cardProgress, getCardsForReview]);

  const handleStartSession = useCallback((category: LearningCategory) => {
    router.push(`/learn/session?category=${category}`);
  }, []);

  const totalMastered =
    categoryStats.words.mastered +
    categoryStats.twogram.mastered +
    categoryStats.threegram.mastered +
    categoryStats.roots.mastered;

  const totalCards =
    categoryStats.words.total +
    categoryStats.twogram.total +
    categoryStats.threegram.total +
    categoryStats.roots.total;

  const progressPercent =
    totalCards > 0 ? (totalMastered / totalCards) * 100 : 0;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>
              Günlük çalışma
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>
              Kelime Kartları
            </Text>
          </View>
          <View
            style={[
              styles.streakBadge,
              { backgroundColor: colors.warningLight },
            ]}
          >
            <Ionicons name="flame" size={18} color={colors.warning} />
            <Text style={[styles.streakText, { color: colors.warning }]}>
              {streak}
            </Text>
          </View>
        </View>

        {/* Daily Stats */}
        <View
          style={[
            styles.dailyStats,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <View style={styles.statItem}>
            <View
              style={[
                styles.statIconBg,
                { backgroundColor: colors.successLight },
              ]}
            >
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {todayReviewed}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>
              Bugün
            </Text>
          </View>

          <View
            style={[styles.statDivider, { backgroundColor: colors.divider }]}
          />

          <View style={styles.statItem}>
            <View
              style={[
                styles.statIconBg,
                { backgroundColor: colors.primaryLight },
              ]}
            >
              <Ionicons name="school" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {totalMastered}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>
              Öğrenildi
            </Text>
          </View>

          <View
            style={[styles.statDivider, { backgroundColor: colors.divider }]}
          />

          <View style={styles.statItem}>
            <View
              style={[
                styles.statIconBg,
                { backgroundColor: colors.infoLight },
              ]}
            >
              <Ionicons name="albums" size={20} color={colors.info} />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {totalCards}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>
              Toplam
            </Text>
          </View>
        </View>

        {/* Progress Section */}
        <View
          style={[
            styles.progressCard,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <View style={styles.progressHeader}>
            <Text style={[styles.progressTitle, { color: colors.text }]}>
              Genel İlerleme
            </Text>
            <View
              style={[
                styles.progressBadge,
                { backgroundColor: colors.primaryLight },
              ]}
            >
              <Text style={[styles.progressPercent, { color: colors.primary }]}>
                %{Math.round(progressPercent)}
              </Text>
            </View>
          </View>
          <View
            style={[styles.progressBar, { backgroundColor: colors.backgroundSecondary }]}
          >
            <LinearGradient
              colors={[colors.primaryGradientStart, colors.primaryGradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${progressPercent}%` }]}
            />
          </View>
          <Text
            style={[styles.progressDetail, { color: colors.textSecondary }]}
          >
            {totalMastered} / {totalCards} kart tamamlandı
          </Text>
        </View>

        {/* Categories */}
        <View style={styles.categoriesSection}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
            KATEGORILER
          </Text>

          <ModernCategoryCard
            category="words"
            title="Temel Kelimeler"
            subtitle={`En sık geçen ${categoryStats.words.total} kelime`}
            icon="text"
            totalCards={categoryStats.words.total}
            masteredCards={categoryStats.words.mastered}
            dueCards={categoryStats.words.due}
            onPress={() => handleStartSession("words")}
          />

          <ModernCategoryCard
            category="twogram"
            title="İkili Kelimeler"
            subtitle="Sık kullanılan 2'li gruplar"
            icon="git-merge"
            totalCards={categoryStats.twogram.total}
            masteredCards={categoryStats.twogram.mastered}
            dueCards={categoryStats.twogram.due}
            onPress={() => handleStartSession("twogram")}
          />

          <ModernCategoryCard
            category="threegram"
            title="Üçlü Kelimeler"
            subtitle="Sık kullanılan 3'lü gruplar"
            icon="git-network"
            totalCards={categoryStats.threegram.total}
            masteredCards={categoryStats.threegram.mastered}
            dueCards={categoryStats.threegram.due}
            onPress={() => handleStartSession("threegram")}
          />

          <ModernCategoryCard
            category="roots"
            title="Kök Harfler"
            subtitle="Kur'an'daki 100 temel kök"
            icon="leaf"
            totalCards={categoryStats.roots.total}
            masteredCards={categoryStats.roots.mastered}
            dueCards={categoryStats.roots.due}
            onPress={() => handleStartSession("roots")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  greeting: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  streakText: {
    fontSize: 18,
    fontWeight: "700",
  },
  dailyStats: {
    flexDirection: "row",
    marginHorizontal: spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    marginHorizontal: spacing.md,
  },
  progressCard: {
    marginHorizontal: spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  progressBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: "700",
  },
  progressBar: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
  progressDetail: {
    fontSize: 13,
    marginTop: spacing.sm,
    textAlign: "center",
  },
  categoriesSection: {
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
    marginBottom: spacing.md,
    marginLeft: spacing.xs,
  },
  categoryCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryTitleContainer: {
    flex: 1,
    marginLeft: 14,
  },
  categoryTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 2,
  },
  categorySubtitle: {
    fontSize: 13,
    fontWeight: "400",
  },
  categoryChevron: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryProgressContainer: {
    marginBottom: spacing.md,
  },
  categoryProgressBg: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  categoryProgressFill: {
    height: "100%",
    borderRadius: 3,
  },
  categoryStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  categoryStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  categoryStatText: {
    fontSize: 13,
    fontWeight: "500",
  },
  dueBadge: {
    marginLeft: "auto",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  dueBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
