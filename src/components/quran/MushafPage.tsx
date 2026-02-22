/**
 * MushafPage - Renders a single Mushaf page with justified Arabic text
 * Each page in the standard Mushaf (Medina/Uthmani) has 15 lines
 */

import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { surahs } from '../../data/surahs';
import { useSettingsStore } from '../../stores/settingsStore';

export interface MushafVerse {
  surahId: number;
  verseNumber: number;
  text: string;
  verseKey: string;
}

interface MushafPageProps {
  pageNumber: number;
  juzNumber: number;
  hizbNumber: number;
  verses: MushafVerse[];
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  backgroundColor: string;
  cardBackground: string;
  fontSize?: number;
  isCurrentVerse?: string | null;
  onVersePress?: (verseKey: string) => void;
}

export function MushafPage({
  pageNumber,
  juzNumber,
  hizbNumber,
  verses,
  primaryColor,
  textColor,
  secondaryTextColor,
  backgroundColor,
  cardBackground,
  fontSize = 22,
  isCurrentVerse,
  onVersePress,
}: MushafPageProps) {
  const arabicFont = useSettingsStore((s) => s.arabicFont);
  // Group verses by surah and detect surah starts
  const pageContent = useMemo(() => {
    const content: Array<{
      type: 'surah-header' | 'bismillah' | 'verse-line';
      surahId?: number;
      surahName?: string;
      surahNameArabic?: string;
      text?: string;
      verseKey?: string;
      verseNumber?: number;
      isFirstVerse?: boolean;
    }> = [];

    let lastSurahId = 0;

    for (const verse of verses) {
      // Check for surah start
      if (verse.surahId !== lastSurahId) {
        const surah = surahs.find(s => s.id === verse.surahId);

        // Add surah header
        content.push({
          type: 'surah-header',
          surahId: verse.surahId,
          surahName: surah?.nameTurkish || `Sure ${verse.surahId}`,
          surahNameArabic: surah?.nameArabic || '',
        });

        // Add bismillah for all surahs except Fatiha (already in text) and Tawbah
        if (verse.surahId !== 1 && verse.surahId !== 9) {
          content.push({ type: 'bismillah' });
        }

        lastSurahId = verse.surahId;
      }

      content.push({
        type: 'verse-line',
        text: verse.text,
        verseKey: verse.verseKey,
        verseNumber: verse.verseNumber,
        surahId: verse.surahId,
        isFirstVerse: verse.verseNumber === 1,
      });
    }

    return content;
  }, [verses]);

  return (
    <View style={[styles.page, { backgroundColor: cardBackground }]}>
      {/* Page Header */}
      <View style={[styles.pageHeader, { borderBottomColor: `${secondaryTextColor}20` }]}>
        <Text style={[styles.pageHeaderText, { color: secondaryTextColor }]}>
          Cüz {juzNumber}
        </Text>
        <Text style={[styles.pageHeaderText, { color: secondaryTextColor }]}>
          {pageNumber}
        </Text>
        <Text style={[styles.pageHeaderText, { color: secondaryTextColor }]}>
          Hizb {hizbNumber}
        </Text>
      </View>

      {/* Page Content */}
      <View style={styles.pageContent}>
        {pageContent.map((item, index) => {
          if (item.type === 'surah-header') {
            return (
              <View key={`header-${item.surahId}`} style={[styles.surahHeader, { backgroundColor: `${primaryColor}10` }]}>
                <View style={styles.surahHeaderDecor}>
                  <View style={[styles.headerLine, { backgroundColor: primaryColor }]} />
                  <Text style={[styles.surahHeaderText, { color: primaryColor }]}>
                    {item.surahNameArabic}
                  </Text>
                  <View style={[styles.headerLine, { backgroundColor: primaryColor }]} />
                </View>
              </View>
            );
          }

          if (item.type === 'bismillah') {
            return (
              <View key={`bismillah-${index}`} style={styles.bismillah}>
                <Text style={[styles.bismillahText, { color: textColor, fontSize: fontSize - 2, fontFamily: arabicFont }]}>
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
                </Text>
              </View>
            );
          }

          // Verse line
          const isCurrent = isCurrentVerse === item.verseKey;
          return (
            <Pressable
              key={item.verseKey}
              style={[
                styles.verseLine,
                isCurrent && { backgroundColor: `${primaryColor}10` },
              ]}
              onPress={() => onVersePress?.(item.verseKey!)}
            >
              <Text
                style={[
                  styles.verseText,
                  {
                    color: isCurrent ? primaryColor : textColor,
                    fontSize,
                    fontFamily: arabicFont,
                    lineHeight: fontSize * 2.2,
                  },
                ]}
                selectable
              >
                {item.text}
                <Text style={[styles.verseMarker, { color: primaryColor, fontSize: fontSize - 4 }]}>
                  {' '}﴿{toArabicNumber(item.verseNumber!)}﴾{' '}
                </Text>
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Convert number to Arabic-Indic numerals
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)]).join('');
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    marginHorizontal: 8,
    marginVertical: 4,
    ...Platform.select({
      web: {
        minHeight: 600,
      },
    }),
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  pageHeaderText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pageContent: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  surahHeader: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 8,
    alignItems: 'center',
  },
  surahHeaderDecor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerLine: {
    height: 1,
    flex: 1,
    opacity: 0.3,
  },
  surahHeaderText: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  bismillah: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  bismillahText: {
    textAlign: 'center',
    lineHeight: 40,
  },
  verseLine: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  verseText: {
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 44,
    letterSpacing: 0.3,
    ...Platform.select({
      web: {
        textAlign: 'justify' as any,
        textAlignLast: 'right' as any,
        direction: 'rtl' as any,
      },
    }),
  },
  verseMarker: {
    fontWeight: '600',
  },
});
