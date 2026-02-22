/**
 * SearchScreen - Full-text search across Quran text and translations
 */

import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { searchService, SearchResult } from '../../services/searchService';
import { surahs } from '../../data/surahs';

interface SearchScreenProps {
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  backgroundColor: string;
  cardBackground: string;
  borderColor: string;
  onNavigateToVerse: (surahId: number, ayahNumber: number) => void;
}

export function SearchScreen({
  primaryColor,
  textColor,
  secondaryTextColor,
  backgroundColor,
  cardBackground,
  borderColor,
  onNavigateToVerse,
}: SearchScreenProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchType, setSearchType] = useState<'all' | 'arabic' | 'translation'>('all');
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      let searchResults: SearchResult[];

      if (searchType === 'arabic') {
        searchResults = await searchService.searchArabic(searchQuery);
      } else if (searchType === 'translation') {
        searchResults = await searchService.searchTranslation(searchQuery);
      } else {
        searchResults = await searchService.search(searchQuery);
      }

      setResults(searchResults);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [searchType]);

  const handleQueryChange = useCallback((text: string) => {
    setQuery(text);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      performSearch(text);
    }, 400);
  }, [performSearch]);

  const handleClear = useCallback(() => {
    setQuery('');
    setResults([]);
    setSearched(false);
  }, []);

  const getSurahName = (surahId: number): string => {
    const surah = surahs.find(s => s.id === surahId);
    return surah?.nameTurkish || `Sure ${surahId}`;
  };

  const highlightMatch = (text: string, searchQuery: string): React.ReactNode => {
    if (!searchQuery.trim()) return text;

    const queryLower = searchQuery.toLowerCase();
    const textLower = text.toLowerCase();
    const index = textLower.indexOf(queryLower);

    if (index === -1) return text;

    const before = text.substring(0, index);
    const match = text.substring(index, index + searchQuery.length);
    const after = text.substring(index + searchQuery.length);

    return (
      <Text>
        {before}
        <Text style={{ backgroundColor: `${primaryColor}30`, fontWeight: '700' }}>
          {match}
        </Text>
        {after}
      </Text>
    );
  };

  const renderResult = ({ item }: { item: SearchResult }) => (
    <Pressable
      style={({ pressed }) => [
        styles.resultCard,
        { backgroundColor: cardBackground, borderColor },
        pressed && styles.resultCardPressed,
      ]}
      onPress={() => onNavigateToVerse(item.surahId, item.ayahNumber)}
    >
      <View style={styles.resultHeader}>
        <View style={[styles.verseKey, { backgroundColor: `${primaryColor}15` }]}>
          <Text style={[styles.verseKeyText, { color: primaryColor }]}>
            {item.surahId}:{item.ayahNumber}
          </Text>
        </View>
        <Text style={[styles.surahName, { color: secondaryTextColor }]}>
          {getSurahName(item.surahId)}
        </Text>
        {item.resourceName && (
          <View style={[styles.sourceBadge, { backgroundColor: `${primaryColor}10` }]}>
            <Text style={[styles.sourceText, { color: primaryColor }]}>
              {item.resourceName}
            </Text>
          </View>
        )}
      </View>
      <Text
        style={[
          styles.resultText,
          { color: textColor },
          item.source === 'arabic' && styles.resultTextArabic,
        ]}
        numberOfLines={3}
      >
        {highlightMatch(item.matchedText, query)}
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Search Input */}
      <View style={styles.searchHeader}>
        <View style={[styles.searchBar, { backgroundColor: cardBackground, borderColor }]}>
          <Ionicons name="search" size={20} color={secondaryTextColor} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Ayet veya meal ara..."
            placeholderTextColor={secondaryTextColor}
            value={query}
            onChangeText={handleQueryChange}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            onSubmitEditing={() => performSearch(query)}
          />
          {query.length > 0 && (
            <Pressable onPress={handleClear} hitSlop={8}>
              <Ionicons name="close-circle" size={20} color={secondaryTextColor} />
            </Pressable>
          )}
        </View>

        {/* Search Type Tabs */}
        <View style={styles.searchTabs}>
          {(['all', 'arabic', 'translation'] as const).map((type) => (
            <Pressable
              key={type}
              style={[
                styles.searchTab,
                searchType === type && { backgroundColor: primaryColor },
              ]}
              onPress={() => {
                setSearchType(type);
                if (query.trim().length >= 2) performSearch(query);
              }}
            >
              <Text
                style={[
                  styles.searchTabText,
                  { color: searchType === type ? '#fff' : secondaryTextColor },
                ]}
              >
                {type === 'all' ? 'Tümü' : type === 'arabic' ? 'Arapça' : 'Meal'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Results */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={primaryColor} />
          <Text style={[styles.statusText, { color: secondaryTextColor }]}>
            Aranıyor...
          </Text>
        </View>
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item, index) => `${item.verseKey}-${item.source}-${index}`}
          renderItem={renderResult}
          contentContainerStyle={styles.resultsList}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListHeaderComponent={
            <Text style={[styles.resultCount, { color: secondaryTextColor }]}>
              {results.length} sonuç bulundu
            </Text>
          }
          showsVerticalScrollIndicator={false}
        />
      ) : searched ? (
        <View style={styles.centerContainer}>
          <Ionicons name="search" size={48} color={secondaryTextColor} />
          <Text style={[styles.emptyTitle, { color: textColor }]}>
            Sonuç bulunamadı
          </Text>
          <Text style={[styles.emptySubtitle, { color: secondaryTextColor }]}>
            "{query}" için sonuç bulunamadı
          </Text>
        </View>
      ) : (
        <View style={styles.centerContainer}>
          <Ionicons name="book-outline" size={48} color={secondaryTextColor} />
          <Text style={[styles.emptyTitle, { color: textColor }]}>
            Kuran'da Ara
          </Text>
          <Text style={[styles.emptySubtitle, { color: secondaryTextColor }]}>
            Arapça metin veya meal içinde arama yapın
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    height: '100%',
  },
  searchTabs: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  searchTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  searchTabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '500',
    marginTop: 8,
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
  resultsList: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  resultCount: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  separator: {
    height: 8,
  },
  resultCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  resultCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.99 }],
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  verseKey: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  verseKeyText: {
    fontSize: 13,
    fontWeight: '700',
  },
  surahName: {
    fontSize: 13,
    fontWeight: '500',
  },
  sourceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sourceText: {
    fontSize: 11,
    fontWeight: '600',
  },
  resultText: {
    fontSize: 15,
    lineHeight: 24,
  },
  resultTextArabic: {
    fontSize: 20,
    lineHeight: 36,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
