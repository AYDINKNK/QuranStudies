import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  Platform,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useMemo, useCallback, useRef } from "react";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../../src/hooks";
import { spacing } from "../../../src/theme";
import { surahs, Surah } from "../../../src/data/surahs";
import { LastReadCard } from "../../../src/components/common/LastReadCard";

// Tefsir-specific accent colors
const tefsirColors = {
  light: {
    primary: "#8B5CF6",
    primaryLight: "rgba(139, 92, 246, 0.12)",
    gradientStart: "#A78BFA",
    gradientEnd: "#8B5CF6",
  },
  dark: {
    primary: "#A78BFA",
    primaryLight: "rgba(167, 139, 250, 0.15)",
    gradientStart: "#C4B5FD",
    gradientEnd: "#A78BFA",
  },
};

// Modern SurahCard Component for Tefsir
function SurahCard({
  surah,
  onPress,
}: {
  surah: Surah;
  onPress: () => void;
}) {
  const { colors, isDark } = useAppTheme();
  const accent = isDark ? tefsirColors.dark : tefsirColors.light;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`${surah.nameTurkish} tefsiri, ${surah.ayahCount} ayet`}
      >
        <View
          style={[
            styles.surahCard,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          {/* Surah Number with Purple Gradient */}
          <LinearGradient
            colors={[accent.gradientStart, accent.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.surahNumber}
          >
            <Text style={styles.surahNumberText}>{surah.id}</Text>
          </LinearGradient>

          {/* Surah Info */}
          <View style={styles.surahInfo}>
            <Text
              style={[styles.surahNameTurkish, { color: colors.text }]}
              numberOfLines={1}
            >
              {surah.nameTurkish}
            </Text>
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Ionicons
                  name="library-outline"
                  size={12}
                  color={colors.textTertiary}
                />
                <Text
                  style={[styles.surahMeta, { color: colors.textSecondary }]}
                >
                  {surah.ayahCount} ayet
                </Text>
              </View>
              <View
                style={[
                  styles.sourceBadge,
                  { backgroundColor: accent.primaryLight },
                ]}
              >
                <Text style={[styles.sourceText, { color: accent.primary }]}>
                  3 Kaynak
                </Text>
              </View>
            </View>
          </View>

          {/* Arabic Name */}
          <View style={styles.surahArabic}>
            <Text style={[styles.surahNameArabic, { color: colors.text }]}>
              {surah.nameArabic}
            </Text>
          </View>

          {/* Chevron */}
          <View
            style={[
              styles.chevronContainer,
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
      </Pressable>
    </Animated.View>
  );
}

// Modern Search Bar
function SearchBar({
  value,
  onChangeText,
  onClear,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
}) {
  const { colors, isDark } = useAppTheme();
  const accent = isDark ? tefsirColors.dark : tefsirColors.light;
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.searchContainer,
        {
          backgroundColor: colors.inputBackground,
          borderColor: isFocused ? accent.primary : colors.border,
          borderWidth: isFocused ? 2 : 1,
        },
      ]}
    >
      <Ionicons
        name="search"
        size={20}
        color={isFocused ? accent.primary : colors.textTertiary}
        style={styles.searchIcon}
      />
      <TextInput
        style={[styles.searchInput, { color: colors.text }]}
        placeholder="Sure adı veya numara ile ara..."
        placeholderTextColor={colors.placeholder}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="Sure ara"
      />
      {value.length > 0 && (
        <Pressable
          onPress={onClear}
          style={[
            styles.clearButton,
            { backgroundColor: colors.backgroundSecondary },
          ]}
          accessibilityLabel="Aramayı temizle"
          hitSlop={8}
        >
          <Ionicons name="close" size={14} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}

// Empty State
function EmptyState({ query }: { query: string }) {
  const { colors, isDark } = useAppTheme();
  const accent = isDark ? tefsirColors.dark : tefsirColors.light;

  return (
    <View style={styles.emptyState}>
      <View
        style={[
          styles.emptyIconContainer,
          { backgroundColor: accent.primaryLight },
        ]}
      >
        <Ionicons name="search" size={32} color={accent.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        Sonuç bulunamadı
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        "{query}" için sure bulunamadı
      </Text>
    </View>
  );
}

export default function TefsirScreen() {
  const { colors, isDark } = useAppTheme();
  const accent = isDark ? tefsirColors.dark : tefsirColors.light;
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSurahs = useMemo(() => {
    if (!searchQuery.trim()) return surahs;

    const query = searchQuery.toLowerCase().trim();
    return surahs.filter(
      (surah) =>
        surah.nameTurkish.toLowerCase().includes(query) ||
        surah.nameArabic.includes(query) ||
        surah.nameEnglish.toLowerCase().includes(query) ||
        surah.id.toString() === query
    );
  }, [searchQuery]);

  const handleSurahPress = useCallback((surah: Surah) => {
    router.push({
      pathname: "/(tabs)/tefsir/[surahId]",
      params: { surahId: surah.id.toString() },
    });
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Surah }) => (
      <SurahCard surah={item} onPress={() => handleSurahPress(item)} />
    ),
    [handleSurahPress]
  );

  const keyExtractor = useCallback((item: Surah) => item.id.toString(), []);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Modern Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>
              Derinlemesine okuyun
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>Tefsir</Text>
          </View>
          <View
            style={[
              styles.statsContainer,
              { backgroundColor: accent.primaryLight },
            ]}
          >
            <Ionicons name="library" size={18} color={accent.primary} />
            <Text style={[styles.statsLabel, { color: accent.primary }]}>
              3 Kaynak
            </Text>
          </View>
        </View>

        {/* Sources Info */}
        <View
          style={[
            styles.sourcesCard,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <View style={styles.sourceItem}>
            <View
              style={[styles.sourceDot, { backgroundColor: accent.primary }]}
            />
            <Text style={[styles.sourceName, { color: colors.text }]}>
              Study Quran
            </Text>
          </View>
          <View style={styles.sourceDivider} />
          <View style={styles.sourceItem}>
            <View
              style={[styles.sourceDot, { backgroundColor: colors.success }]}
            />
            <Text style={[styles.sourceName, { color: colors.text }]}>
              Kur'an Yolu
            </Text>
          </View>
          <View style={styles.sourceDivider} />
          <View style={styles.sourceItem}>
            <View
              style={[styles.sourceDot, { backgroundColor: colors.warning }]}
            />
            <Text style={[styles.sourceName, { color: colors.text }]}>
              Hayrat
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={clearSearch}
        />

        {/* Result Count */}
        {searchQuery.length > 0 && (
          <View style={styles.resultContainer}>
            <View
              style={[
                styles.resultBadge,
                { backgroundColor: accent.primaryLight },
              ]}
            >
              <Text style={[styles.resultCount, { color: accent.primary }]}>
                {filteredSurahs.length} sure bulundu
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Surah List */}
      <FlatList
        data={filteredSurahs}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          filteredSurahs.length === 0 && styles.listContentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          searchQuery.length === 0 ? <LastReadCard context="tefsir" /> : null
        }
        ListEmptyComponent={
          searchQuery.length > 0 ? <EmptyState query={searchQuery} /> : null
        }
        initialNumToRender={12}
        maxToRenderPerBatch={8}
        windowSize={8}
        removeClippedSubviews={Platform.OS !== "web"}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.md,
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
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  statsLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  sourcesCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  sourceItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sourceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sourceName: {
    fontSize: 13,
    fontWeight: "500",
  },
  sourceDivider: {
    width: 1,
    height: 16,
    backgroundColor: "rgba(0,0,0,0.1)",
    marginHorizontal: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    height: "100%",
    fontWeight: "400",
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.sm,
  },
  resultContainer: {
    marginTop: spacing.md,
  },
  resultBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  resultCount: {
    fontSize: 13,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  listContentEmpty: {
    flex: 1,
    justifyContent: "center",
  },
  separator: {
    height: spacing.sm,
  },
  // SurahCard styles
  surahCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: 20,
    borderWidth: 1,
    minHeight: 72,
  },
  surahNumber: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  surahNumberText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  surahInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: "center",
  },
  surahNameTurkish: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  surahMeta: {
    fontSize: 13,
    fontWeight: "500",
  },
  sourceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sourceText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  surahArabic: {
    alignItems: "flex-end",
    marginRight: 8,
  },
  surahNameArabic: {
    fontSize: 20,
    fontWeight: "600",
  },
  chevronContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  // Empty State styles
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing["3xl"],
  },
  emptyIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
});
