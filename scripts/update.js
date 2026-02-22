const fs = require('fs');
const path = require('path');
const target = path.join(__dirname, '..', 'src', 'components', 'Magnifier.tsx');

const newContent = `import React, { useEffect, useRef } from "react";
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

export function Magnifier({
  word,
  language,
  level = 0,
  wordIndex = -1,
  totalWords = 0,
  theme,
}: MagnifierProps) {
  if (!word) {
    return null;
  }

  const levelColor = level > 0 ? getWordLevelColor(word, level) : null;
  const translation = word.translations[language] || word.translations.en;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        {/* Word position counter */}
        {totalWords > 0 && wordIndex >= 0 && (
          <Text style={[styles.wordCounter, { color: theme.textSecondary }]}>
            Kelime {wordIndex + 1}/{totalWords}
          </Text>
        )}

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

        {/* Transliteration (root in Latin form) */}
        {word.root && (
          <Text style={[styles.transliteration, { color: theme.textSecondary }]}>
            {word.root}
          </Text>
        )}

        {/* Root info (always shown when available) */}
        {word.rootArabic && (
          <View style={styles.rootContainer}>
            <Text style={[styles.rootLabel, { color: theme.textSecondary }]}>
              Kok:
            </Text>
            <Text style={[styles.rootText, { color: theme.primary }]}>
              {word.rootArabic}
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
    </View>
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

function AnimatedWord({
  word,
  isCurrentWord,
  wasPreviousWord,
  levelColor,
  theme,
}: {
  word: WordData;
  isCurrentWord: boolean;
  wasPreviousWord: boolean;
  levelColor: string | null;
  theme: { text: string; primary: string };
}) {
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isCurrentWord) {
      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.spring(scale, {
          toValue: 1.08,
          friction: 8,
          tension: 100,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (wasPreviousWord) {
      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      bgOpacity.setValue(0);
      scale.setValue(1);
    }
  }, [isCurrentWord, wasPreviousWord]);

  const animatedBg = bgOpacity.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", theme.primary + "30"],
  });

  return (
    <Animated.Text
      style={[
        styles.word,
        { color: levelColor || theme.text },
        { backgroundColor: animatedBg },
        { transform: [{ scale }] },
        isCurrentWord && styles.currentWord,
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
        const wasPreviousWord = index === previousWordIndex;
        const levelColor = level > 0 ? getWordLevelColor(word, level) : null;

        return (
          <AnimatedWord
            key={index}
            word={word}
            isCurrentWord={isCurrentWord}
            wasPreviousWord={wasPreviousWord}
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
  wordCounter: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
    letterSpacing: 0.5,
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
    marginTop: 4,
    fontStyle: "italic",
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
`;

fs.writeFileSync(target, newContent, 'utf8');
console.log('Updated. Size:', fs.statSync(target).size);
