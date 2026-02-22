/**
 * TajweedText Component
 * Renders Quran text with tajweed color coding for 6 basic rules:
 * - Ghunnah (غنة) - Red
 * - Ikhfa (إخفاء) - Grey
 * - Idgham (إدغام) - Purple
 * - Iqlab (إقلاب) - Orange
 * - Qalqalah (قلقلة) - Blue
 * - Madd (مد) - Green
 */

import React, { useMemo } from 'react';
import { Text, View, StyleSheet } from 'react-native';

// Tajweed color map
export const TAJWEED_COLORS = {
  ghunnah: '#E53E3E', // Red - Ghunnah (nasalization)
  ikhfa: '#718096', // Grey - Ikhfa (hiding)
  idgham: '#805AD5', // Purple - Idgham (merging)
  iqlab: '#DD6B20', // Orange - Iqlab (conversion)
  qalqalah: '#3182CE', // Blue - Qalqalah (echoing)
  madd: '#38A169', // Green - Madd (prolongation)
  normal: 'inherit', // Normal text
} as const;

export type TajweedRule = keyof typeof TAJWEED_COLORS;

export const TAJWEED_RULES: Array<{
  id: TajweedRule;
  nameAr: string;
  nameTr: string;
  nameEn: string;
  color: string;
  description: string;
}> = [
  {
    id: 'ghunnah',
    nameAr: 'غنة',
    nameTr: 'Ğunne',
    nameEn: 'Ghunnah',
    color: TAJWEED_COLORS.ghunnah,
    description: 'Nun ve mim harflerinin genizden çıkan sesi',
  },
  {
    id: 'ikhfa',
    nameAr: 'إخفاء',
    nameTr: 'İhfa',
    nameEn: 'Ikhfa',
    color: TAJWEED_COLORS.ikhfa,
    description: 'Sakin nun veya tenvinin 15 harf öncesinde gizlenmesi',
  },
  {
    id: 'idgham',
    nameAr: 'إدغام',
    nameTr: 'İdğam',
    nameEn: 'Idgham',
    color: TAJWEED_COLORS.idgham,
    description: 'Sakin nun veya tenvinin sonraki harfe katılması',
  },
  {
    id: 'iqlab',
    nameAr: 'إقلاب',
    nameTr: 'İklab',
    nameEn: 'Iqlab',
    color: TAJWEED_COLORS.iqlab,
    description: 'Sakin nun veya tenvinin ba harfinden önce mime dönüşmesi',
  },
  {
    id: 'qalqalah',
    nameAr: 'قلقلة',
    nameTr: 'Kalkale',
    nameEn: 'Qalqalah',
    color: TAJWEED_COLORS.qalqalah,
    description: 'Beş harfin (ق ط ب ج د) sakin durumda titreşimi',
  },
  {
    id: 'madd',
    nameAr: 'مد',
    nameTr: 'Med',
    nameEn: 'Madd',
    color: TAJWEED_COLORS.madd,
    description: 'Elif, vav, ya harflerinin uzatılması',
  },
];

// Tajweed segment
interface TajweedSegment {
  text: string;
  rule: TajweedRule | 'normal';
}

// Qalqalah letters
const QALQALAH_LETTERS = ['ق', 'ط', 'ب', 'ج', 'د'];

// Madd indicators (extended vowels)
const MADD_MARKS = ['\u0653', '\u0654', '\u0655']; // Maddah above, Hamza above, Hamza below

// Ghunnah: Noon with shaddah, Meem with shaddah
const SHADDAH = '\u0651';
const NOON = 'ن';
const MEEM = 'م';

// Tanween marks
const TANWEEN_MARKS = ['\u064B', '\u064C', '\u064D']; // Fathatan, Dammatan, Kasratan

// Sukun
const SUKUN = '\u0652';

// Ikhfa letters (15 letters before which noon sakin/tanween gets ikhfa)
const IKHFA_LETTERS = ['ت', 'ث', 'ج', 'د', 'ذ', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ف', 'ق', 'ك'];

// Idgham letters (6 letters: يرملون)
const IDGHAM_LETTERS = ['ي', 'ر', 'م', 'ل', 'و', 'ن'];

// Iqlab: noon sakin/tanween before ba
const IQLAB_LETTER = 'ب';

/**
 * Simple tajweed analysis - marks basic rules
 * For production, this should use pre-computed tajweed data from QUL/Tarteel
 */
function analyzeTajweed(text: string): TajweedSegment[] {
  const segments: TajweedSegment[] = [];
  let currentSegment = '';
  let currentRule: TajweedRule | 'normal' = 'normal';

  const chars = [...text]; // Handle multi-byte unicode

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const nextBaseChar = getNextBaseChar(chars, i);
    let rule: TajweedRule | 'normal' = 'normal';

    // Check Ghunnah: Noon + Shaddah or Meem + Shaddah
    if ((char === NOON || char === MEEM) && chars[i + 1] === SHADDAH) {
      rule = 'ghunnah';
    }

    // Check Qalqalah: Qalqalah letter + Sukun
    if (QALQALAH_LETTERS.includes(char) && chars[i + 1] === SUKUN) {
      rule = 'qalqalah';
    }

    // Check Madd marks
    if (MADD_MARKS.includes(char)) {
      rule = 'madd';
    }

    // Check for noon sakin / tanween rules
    const isTanween = TANWEEN_MARKS.includes(char);
    const isNoonSakin = char === NOON && chars[i + 1] === SUKUN;

    if (isTanween || isNoonSakin) {
      if (nextBaseChar === IQLAB_LETTER) {
        rule = 'iqlab';
      } else if (nextBaseChar && IDGHAM_LETTERS.includes(nextBaseChar)) {
        rule = 'idgham';
      } else if (nextBaseChar && IKHFA_LETTERS.includes(nextBaseChar)) {
        rule = 'ikhfa';
      }
    }

    // Build segments
    if (rule !== currentRule) {
      if (currentSegment) {
        segments.push({ text: currentSegment, rule: currentRule });
      }
      currentSegment = char;
      currentRule = rule;
    } else {
      currentSegment += char;
    }
  }

  if (currentSegment) {
    segments.push({ text: currentSegment, rule: currentRule });
  }

  return segments;
}

/**
 * Get next base letter (skipping diacritics)
 */
function getNextBaseChar(chars: string[], currentIndex: number): string | null {
  for (let i = currentIndex + 1; i < chars.length; i++) {
    const code = chars[i].charCodeAt(0);
    // Skip combining marks (diacritics) in Arabic Unicode range
    if (code < 0x064B || code > 0x065F) {
      // Skip spaces and non-letter characters
      if (chars[i].trim() && code >= 0x0600 && code <= 0x06FF) {
        return chars[i];
      }
    }
  }
  return null;
}

interface TajweedTextProps {
  text: string;
  style?: any;
  fontSize?: number;
  fontFamily?: string;
  textColor?: string;
  enabled?: boolean;
}

export function TajweedText({
  text,
  style,
  fontSize = 28,
  fontFamily,
  textColor = '#000',
  enabled = true,
}: TajweedTextProps) {
  const segments = useMemo(() => {
    if (!enabled) return [{ text, rule: 'normal' as const }];
    return analyzeTajweed(text);
  }, [text, enabled]);

  const dynamicLineHeight = fontSize * 2.2;

  if (!enabled) {
    return (
      <Text style={[styles.text, { fontSize, fontFamily, lineHeight: dynamicLineHeight, color: textColor }, style]} selectable>
        {text}
      </Text>
    );
  }

  return (
    <Text style={[styles.text, { fontSize, fontFamily, lineHeight: dynamicLineHeight }, style]} selectable>
      {segments.map((segment, index) => (
        <Text
          key={index}
          style={{
            color: segment.rule === 'normal' ? textColor : TAJWEED_COLORS[segment.rule],
            fontWeight: segment.rule !== 'normal' ? '600' : undefined,
          }}
        >
          {segment.text}
        </Text>
      ))}
    </Text>
  );
}

/**
 * Tajweed Legend - shows color meanings
 */
export function TajweedLegend({ compact = false, theme }: { compact?: boolean; theme?: { text?: string; textSecondary?: string; cardBackground?: string } }) {
  return (
    <View style={[styles.legend, compact && styles.legendCompact, theme?.cardBackground ? { backgroundColor: theme.cardBackground } : undefined]}>
      {TAJWEED_RULES.map((rule) => (
        <View key={rule.id} style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: rule.color }]} />
          <Text style={[styles.legendText, theme?.textSecondary ? { color: theme.textSecondary } : undefined]}>
            {compact ? rule.nameTr : `${rule.nameTr} (${rule.nameAr})`}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 56,
    letterSpacing: 0.5,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  legendCompact: {
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
});
