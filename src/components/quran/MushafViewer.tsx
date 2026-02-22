/**
 * MushafViewer - Page-by-page Mushaf viewer with swipe navigation
 * Displays the Quran in Mushaf layout (604 pages)
 */

import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MushafPage, MushafVerse } from './MushafPage';

interface MushafViewerProps {
  allVerses: Array<{
    surahId: number;
    verseNumber: number;
    text: string;
    verseKey: string;
    pageNumber: number;
    juzNumber: number;
    hizbNumber: number;
  }>;
  initialPage?: number;
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  backgroundColor: string;
  cardBackground: string;
  fontSize?: number;
  currentVerseKey?: string | null;
  onVersePress?: (verseKey: string) => void;
  onPageChange?: (page: number) => void;
}

export function MushafViewer({
  allVerses,
  initialPage = 1,
  primaryColor,
  textColor,
  secondaryTextColor,
  backgroundColor,
  cardBackground,
  fontSize = 22,
  currentVerseKey,
  onVersePress,
  onPageChange,
}: MushafViewerProps) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const flatListRef = useRef<FlatList>(null);
  const windowWidth = Dimensions.get('window').width;

  // Group verses by page
  const pages = useMemo(() => {
    const pageMap = new Map<number, {
      pageNumber: number;
      juzNumber: number;
      hizbNumber: number;
      verses: MushafVerse[];
    }>();

    for (const verse of allVerses) {
      if (!pageMap.has(verse.pageNumber)) {
        pageMap.set(verse.pageNumber, {
          pageNumber: verse.pageNumber,
          juzNumber: verse.juzNumber,
          hizbNumber: verse.hizbNumber,
          verses: [],
        });
      }
      pageMap.get(verse.pageNumber)!.verses.push({
        surahId: verse.surahId,
        verseNumber: verse.verseNumber,
        text: verse.text,
        verseKey: verse.verseKey,
      });
    }

    return Array.from(pageMap.values()).sort((a, b) => a.pageNumber - b.pageNumber);
  }, [allVerses]);

  // Total pages
  const totalPages = pages.length;

  const goToPage = useCallback((page: number) => {
    const clampedPage = Math.max(1, Math.min(page, totalPages));
    const index = pages.findIndex(p => p.pageNumber === clampedPage);
    if (index >= 0 && flatListRef.current) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
    setCurrentPage(clampedPage);
    onPageChange?.(clampedPage);
  }, [totalPages, pages, onPageChange]);

  const goToPreviousPage = useCallback(() => {
    goToPage(currentPage - 1);
  }, [currentPage, goToPage]);

  const goToNextPage = useCallback(() => {
    goToPage(currentPage + 1);
  }, [currentPage, goToPage]);

  // Track current verse page
  useEffect(() => {
    if (currentVerseKey) {
      const verse = allVerses.find(v => v.verseKey === currentVerseKey);
      if (verse && verse.pageNumber !== currentPage) {
        goToPage(verse.pageNumber);
      }
    }
  }, [currentVerseKey]);

  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const page = viewableItems[0].item.pageNumber;
      setCurrentPage(page);
      onPageChange?.(page);
    }
  }, [onPageChange]);

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  const renderPage = useCallback(({ item }: { item: typeof pages[0] }) => (
    <View style={{ width: windowWidth - 16 }}>
      <MushafPage
        pageNumber={item.pageNumber}
        juzNumber={item.juzNumber}
        hizbNumber={item.hizbNumber}
        verses={item.verses}
        primaryColor={primaryColor}
        textColor={textColor}
        secondaryTextColor={secondaryTextColor}
        backgroundColor={backgroundColor}
        cardBackground={cardBackground}
        fontSize={fontSize}
        isCurrentVerse={currentVerseKey}
        onVersePress={onVersePress}
      />
    </View>
  ), [
    windowWidth, primaryColor, textColor, secondaryTextColor,
    backgroundColor, cardBackground, fontSize, currentVerseKey, onVersePress,
  ]);

  if (pages.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <View style={styles.emptyState}>
          <Ionicons name="book-outline" size={48} color={secondaryTextColor} />
          <Text style={[styles.emptyText, { color: secondaryTextColor }]}>
            Sayfa verisi yükleniyor...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Pages */}
      <FlatList
        ref={flatListRef}
        data={pages}
        keyExtractor={(item) => item.pageNumber.toString()}
        renderItem={renderPage}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        initialScrollIndex={Math.max(0, pages.findIndex(p => p.pageNumber === initialPage))}
        getItemLayout={(_, index) => ({
          length: windowWidth - 16,
          offset: (windowWidth - 16) * index,
          index,
        })}
        // RTL: swipe left for next page (Arabic reading direction)
        inverted={Platform.OS !== 'web'}
        removeClippedSubviews={true}
        maxToRenderPerBatch={3}
        windowSize={5}
      />

      {/* Page Navigation Bar */}
      <View style={[styles.navBar, { backgroundColor: cardBackground }]}>
        <Pressable
          style={({ pressed }) => [
            styles.navButton,
            pressed && styles.navButtonPressed,
          ]}
          onPress={goToPreviousPage}
          disabled={currentPage <= 1}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color={currentPage > 1 ? primaryColor : `${secondaryTextColor}50`}
          />
        </Pressable>

        <View style={styles.pageInfo}>
          <Text style={[styles.pageNumber, { color: textColor }]}>
            Sayfa {currentPage}
          </Text>
          <Text style={[styles.pageTotal, { color: secondaryTextColor }]}>
            / {pages.length > 0 ? pages[pages.length - 1].pageNumber : 604}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.navButton,
            pressed && styles.navButtonPressed,
          ]}
          onPress={goToNextPage}
          disabled={currentPage >= totalPages}
        >
          <Ionicons
            name="chevron-forward"
            size={22}
            color={currentPage < totalPages ? primaryColor : `${secondaryTextColor}50`}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.15)',
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonPressed: {
    opacity: 0.7,
    backgroundColor: 'rgba(128,128,128,0.1)',
  },
  pageInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  pageNumber: {
    fontSize: 18,
    fontWeight: '700',
  },
  pageTotal: {
    fontSize: 14,
    fontWeight: '500',
  },
});
