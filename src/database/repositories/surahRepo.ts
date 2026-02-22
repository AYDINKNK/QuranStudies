/**
 * Surah Repository - Data access for surahs
 */

import { getDatabase, isNativeDatabase } from '../index';
import { Platform } from 'react-native';

export interface SurahRow {
  id: number;
  name_arabic: string;
  name_turkish: string;
  name_english: string | null;
  name_transliteration: string;
  revelation_type: 'meccan' | 'medinan';
  revelation_order: number | null;
  ayah_count: number;
  bismillah_pre: number;
  start_page: number | null;
  ruku_count: number | null;
}

// Fallback data for web/Electron
let cachedSurahs: SurahRow[] | null = null;

async function getFallbackSurahs(): Promise<SurahRow[]> {
  if (cachedSurahs) return cachedSurahs;

  try {
    const { surahs } = await import('../../data/surahs');
    cachedSurahs = surahs.map(s => ({
      id: s.id,
      name_arabic: s.nameArabic,
      name_turkish: s.nameTurkish,
      name_english: s.nameEnglish,
      name_transliteration: s.nameTransliteration || s.nameEnglish,
      revelation_type: s.revelationType === 'Mekki' ? 'meccan' as const : 'medinan' as const,
      revelation_order: null,
      ayah_count: s.ayahCount,
      bismillah_pre: s.id === 9 ? 0 : 1,
      start_page: s.page,
      ruku_count: null,
    }));
    return cachedSurahs;
  } catch {
    return [];
  }
}

export const surahRepo = {
  /**
   * Get all surahs
   */
  async getAll(): Promise<SurahRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return getFallbackSurahs();
    }

    const db = await getDatabase();
    return db.getAllAsync<SurahRow>(
      'SELECT * FROM surahs ORDER BY id'
    );
  },

  /**
   * Get surah by ID
   */
  async getById(surahId: number): Promise<SurahRow | null> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const surahs = await getFallbackSurahs();
      return surahs.find(s => s.id === surahId) || null;
    }

    const db = await getDatabase();
    return db.getFirstAsync<SurahRow>(
      'SELECT * FROM surahs WHERE id = ?',
      [surahId]
    );
  },

  /**
   * Search surahs by name
   */
  async search(query: string): Promise<SurahRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const surahs = await getFallbackSurahs();
      const q = query.toLowerCase();
      return surahs.filter(s =>
        s.name_turkish.toLowerCase().includes(q) ||
        s.name_arabic.includes(q) ||
        s.name_transliteration.toLowerCase().includes(q) ||
        s.id.toString() === q
      );
    }

    const db = await getDatabase();
    const like = `%${query}%`;
    return db.getAllAsync<SurahRow>(
      `SELECT * FROM surahs
       WHERE name_arabic LIKE ?
          OR name_turkish LIKE ?
          OR name_english LIKE ?
          OR name_transliteration LIKE ?
          OR CAST(id AS TEXT) = ?
       ORDER BY id`,
      [like, like, like, like, query]
    );
  },

  /**
   * Get surahs by revelation type
   */
  async getByRevelationType(type: 'meccan' | 'medinan'): Promise<SurahRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const surahs = await getFallbackSurahs();
      return surahs.filter(s => s.revelation_type === type);
    }

    const db = await getDatabase();
    return db.getAllAsync<SurahRow>(
      'SELECT * FROM surahs WHERE revelation_type = ? ORDER BY id',
      [type]
    );
  },

  /**
   * Get surahs by juz (cüz)
   */
  async getByJuz(juz: number): Promise<SurahRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return []; // Not available in fallback mode
    }

    const db = await getDatabase();
    return db.getAllAsync<SurahRow>(
      `SELECT DISTINCT s.* FROM surahs s
       JOIN ayahs a ON a.surah_id = s.id
       WHERE a.juz = ?
       ORDER BY s.id`,
      [juz]
    );
  },

  /**
   * Insert or update surah
   */
  async upsert(surah: SurahRow): Promise<void> {
    if (Platform.OS === 'web' || !isNativeDatabase()) return;

    const db = await getDatabase();
    await db.runAsync(
      `INSERT OR REPLACE INTO surahs
       (id, name_arabic, name_turkish, name_english, name_transliteration,
        revelation_type, revelation_order, ayah_count, bismillah_pre, start_page, ruku_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        surah.id, surah.name_arabic, surah.name_turkish, surah.name_english,
        surah.name_transliteration, surah.revelation_type, surah.revelation_order,
        surah.ayah_count, surah.bismillah_pre, surah.start_page, surah.ruku_count,
      ]
    );
  },
};
