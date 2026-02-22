/**
 * BookmarkList - Display and manage saved bookmarks
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { bookmarkRepo, BookmarkRow } from '../../database/repositories';
import { surahs } from '../../data/surahs';

interface BookmarkListProps {
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  backgroundColor: string;
  cardBackground: string;
  borderColor: string;
  onNavigateToVerse: (surahId: number, ayahNumber: number) => void;
  filterCollectionId?: number;
}

export function BookmarkList({
  primaryColor,
  textColor,
  secondaryTextColor,
  backgroundColor,
  cardBackground,
  borderColor,
  onNavigateToVerse,
  filterCollectionId,
}: BookmarkListProps) {
  const [bookmarks, setBookmarks] = useState<BookmarkRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'date' | 'surah'>('date');

  const loadBookmarks = useCallback(async () => {
    setLoading(true);
    try {
      let data: BookmarkRow[];
      if (filterCollectionId) {
        data = await bookmarkRepo.getByCollection(filterCollectionId);
      } else {
        data = await bookmarkRepo.getAll();
      }

      // Sort
      if (sortBy === 'surah') {
        data.sort((a, b) => {
          if (a.surah_id !== b.surah_id) return a.surah_id - b.surah_id;
          return a.ayah_number - b.ayah_number;
        });
      } else {
        data.sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }

      setBookmarks(data);
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setLoading(false);
    }
  }, [filterCollectionId, sortBy]);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  const handleRemoveBookmark = async (bookmark: BookmarkRow) => {
    if (Platform.OS === 'web') {
      await bookmarkRepo.removeByVerse(bookmark.surah_id, bookmark.ayah_number);
      loadBookmarks();
      return;
    }

    Alert.alert(
      'Yer İmini Kaldır',
      `${getSurahName(bookmark.surah_id)} ${bookmark.ayah_number}. ayet yer imini kaldırmak istiyor musunuz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Kaldır',
          style: 'destructive',
          onPress: async () => {
            await bookmarkRepo.removeByVerse(bookmark.surah_id, bookmark.ayah_number);
            loadBookmarks();
          },
        },
      ]
    );
  };

  const getSurahName = (surahId: number): string => {
    const surah = surahs.find(s => s.id === surahId);
    return surah?.nameTurkish || `Sure ${surahId}`;
  };

  const getSurahNameArabic = (surahId: number): string => {
    const surah = surahs.find(s => s.id === surahId);
    return surah?.nameArabic || '';
  };

  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const renderBookmark = ({ item }: { item: BookmarkRow }) => (
    <Pressable
      style={({ pressed }) => [
        styles.bookmarkCard,
        { backgroundColor: cardBackground, borderColor },
        pressed && styles.bookmarkCardPressed,
      ]}
      onPress={() => onNavigateToVerse(item.surah_id, item.ayah_number)}
    >
      <View style={styles.bookmarkLeft}>
        <Ionicons
          name="bookmark"
          size={22}
          color={item.color || primaryColor}
        />
        <View style={styles.bookmarkInfo}>
          <Text style={[styles.bookmarkTitle, { color: textColor }]}>
            {getSurahName(item.surah_id)} - Ayet {item.ayah_number}
          </Text>
          <View style={styles.bookmarkMeta}>
            <Text style={[styles.bookmarkSurahAr, { color: secondaryTextColor }]}>
              {getSurahNameArabic(item.surah_id)}
            </Text>
            <Text style={[styles.bookmarkDate, { color: secondaryTextColor }]}>
              {formatDate(item.created_at)}
            </Text>
          </View>
          {item.note && (
            <Text
              style={[styles.bookmarkNote, { color: secondaryTextColor }]}
              numberOfLines={2}
            >
              {item.note}
            </Text>
          )}
        </View>
      </View>
      <Pressable
        onPress={() => handleRemoveBookmark(item)}
        hitSlop={10}
        style={styles.removeButton}
      >
        <Ionicons name="trash-outline" size={18} color={secondaryTextColor} />
      </Pressable>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Sort Controls */}
      <View style={styles.sortBar}>
        <Text style={[styles.sortLabel, { color: secondaryTextColor }]}>
          {bookmarks.length} yer imi
        </Text>
        <View style={styles.sortButtons}>
          <Pressable
            style={[
              styles.sortButton,
              sortBy === 'date' && { backgroundColor: `${primaryColor}15` },
            ]}
            onPress={() => setSortBy('date')}
          >
            <Text
              style={[
                styles.sortButtonText,
                { color: sortBy === 'date' ? primaryColor : secondaryTextColor },
              ]}
            >
              Tarih
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sortButton,
              sortBy === 'surah' && { backgroundColor: `${primaryColor}15` },
            ]}
            onPress={() => setSortBy('surah')}
          >
            <Text
              style={[
                styles.sortButtonText,
                { color: sortBy === 'surah' ? primaryColor : secondaryTextColor },
              ]}
            >
              Sure
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Bookmark List */}
      <FlatList
        data={bookmarks}
        keyExtractor={(item) => `${item.surah_id}-${item.ayah_number}`}
        renderItem={renderBookmark}
        contentContainerStyle={[
          styles.listContent,
          bookmarks.length === 0 && styles.listContentEmpty,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Ionicons name="bookmark-outline" size={48} color={secondaryTextColor} />
              <Text style={[styles.emptyTitle, { color: textColor }]}>
                Henüz yer imi yok
              </Text>
              <Text style={[styles.emptySubtitle, { color: secondaryTextColor }]}>
                Ayetlere yer imi eklemek için ayet kartındaki yer imi simgesine dokunun
              </Text>
            </View>
          ) : null
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sortLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  listContentEmpty: {
    flex: 1,
    justifyContent: 'center',
  },
  separator: {
    height: 8,
  },
  bookmarkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  bookmarkCardPressed: {
    opacity: 0.8,
  },
  bookmarkLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  bookmarkInfo: {
    flex: 1,
    gap: 4,
  },
  bookmarkTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  bookmarkMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bookmarkSurahAr: {
    fontSize: 14,
  },
  bookmarkDate: {
    fontSize: 12,
    fontWeight: '500',
  },
  bookmarkNote: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
    fontStyle: 'italic',
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
