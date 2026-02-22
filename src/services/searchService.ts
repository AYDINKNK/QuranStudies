/**
 * Search Service
 * Provides full-text search across Quran text and translations
 * Uses SQLite FTS5 on native, in-memory search on web
 */

import { Platform } from 'react-native';
import { getDatabase, isNativeDatabase } from '../database';

export interface SearchResult {
  surahId: number;
  ayahNumber: number;
  verseKey: string;
  matchedText: string;
  source: 'arabic' | 'translation';
  resourceName?: string;
  surahName?: string;
}

export interface SearchSuggestion {
  text: string;
  type: 'surah' | 'juz' | 'page' | 'topic';
}

/**
 * Remove Arabic diacritics for flexible search
 */
function removeDiacritics(text: string): string {
  // Remove Arabic diacritical marks (harakat)
  return text
    .replace(/[\u064B-\u065F]/g, '') // Fathatan, Dammatan, Kasratan, Fatha, Damma, Kasra, Shadda, Sukun
    .replace(/[\u0610-\u061A]/g, '') // Other marks
    .replace(/[\u06D6-\u06DC]/g, '') // Quran annotation signs
    .replace(/[\u06DF-\u06E4]/g, '') // Small marks
    .replace(/[\u06E7-\u06E8]/g, '')
    .replace(/[\u06EA-\u06ED]/g, '')
    .replace(/\u0670/g, '') // Superscript alef
    .replace(/\u0671/g, '\u0627') // Alef wasla -> alef
    .trim();
}

/**
 * Normalize Arabic text for search
 * - Removes diacritics
 * - Normalizes alef variants
 * - Normalizes ta marbuta
 * - Normalizes ya variants
 */
function normalizeArabic(text: string): string {
  return removeDiacritics(text)
    .replace(/[إأآٱ]/g, 'ا') // Normalize alef variants
    .replace(/ة/g, 'ه') // Ta marbuta -> Ha
    .replace(/ى/g, 'ي') // Alef maksura -> Ya
    .replace(/ؤ/g, 'و') // Waw with hamza
    .replace(/ئ/g, 'ي') // Ya with hamza
    .replace(/\s+/g, ' ')
    .trim();
}

// In-memory search data cache for web
let searchDataCache: Array<{
  surahId: number;
  ayahNumber: number;
  textUthmani: string;
  textSimple: string;
  textNormalized: string;
}> | null = null;

async function getSearchData() {
  if (searchDataCache) return searchDataCache;

  try {
    const quranArabic = require('../data/quran/quran_arabic.json');
    searchDataCache = [];

    for (const surah of quranArabic) {
      for (const verse of surah.verses) {
        searchDataCache.push({
          surahId: surah.id,
          ayahNumber: verse.id,
          textUthmani: verse.text,
          textSimple: verse.text_simple || verse.text,
          textNormalized: normalizeArabic(verse.text_simple || verse.text),
        });
      }
    }

    return searchDataCache;
  } catch {
    return [];
  }
}

export const searchService = {
  /**
   * Search Arabic text
   */
  async searchArabic(query: string, limit: number = 50): Promise<SearchResult[]> {
    const normalizedQuery = normalizeArabic(query);

    if (Platform.OS !== 'web' && isNativeDatabase()) {
      // Use SQLite FTS5
      const db = await getDatabase();
      try {
        const rows = await db.getAllAsync<{
          surah_id: number;
          ayah_number: number;
          text_uthmani: string;
        }>(
          `SELECT a.surah_id, a.ayah_number, a.text_uthmani
           FROM ayahs a
           JOIN ayah_search s ON s.rowid = a.id
           WHERE ayah_search MATCH ?
           ORDER BY rank
           LIMIT ?`,
          [normalizedQuery, limit]
        );

        return rows.map((r) => ({
          surahId: r.surah_id,
          ayahNumber: r.ayah_number,
          verseKey: `${r.surah_id}:${r.ayah_number}`,
          matchedText: r.text_uthmani,
          source: 'arabic' as const,
        }));
      } catch {
        // Fallback to LIKE
        const rows = await db.getAllAsync<{
          surah_id: number;
          ayah_number: number;
          text_uthmani: string;
        }>(
          `SELECT surah_id, ayah_number, text_uthmani FROM ayahs
           WHERE text_simple_clean LIKE ?
           ORDER BY surah_id, ayah_number LIMIT ?`,
          [`%${normalizedQuery}%`, limit]
        );

        return rows.map((r) => ({
          surahId: r.surah_id,
          ayahNumber: r.ayah_number,
          verseKey: `${r.surah_id}:${r.ayah_number}`,
          matchedText: r.text_uthmani,
          source: 'arabic' as const,
        }));
      }
    }

    // Web fallback: in-memory search
    const data = await getSearchData();
    const results: SearchResult[] = [];

    for (const item of data) {
      if (item.textNormalized.includes(normalizedQuery)) {
        results.push({
          surahId: item.surahId,
          ayahNumber: item.ayahNumber,
          verseKey: `${item.surahId}:${item.ayahNumber}`,
          matchedText: item.textUthmani,
          source: 'arabic',
        });

        if (results.length >= limit) break;
      }
    }

    return results;
  },

  /**
   * Search translations
   */
  async searchTranslation(
    query: string,
    language?: string,
    limit: number = 50
  ): Promise<SearchResult[]> {
    if (Platform.OS !== 'web' && isNativeDatabase()) {
      const db = await getDatabase();
      let sql = `SELECT t.surah_id, t.ayah_number, t.text, r.name as resource_name
                 FROM translations t
                 JOIN resources r ON r.id = t.resource_id
                 WHERE t.text LIKE ?`;
      const params: any[] = [`%${query}%`];

      if (language) {
        sql += ' AND r.language = ?';
        params.push(language);
      }

      sql += ' ORDER BY t.surah_id, t.ayah_number LIMIT ?';
      params.push(limit);

      const rows = await db.getAllAsync<{
        surah_id: number;
        ayah_number: number;
        text: string;
        resource_name: string;
      }>(sql, params);

      return rows.map((r) => ({
        surahId: r.surah_id,
        ayahNumber: r.ayah_number,
        verseKey: `${r.surah_id}:${r.ayah_number}`,
        matchedText: r.text,
        source: 'translation' as const,
        resourceName: r.resource_name,
      }));
    }

    // Web fallback: search in local translation files
    try {
      const results: SearchResult[] = [];
      const queryLower = query.toLowerCase();

      // Search Turkish translations
      if (!language || language === 'tr') {
        const turkishData = require('../data/quran/quran_turkish.json');
        for (const surah of turkishData) {
          for (const verse of surah.verses) {
            if (verse.translation && verse.translation.toLowerCase().includes(queryLower)) {
              results.push({
                surahId: surah.id,
                ayahNumber: verse.id,
                verseKey: `${surah.id}:${verse.id}`,
                matchedText: verse.translation,
                source: 'translation',
                resourceName: 'Diyanet',
              });
              if (results.length >= limit) return results;
            }
          }
        }
      }

      // Search English translations
      if (!language || language === 'en') {
        const englishData = require('../data/quran/quran_english.json');
        for (const surah of englishData) {
          for (const verse of surah.verses) {
            if (verse.translation && verse.translation.toLowerCase().includes(queryLower)) {
              results.push({
                surahId: surah.id,
                ayahNumber: verse.id,
                verseKey: `${surah.id}:${verse.id}`,
                matchedText: verse.translation,
                source: 'translation',
                resourceName: 'Sahih International',
              });
              if (results.length >= limit) return results;
            }
          }
        }
      }

      return results;
    } catch {
      return [];
    }
  },

  /**
   * Combined search (Arabic + translations)
   */
  async search(query: string, limit: number = 50): Promise<SearchResult[]> {
    const isArabic = /[\u0600-\u06FF]/.test(query);

    if (isArabic) {
      return searchService.searchArabic(query, limit);
    }

    return searchService.searchTranslation(query, undefined, limit);
  },

  /**
   * Get search suggestions
   */
  getSuggestions(query: string): SearchSuggestion[] {
    const suggestions: SearchSuggestion[] = [];
    const q = query.toLowerCase().trim();

    // Surah name suggestions
    const surahNames = [
      'fatiha', 'bakara', 'al-i imran', 'nisa', 'maide', 'enam', 'araf',
      'enfal', 'tevbe', 'yunus', 'hud', 'yusuf', 'rad', 'ibrahim', 'hicr',
      'nahl', 'isra', 'kehf', 'meryem', 'taha', 'enbiya', 'hac', 'muminun',
      'nur', 'furkan', 'suara', 'neml', 'kasas', 'ankebut', 'rum', 'lokman',
      'secde', 'ahzab', 'sebe', 'fatir', 'yasin', 'saffat', 'sad', 'zumer',
      'mumin', 'fussilet', 'sura', 'zuhruf', 'duhan', 'casiye', 'ahkaf',
      'muhammed', 'fetih', 'hucurat', 'kaf', 'zariyat', 'tur', 'necm', 'kamer',
      'rahman', 'vakia', 'hadid', 'mucadele', 'hasr', 'mumtehine', 'saff',
      'cuma', 'munafikun', 'tegabun', 'talak', 'tahrim', 'mulk', 'kalem',
      'hakka', 'mearic', 'nuh', 'cin', 'muzzemmil', 'muddessir', 'kiyamet',
      'insan', 'murselat', 'nebe', 'naziat', 'abese', 'tekvir', 'infitar',
      'mutaffifin', 'insikak', 'buruc', 'tarik', 'ala', 'gasiye', 'fecr',
      'beled', 'sems', 'leyl', 'duha', 'insirah', 'tin', 'alak', 'kadir',
      'beyyine', 'zilzal', 'adiyat', 'karia', 'tekasur', 'asr', 'humeze',
      'fil', 'kureys', 'maun', 'kevser', 'kafirun', 'nasr', 'tebbet',
      'ihlas', 'felak', 'nas',
    ];

    for (const name of surahNames) {
      if (name.includes(q)) {
        suggestions.push({ text: name, type: 'surah' });
        if (suggestions.length >= 5) break;
      }
    }

    return suggestions;
  },

  /**
   * Normalize Arabic text (exported for use in other components)
   */
  normalizeArabic,
  removeDiacritics,
};
