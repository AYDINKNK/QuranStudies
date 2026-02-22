/**
 * HifzMode - Verse memorization component
 * Features:
 * - Word-by-word reveal (tap to show next word)
 * - Full verse hide/show
 * - Repeat loop controls
 * - Progress tracking
 */

import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HifzModeProps {
  arabicText: string;
  verseNumber: number;
  verseKey: string;
  textColor: string;
  primaryColor: string;
  cardBackground: string;
  onComplete?: () => void;
}

type HifzViewMode = 'full' | 'hidden' | 'word-by-word';

export function HifzMode({
  arabicText,
  verseNumber,
  verseKey,
  textColor,
  primaryColor,
  cardBackground,
  onComplete,
}: HifzModeProps) {
  const [viewMode, setViewMode] = useState<HifzViewMode>('hidden');
  const [revealedWordCount, setRevealedWordCount] = useState(0);

  // Split text into words
  const words = useMemo(() => {
    return arabicText.split(/\s+/).filter(Boolean);
  }, [arabicText]);

  const totalWords = words.length;

  const handleRevealNext = useCallback(() => {
    if (revealedWordCount < totalWords) {
      setRevealedWordCount((prev) => prev + 1);
      if (revealedWordCount + 1 >= totalWords) {
        onComplete?.();
      }
    }
  }, [revealedWordCount, totalWords, onComplete]);

  const handleToggleView = useCallback(() => {
    if (viewMode === 'hidden') {
      setViewMode('full');
    } else if (viewMode === 'full') {
      setViewMode('hidden');
      setRevealedWordCount(0);
    } else {
      setViewMode('hidden');
      setRevealedWordCount(0);
    }
  }, [viewMode]);

  const handleStartWordByWord = useCallback(() => {
    setViewMode('word-by-word');
    setRevealedWordCount(0);
  }, []);

  const handleReset = useCallback(() => {
    setViewMode('hidden');
    setRevealedWordCount(0);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: cardBackground }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.verseNumberBadge, { backgroundColor: primaryColor }]}>
          <Text style={styles.verseNumberText}>{verseNumber}</Text>
        </View>
        <Text style={[styles.modeLabel, { color: primaryColor }]}>
          {viewMode === 'hidden' ? 'Gizli' : viewMode === 'word-by-word' ? `${revealedWordCount}/${totalWords}` : 'Açık'}
        </Text>
      </View>

      {/* Arabic Text Area */}
      <Pressable
        onPress={viewMode === 'word-by-word' ? handleRevealNext : handleToggleView}
        style={styles.textArea}
      >
        {viewMode === 'hidden' ? (
          <View style={styles.hiddenContainer}>
            <Ionicons name="eye-off-outline" size={40} color={primaryColor} />
            <Text style={[styles.hiddenText, { color: textColor }]}>
              Görmek için dokunun
            </Text>
          </View>
        ) : viewMode === 'word-by-word' ? (
          <Text style={[styles.arabicText, { color: textColor }]} selectable>
            {words.map((word, index) => (
              <Text
                key={index}
                style={{
                  color: index < revealedWordCount ? textColor : 'transparent',
                  backgroundColor: index < revealedWordCount ? 'transparent' : `${primaryColor}15`,
                  borderRadius: 4,
                }}
              >
                {word}{' '}
              </Text>
            ))}
          </Text>
        ) : (
          <Text style={[styles.arabicText, { color: textColor }]} selectable>
            {arabicText}
          </Text>
        )}
      </Pressable>

      {/* Progress Bar (word-by-word mode) */}
      {viewMode === 'word-by-word' && (
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { backgroundColor: `${primaryColor}20` }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: primaryColor,
                  width: `${(revealedWordCount / totalWords) * 100}%`,
                },
              ]}
            />
          </View>
        </View>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        <Pressable
          style={[styles.controlButton, { backgroundColor: `${primaryColor}15` }]}
          onPress={handleToggleView}
        >
          <Ionicons
            name={viewMode === 'hidden' ? 'eye-outline' : 'eye-off-outline'}
            size={20}
            color={primaryColor}
          />
          <Text style={[styles.controlText, { color: primaryColor }]}>
            {viewMode === 'hidden' ? 'Göster' : 'Gizle'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.controlButton, { backgroundColor: `${primaryColor}15` }]}
          onPress={handleStartWordByWord}
        >
          <Ionicons name="text-outline" size={20} color={primaryColor} />
          <Text style={[styles.controlText, { color: primaryColor }]}>Kelime Kelime</Text>
        </Pressable>

        <Pressable
          style={[styles.controlButton, { backgroundColor: `${primaryColor}15` }]}
          onPress={handleReset}
        >
          <Ionicons name="refresh-outline" size={20} color={primaryColor} />
          <Text style={[styles.controlText, { color: primaryColor }]}>Sıfırla</Text>
        </Pressable>
      </View>
    </View>
  );
}

/**
 * WordOrderTest - Drag scrambled words into correct order
 */
interface WordOrderTestProps {
  arabicText: string;
  verseNumber: number;
  textColor: string;
  primaryColor: string;
  cardBackground: string;
  onComplete?: (correct: boolean) => void;
}

export function WordOrderTest({
  arabicText,
  verseNumber,
  textColor,
  primaryColor,
  cardBackground,
  onComplete,
}: WordOrderTestProps) {
  const words = useMemo(() => {
    return arabicText.split(/\s+/).filter(Boolean);
  }, [arabicText]);

  // Shuffle words
  const [shuffledWords, setShuffledWords] = useState<string[]>(() => {
    const shuffled = [...words];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  });

  const [selectedOrder, setSelectedOrder] = useState<number[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSelectWord = useCallback((index: number) => {
    if (selectedOrder.includes(index) || isComplete) return;

    const newOrder = [...selectedOrder, index];
    setSelectedOrder(newOrder);

    // Check if all words selected
    if (newOrder.length === shuffledWords.length) {
      const orderedText = newOrder.map((i) => shuffledWords[i]).join(' ');
      const originalText = words.join(' ');
      const correct = orderedText === originalText;
      setIsCorrect(correct);
      setIsComplete(true);
      onComplete?.(correct);
    }
  }, [selectedOrder, shuffledWords, words, isComplete, onComplete]);

  const handleReset = useCallback(() => {
    const shuffled = [...words];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setShuffledWords(shuffled);
    setSelectedOrder([]);
    setIsComplete(false);
    setIsCorrect(false);
  }, [words]);

  return (
    <View style={[styles.container, { backgroundColor: cardBackground }]}>
      <View style={styles.header}>
        <View style={[styles.verseNumberBadge, { backgroundColor: primaryColor }]}>
          <Text style={styles.verseNumberText}>{verseNumber}</Text>
        </View>
        <Text style={[styles.modeLabel, { color: primaryColor }]}>
          Kelime Sıralama Testi
        </Text>
      </View>

      {/* Selected words (answer area) */}
      <View style={[styles.answerArea, { borderColor: isComplete ? (isCorrect ? '#38A169' : '#E53E3E') : `${primaryColor}40` }]}>
        {selectedOrder.length > 0 ? (
          <Text style={[styles.arabicTextSmall, { color: textColor }]}>
            {selectedOrder.map((i) => shuffledWords[i]).join(' ')}
          </Text>
        ) : (
          <Text style={[styles.placeholderText, { color: `${textColor}40` }]}>
            Kelimeleri sırasıyla seçin...
          </Text>
        )}
      </View>

      {/* Shuffled word buttons */}
      <View style={styles.wordGrid}>
        {shuffledWords.map((word, index) => {
          const isSelected = selectedOrder.includes(index);
          return (
            <Pressable
              key={index}
              onPress={() => handleSelectWord(index)}
              style={[
                styles.wordButton,
                {
                  backgroundColor: isSelected ? `${primaryColor}10` : `${primaryColor}20`,
                  borderColor: isSelected ? `${primaryColor}30` : 'transparent',
                  opacity: isSelected ? 0.4 : 1,
                },
              ]}
              disabled={isSelected || isComplete}
            >
              <Text style={[styles.wordButtonText, { color: isSelected ? `${textColor}40` : textColor }]}>
                {word}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Result and reset */}
      {isComplete && (
        <View style={styles.resultContainer}>
          <Ionicons
            name={isCorrect ? 'checkmark-circle' : 'close-circle'}
            size={32}
            color={isCorrect ? '#38A169' : '#E53E3E'}
          />
          <Text style={[styles.resultText, { color: isCorrect ? '#38A169' : '#E53E3E' }]}>
            {isCorrect ? 'Doğru!' : 'Yanlış, tekrar deneyin'}
          </Text>
          <Pressable
            style={[styles.resetButton, { backgroundColor: primaryColor }]}
            onPress={handleReset}
          >
            <Text style={styles.resetButtonText}>Tekrar</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  verseNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verseNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  modeLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 80,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  arabicText: {
    fontSize: 26,
    lineHeight: 52,
    textAlign: 'right',
    letterSpacing: 0.5,
  },
  arabicTextSmall: {
    fontSize: 22,
    lineHeight: 44,
    textAlign: 'right',
    letterSpacing: 0.3,
  },
  hiddenContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  hiddenText: {
    fontSize: 15,
    fontWeight: '500',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  controls: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  controlButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    minHeight: 44,
  },
  controlText: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Word Order Test
  answerArea: {
    minHeight: 60,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    justifyContent: 'center',
  },
  placeholderText: {
    textAlign: 'center',
    fontSize: 15,
  },
  wordGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  wordButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  wordButtonText: {
    fontSize: 20,
    fontWeight: '500',
  },
  resultContainer: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  resultText: {
    fontSize: 17,
    fontWeight: '600',
  },
  resetButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 4,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
