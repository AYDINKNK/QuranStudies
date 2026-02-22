import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { WordData, getWordLevelColor } from "../services/wordTimingService";

interface MagnifierProps {
  word: WordData | null;
  language: "tr" | "en" | "ur" | "hi" | "id" | "bn" | "ru";
  level?: number;
  wordIndex?: number;
  totalWords?: number;
  theme: {
    background: string;
    text: string;
    textSecondary: string;
    primary: string;
  };
}

export function Magnifier({ word, language, level = 0, wordIndex, totalWords, theme }: MagnifierProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const prevWordRef = useRef<string | null>(null);

  // Animate when word changes
  useEffect(() => {
    if (!word) return;

    const currentArabic = word.arabic;
    if (currentArabic !== prevWordRef.current) {
      prevWordRef.current = currentArabic;

      // Scale up then back to normal
      scaleAnim.setValue(0.85);
      opacityAnim.setValue(0.5);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 120,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [word?.arabic]);

  if (!word) {
    return null;
  }

  const levelColor = level > 0 ? getWordLevelColor(word, level) : null;
  const translation = word.translations[language] || word.translations.en;

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: theme.background },
        { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
      ]}
    >
      <View style={styles.content}>
        {/* Arabic Word */}
        <Text
          style={[
            styles.arabicWord,
            { color: levelColor || theme.primary },
          ]}
        >
          {word.arabic}
        </Text>

        {/* Translation */}
        <Text style={[styles.translation, { color: theme.text }]}>
          {translation}
        </Text>

        {/* Transliteration (if available) */}
        {word.transliteration && (
          <Text style={[styles.transliteration, { color: theme.textSecondary }]}>
            {word.transliteration}
          </Text>
        )}

        {/* Root info (if available and level 4) */}
        {word.rootArabic && level === 4 && (
          <View style={styles.rootContainer}>
            <Text style={[styles.rootLabel, { color: theme.textSecondary }]}>
              Kok:
            </Text>
            <Text style={[styles.rootText, { color: theme.primary }]}>
              {word.rootArabic}
            </Text>
          </View>
        )}

        {/* Word position counter */}
        {wordIndex !== undefined && totalWords !== undefined && totalWords > 0 && (
          <View style={styles.positionContainer}>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    backgroundColor: theme.primary,
                    width: `${Math.round(((wordIndex + 1) / totalWords) * 100)}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.positionText, { color: theme.textSecondary }]}>
              Kelime {wordIndex + 1} / {totalWords}
            </Text>
          </View>
        )}
      </View>

      {/* Level indicator */}
      {levelColor && (
        <View style={[styles.levelIndicator, { backgroundColor: levelColor }]}>
          <Text style={styles.levelText}>L{level}</Text>
        </View>
      )}
    </Animated.View>
  );
}

interface WordHighlightProps {
  words: WordData[];
  currentWordIndex: number;
  previousWordIndex?: number;
  level?: number;
  theme: {
    text: string;
    primary: string;
  };
}

function HighlightableWord({
  word,
  isCurrentWord,
  isPreviousWord,
  levelColor,
  theme,
}: {
  word: WordData;
  isCurrentWord: boolean;
  isPreviousWord: boolean;
  levelColor: string | null;
  theme: { text: string; primary: string };
}) {
  const bgAnim = useRef(new Animated.Value(isCurrentWord ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(bgAnim, {
      toValue: isCurrentWord ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isCurrentWord]);

  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", theme.primary + "30"],
  });

  return (
    <Animated.Text
      style={[
        styles.word,
        { color: levelColor || theme.text },
        isCurrentWord && styles.currentWord,
        { backgroundColor: bgColor },
      ]}
    >
      {word.arabic}{" "}
    </Animated.Text>
  );
}

export function WordHighlightVerse({
  words,
  currentWordIndex,
  previousWordIndex = -1,
  level = 0,
  theme,
}: WordHighlightProps) {
  return (
    <View style={styles.verseContainer}>
      {words.map((word, index) => {
        const isCurrentWord = index === currentWordIndex;
        const isPreviousWord = index === previousWordIndex;
        const levelColor = level > 0 ? getWordLevelColor(word, level) : null;

        return (
          <HighlightableWord
            key={index}
            word={word}
            isCurrentWord={isCurrentWord}
            isPreviousWord={isPreviousWord}
            levelColor={levelColor}
            theme={theme}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingVertical: 20,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(76, 175, 80, 0.3)",
  },
  content: {
    flex: 1,
    alignItems: "center",
  },
  arabicWord: {
    fontSize: 42,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
    letterSpacing: 1,
  },
  translation: {
    fontSize: 18,
    textAlign: "center",
    lineHeight: 26,
    fontWeight: "500",
  },
  transliteration: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    fontWeight: "400",
    fontStyle: "italic",
    marginTop: 4,
  },
  rootContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(128, 128, 128, 0.2)",
  },
  rootLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  rootText: {
    fontSize: 18,
    fontWeight: "700",
  },
  positionContainer: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(128, 128, 128, 0.2)",
    alignItems: "center",
    width: "100%",
  },
  progressBarBg: {
    width: "80%",
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(128, 128, 128, 0.2)",
    overflow: "hidden",
    marginBottom: 4,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 2,
  },
  positionText: {
    fontSize: 12,
    fontWeight: "500",
  },
  levelIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 16,
  },
  levelText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  verseContainer: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  word: {
    fontSize: 26,
    lineHeight: 52,
    paddingHorizontal: 4,
    paddingVertical: 6,
    borderRadius: 6,
  },
  currentWord: {
    fontWeight: "700",
  },
});
