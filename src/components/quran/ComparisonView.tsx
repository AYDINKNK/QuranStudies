/**
 * ComparisonView - Side-by-side comparative reading of Quran verses
 * Shows Arabic text alongside one or two selectable translations,
 * with synchronized verse rows and word-tap tooltip support.
 */

import React, { useState, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  FlatList,
  Modal,
  StyleSheet,
  Platform,
  LayoutRectangle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settingsStore';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface VerseData {
  verseNumber: number;
  verseKey: string;
  textArabic: string;
  translations: Record<string, string>;
}

interface ComparisonViewProps {
  verses: VerseData[];
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  backgroundColor: string;
  cardBackground: string;
  borderColor: string;
}

// ---------------------------------------------------------------------------
// Available translations
// ---------------------------------------------------------------------------

interface TranslationOption {
  key: string;
  label: string;
  language: string;
}

const AVAILABLE_TRANSLATIONS: TranslationOption[] = [
  { key: 'Diyanet', label: 'Diyanet', language: 'Turkce' },
  { key: 'Elmalili', label: 'Elmalili', language: 'Turkce' },
  { key: 'Hayrat', label: 'Hayrat', language: 'Turkce' },
  { key: 'Sahih International', label: 'Sahih International', language: 'English' },
  { key: 'Abdel Haleem', label: 'Abdel Haleem', language: 'English' },
  { key: 'Clear Quran', label: 'Clear Quran', language: 'English' },
];

// ---------------------------------------------------------------------------
// Word Tooltip sub-component
// ---------------------------------------------------------------------------

interface WordTooltipProps {
  word: string;
  position: { x: number; y: number };
  visible: boolean;
  onClose: () => void;
  primaryColor: string;
  cardBackground: string;
  textColor: string;
}

function WordTooltip({
  word,
  position,
  visible,
  onClose,
  primaryColor,
  cardBackground,
  textColor,
}: WordTooltipProps) {
  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.tooltipOverlay} onPress={onClose}>
        <View
          style={[
            styles.tooltipContainer,
            {
              backgroundColor: cardBackground,
              top: Math.max(60, position.y - 80),
              left: Math.max(16, position.x - 100),
            },
          ]}
        >
          <View style={styles.tooltipArrow} />
          <Text
            style={[
              styles.tooltipWord,
              { color: primaryColor, writingDirection: 'rtl', textAlign: 'center' },
            ]}
          >
            {word}
          </Text>
          <View style={[styles.tooltipDivider, { backgroundColor: `${textColor}15` }]} />
          <Text style={[styles.tooltipHint, { color: `${textColor}80` }]}>
            Kelime anlami icin sozluk entegrasyonu gereklidir
          </Text>
        </View>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Translation Picker sub-component
// ---------------------------------------------------------------------------

interface TranslationPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (key: string) => void;
  selectedKey: string;
  disabledKey?: string;
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  cardBackground: string;
}

function TranslationPicker({
  visible,
  onClose,
  onSelect,
  selectedKey,
  disabledKey,
  primaryColor,
  textColor,
  secondaryTextColor,
  cardBackground,
}: TranslationPickerProps) {
  const grouped = useMemo(() => {
    const groups: Record<string, TranslationOption[]> = {};
    for (const t of AVAILABLE_TRANSLATIONS) {
      if (!groups[t.language]) groups[t.language] = [];
      groups[t.language].push(t);
    }
    return groups;
  }, []);

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.pickerOverlay} onPress={onClose}>
        <View style={[styles.pickerModal, { backgroundColor: cardBackground }]}>
          {/* Header */}
          <View style={styles.pickerHeader}>
            <Text style={[styles.pickerTitle, { color: textColor }]}>Meal Secimi</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={textColor} />
            </Pressable>
          </View>

          {/* Grouped list */}
          <ScrollView style={styles.pickerList} showsVerticalScrollIndicator={false}>
            {Object.entries(grouped).map(([language, translations]) => (
              <View key={language}>
                <Text style={[styles.pickerGroupHeader, { color: secondaryTextColor }]}>
                  {language}
                </Text>
                {translations.map((translation) => {
                  const isSelected = translation.key === selectedKey;
                  const isDisabled = translation.key === disabledKey;

                  return (
                    <Pressable
                      key={translation.key}
                      onPress={() => {
                        if (!isDisabled) {
                          onSelect(translation.key);
                          onClose();
                        }
                      }}
                      disabled={isDisabled}
                      style={[
                        styles.pickerItem,
                        isSelected && { backgroundColor: `${primaryColor}15` },
                        isDisabled && styles.pickerItemDisabled,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pickerItemText,
                          { color: isDisabled ? `${secondaryTextColor}60` : textColor },
                          isSelected && { color: primaryColor, fontWeight: '700' },
                        ]}
                      >
                        {translation.label}
                      </Text>
                      {isSelected && (
                        <Ionicons name="checkmark-circle" size={22} color={primaryColor} />
                      )}
                      {isDisabled && (
                        <Text style={[styles.pickerDisabledLabel, { color: `${secondaryTextColor}60` }]}>
                          Diger sutunda
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Column Header (dropdown trigger)
// ---------------------------------------------------------------------------

interface ColumnHeaderProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  showChevron?: boolean;
  primaryColor: string;
  textColor: string;
  borderColor: string;
  backgroundColor: string;
}

function ColumnHeader({
  label,
  icon,
  onPress,
  showChevron = false,
  primaryColor,
  textColor,
  borderColor,
  backgroundColor,
}: ColumnHeaderProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.columnHeader,
        { backgroundColor, borderBottomColor: borderColor },
        pressed && onPress && { opacity: 0.7 },
      ]}
    >
      <Ionicons name={icon} size={16} color={primaryColor} />
      <Text style={[styles.columnHeaderText, { color: textColor }]} numberOfLines={1}>
        {label}
      </Text>
      {showChevron && <Ionicons name="chevron-down" size={14} color={primaryColor} />}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Verse Row
// ---------------------------------------------------------------------------

interface VerseRowProps {
  verse: VerseData;
  translation1Key: string;
  translation2Key: string | null;
  showSecondTranslation: boolean;
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  cardBackground: string;
  borderColor: string;
  onWordPress: (word: string, pageX: number, pageY: number) => void;
  arabicFont: string;
  arabicFontSize: number;
}

function VerseRow({
  verse,
  translation1Key,
  translation2Key,
  showSecondTranslation,
  primaryColor,
  textColor,
  secondaryTextColor,
  cardBackground,
  borderColor,
  onWordPress,
  arabicFont,
  arabicFontSize,
}: VerseRowProps) {
  const arabicWords = verse.textArabic.split(/\s+/);
  const translation1Text = verse.translations[translation1Key] || '';
  const translation2Text = translation2Key ? (verse.translations[translation2Key] || '') : '';

  const handleWordPress = useCallback(
    (word: string, event: any) => {
      const { pageX, pageY } = event.nativeEvent;
      onWordPress(word, pageX, pageY);
    },
    [onWordPress],
  );

  return (
    <View style={[styles.verseRow, { borderBottomColor: borderColor }]}>
      {/* Verse number badge */}
      <View style={[styles.verseNumberBadge, { backgroundColor: `${primaryColor}15` }]}>
        <Text style={[styles.verseNumberText, { color: primaryColor }]}>
          {verse.verseNumber}
        </Text>
      </View>

      {/* Columns container */}
      <View style={styles.columnsContainer}>
        {/* Arabic column (always shown) */}
        <View
          style={[
            styles.column,
            styles.arabicColumn,
            { backgroundColor: `${primaryColor}05` },
          ]}
        >
          <Text style={[styles.arabicText, { fontFamily: arabicFont, fontSize: arabicFontSize, lineHeight: arabicFontSize * 1.8 }]} selectable>
            {arabicWords.map((word, idx) => (
              <Text key={idx}>
                <Text
                  onPress={(e) => handleWordPress(word, e)}
                  style={[styles.arabicWord, { color: textColor, fontFamily: arabicFont, fontSize: arabicFontSize }]}
                >
                  {word}
                </Text>
                {idx < arabicWords.length - 1 ? ' ' : ''}
              </Text>
            ))}
          </Text>
        </View>

        {/* Translation 1 column */}
        <View style={[styles.column, styles.translationColumn]}>
          <Text style={[styles.translationText, { color: textColor }]} selectable>
            {translation1Text}
          </Text>
          {!translation1Text && (
            <Text style={[styles.noTranslation, { color: `${secondaryTextColor}80` }]}>
              Meal mevcut degil
            </Text>
          )}
        </View>

        {/* Translation 2 column (optional) */}
        {showSecondTranslation && (
          <View
            style={[
              styles.column,
              styles.translationColumn,
              { borderLeftWidth: 1, borderLeftColor: borderColor },
            ]}
          >
            <Text style={[styles.translationText, { color: textColor }]} selectable>
              {translation2Text}
            </Text>
            {!translation2Text && translation2Key && (
              <Text style={[styles.noTranslation, { color: `${secondaryTextColor}80` }]}>
                Meal mevcut degil
              </Text>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function ComparisonView({
  verses,
  primaryColor,
  textColor,
  secondaryTextColor,
  backgroundColor,
  cardBackground,
  borderColor,
}: ComparisonViewProps) {
  const arabicFont = useSettingsStore((s) => s.arabicFont);
  const arabicFontSize = useSettingsStore((s) => s.arabicFontSize);

  // Translation selection state
  const [translation1Key, setTranslation1Key] = useState<string>('Diyanet');
  const [translation2Key, setTranslation2Key] = useState<string | null>(null);
  const [showSecondColumn, setShowSecondColumn] = useState(false);

  // Picker visibility
  const [picker1Visible, setPicker1Visible] = useState(false);
  const [picker2Visible, setPicker2Visible] = useState(false);

  // Word tooltip state
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipWord, setTooltipWord] = useState('');
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  const flatListRef = useRef<FlatList<VerseData>>(null);

  // Handlers
  const handleWordPress = useCallback((word: string, pageX: number, pageY: number) => {
    setTooltipWord(word);
    setTooltipPosition({ x: pageX, y: pageY });
    setTooltipVisible(true);
  }, []);

  const handleToggleSecondColumn = useCallback(() => {
    if (!showSecondColumn) {
      // When enabling the second column, pick a default that differs from column 1
      const defaultSecond =
        AVAILABLE_TRANSLATIONS.find((t) => t.key !== translation1Key)?.key ||
        AVAILABLE_TRANSLATIONS[0].key;
      setTranslation2Key(defaultSecond);
    } else {
      setTranslation2Key(null);
    }
    setShowSecondColumn((prev) => !prev);
  }, [showSecondColumn, translation1Key]);

  // Render each verse row
  const renderVerse = useCallback(
    ({ item }: { item: VerseData }) => (
      <VerseRow
        verse={item}
        translation1Key={translation1Key}
        translation2Key={translation2Key}
        showSecondTranslation={showSecondColumn}
        primaryColor={primaryColor}
        textColor={textColor}
        secondaryTextColor={secondaryTextColor}
        cardBackground={cardBackground}
        borderColor={borderColor}
        onWordPress={handleWordPress}
        arabicFont={arabicFont}
        arabicFontSize={arabicFontSize}
      />
    ),
    [
      translation1Key,
      translation2Key,
      showSecondColumn,
      primaryColor,
      textColor,
      secondaryTextColor,
      cardBackground,
      borderColor,
      handleWordPress,
      arabicFont,
      arabicFontSize,
    ],
  );

  const keyExtractor = useCallback((item: VerseData) => item.verseKey, []);

  // Empty state
  if (!verses || verses.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <View style={styles.emptyState}>
          <Ionicons name="git-compare-outline" size={48} color={secondaryTextColor} />
          <Text style={[styles.emptyText, { color: secondaryTextColor }]}>
            Karsilastirma icin ayet verisi bulunamadi
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Toolbar */}
      <View style={[styles.toolbar, { backgroundColor: cardBackground, borderBottomColor: borderColor }]}>
        <View style={styles.toolbarLeft}>
          <Ionicons name="git-compare-outline" size={20} color={primaryColor} />
          <Text style={[styles.toolbarTitle, { color: textColor }]}>Karsilastirmali Okuma</Text>
        </View>
        <Pressable
          onPress={handleToggleSecondColumn}
          style={[
            styles.columnToggle,
            {
              backgroundColor: showSecondColumn ? `${primaryColor}20` : `${secondaryTextColor}15`,
              borderColor: showSecondColumn ? `${primaryColor}40` : `${secondaryTextColor}25`,
            },
          ]}
        >
          <Ionicons
            name={showSecondColumn ? 'remove-circle-outline' : 'add-circle-outline'}
            size={16}
            color={showSecondColumn ? primaryColor : secondaryTextColor}
          />
          <Text
            style={[
              styles.columnToggleText,
              { color: showSecondColumn ? primaryColor : secondaryTextColor },
            ]}
          >
            {showSecondColumn ? '2 Meal' : '3. Sutun'}
          </Text>
        </Pressable>
      </View>

      {/* Column Headers */}
      <View style={[styles.columnHeaders, { borderBottomColor: borderColor }]}>
        {/* Arabic header */}
        <View style={[styles.columnHeaderWrapper, styles.arabicColumnHeader]}>
          <ColumnHeader
            label="Arapca"
            icon="text-outline"
            primaryColor={primaryColor}
            textColor={textColor}
            borderColor={borderColor}
            backgroundColor={`${primaryColor}08`}
          />
        </View>

        {/* Translation 1 header */}
        <View style={styles.columnHeaderWrapper}>
          <ColumnHeader
            label={translation1Key}
            icon="language-outline"
            onPress={() => setPicker1Visible(true)}
            showChevron
            primaryColor={primaryColor}
            textColor={textColor}
            borderColor={borderColor}
            backgroundColor={cardBackground}
          />
        </View>

        {/* Translation 2 header (optional) */}
        {showSecondColumn && (
          <View style={styles.columnHeaderWrapper}>
            <ColumnHeader
              label={translation2Key || 'Sec...'}
              icon="language-outline"
              onPress={() => setPicker2Visible(true)}
              showChevron
              primaryColor={primaryColor}
              textColor={textColor}
              borderColor={borderColor}
              backgroundColor={cardBackground}
            />
          </View>
        )}
      </View>

      {/* Verse List */}
      <FlatList
        ref={flatListRef}
        data={verses}
        keyExtractor={keyExtractor}
        renderItem={renderVerse}
        showsVerticalScrollIndicator={true}
        removeClippedSubviews={Platform.OS !== 'web'}
        maxToRenderPerBatch={10}
        windowSize={7}
        initialNumToRender={8}
        contentContainerStyle={styles.listContent}
      />

      {/* Verse count footer */}
      <View style={[styles.footer, { backgroundColor: cardBackground, borderTopColor: borderColor }]}>
        <Text style={[styles.footerText, { color: secondaryTextColor }]}>
          {verses.length} ayet gosteriliyor
        </Text>
      </View>

      {/* Translation Pickers */}
      <TranslationPicker
        visible={picker1Visible}
        onClose={() => setPicker1Visible(false)}
        onSelect={setTranslation1Key}
        selectedKey={translation1Key}
        disabledKey={showSecondColumn ? (translation2Key ?? undefined) : undefined}
        primaryColor={primaryColor}
        textColor={textColor}
        secondaryTextColor={secondaryTextColor}
        cardBackground={cardBackground}
      />

      <TranslationPicker
        visible={picker2Visible}
        onClose={() => setPicker2Visible(false)}
        onSelect={setTranslation2Key}
        selectedKey={translation2Key || ''}
        disabledKey={translation1Key}
        primaryColor={primaryColor}
        textColor={textColor}
        secondaryTextColor={secondaryTextColor}
        cardBackground={cardBackground}
      />

      {/* Word Tooltip */}
      <WordTooltip
        word={tooltipWord}
        position={tooltipPosition}
        visible={tooltipVisible}
        onClose={() => setTooltipVisible(false)}
        primaryColor={primaryColor}
        cardBackground={cardBackground}
        textColor={textColor}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  // Layout
  container: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },

  // Toolbar
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolbarTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  columnToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  columnToggleText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Column Headers
  columnHeaders: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  columnHeaderWrapper: {
    flex: 1,
  },
  arabicColumnHeader: {
    flex: 1,
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 2,
  },
  columnHeaderText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Verse Row
  verseRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    minHeight: 72,
  },
  verseNumberBadge: {
    width: 36,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 14,
  },
  verseNumberText: {
    fontSize: 12,
    fontWeight: '700',
  },
  columnsContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  column: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  arabicColumn: {
    borderRightWidth: 1,
    borderRightColor: 'rgba(128,128,128,0.15)',
  },
  translationColumn: {
    // additional styling handled inline
  },

  // Arabic text
  arabicText: {
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 38,
    fontSize: 22,
    letterSpacing: 0.5,
  },
  arabicWord: {
    fontSize: 22,
    lineHeight: 38,
    letterSpacing: 0.5,
  },

  // Translation text
  translationText: {
    fontSize: 14,
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  noTranslation: {
    fontSize: 13,
    fontStyle: 'italic',
  },

  // List
  listContent: {
    paddingBottom: 16,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Tooltip
  tooltipOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  tooltipContainer: {
    position: 'absolute',
    width: 200,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
  },
  tooltipArrow: {
    position: 'absolute',
    bottom: -6,
    alignSelf: 'center',
    left: '45%' as any,
    width: 12,
    height: 12,
    backgroundColor: 'inherit' as any,
    transform: [{ rotate: '45deg' }],
  },
  tooltipWord: {
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 38,
    marginBottom: 6,
  },
  tooltipDivider: {
    height: 1,
    marginVertical: 8,
  },
  tooltipHint: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },

  // Translation Picker Modal
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  pickerModal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '65%',
    paddingBottom: 34,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.15)',
  },
  pickerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  pickerList: {
    paddingTop: 4,
  },
  pickerGroupHeader: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 6,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    minHeight: 52,
  },
  pickerItemText: {
    fontSize: 16,
    fontWeight: '500',
  },
  pickerItemDisabled: {
    opacity: 0.5,
  },
  pickerDisabledLabel: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});
