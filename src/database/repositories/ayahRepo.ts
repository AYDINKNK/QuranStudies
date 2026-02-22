/**
 * Ayah Repository - Data access for verses
 */

import { getDatabase, isNativeDatabase } from '../index';
import { Platform } from 'react-native';

export interface AyahRow {
  id: number;
  surah_id: number;
  ayah_number: number;
  text_uthmani: string;
  text_simple: string | null;
  text_simple_clean: string | null;
  page: number;
  juz: number;
  hizb_quarter: number;
  manzil: number;
  ruku: number;
  sajda_type: string | null;
}

export interface AyahWithTranslations extends AyahRow {
  translations: Record<string, string>;
}

// Fallback: use JSON-based data for web
let cachedVerses: Map<number, AyahRow[]> | null = null;

async function getFallbackVerses(surahId: number): Promise<AyahRow[]> {
  if (!cachedVerses) {
    cachedVerses = new Map();
  }

  if (cachedVerses.has(surahId)) {
    return cachedVerses.get(surahId)!;
  }

  try {
    const { getLocalSurah } = await import('../../services/quranLocal');
    const surah = getLocalSurah(surahId);
    if (!surah) return [];

    const verses: AyahRow[] = surah.verses.map((v, i) => ({
      id: (surahId * 1000) + v.verseNumber,
      surah_id: surahId,
      ayah_number: v.verseNumber,
      text_uthmani: v.textArabic,
      text_simple: null,
      text_simple_clean: null,
      page: 0,
      juz: 0,
      hizb_quarter: 0,
      manzil: 0,
      ruku: 0,
      sajda_type: null,
    }));

    cachedVerses.set(surahId, verses);
    return verses;
  } catch {
    return [];
  }
}

export const ayahRepo = {
  /**
   * Get all ayahs for a surah
   */
  async getBySurah(surahId: number): Promise<AyahRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return getFallbackVerses(surahId);
    }

    const db = await getDatabase();
    return db.getAllAsync<AyahRow>(
      'SELECT * FROM ayahs WHERE surah_id = ? ORDER BY ayah_number',
      [surahId]
    );
  },

  /**
   * Get a single ayah
   */
  async getOne(surahId: number, ayahNumber: number): Promise<AyahRow | null> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const verses = await getFallbackVerses(surahId);
      return verses.find(v => v.ayah_number === ayahNumber) || null;
    }

    const db = await getDatabase();
    return db.getFirstAsync<AyahRow>(
      'SELECT * FROM ayahs WHERE surah_id = ? AND ayah_number = ?',
      [surahId, ayahNumber]
    );
  },

  /**
   * Get ayahs by page number
   */
  async getByPage(page: number): Promise<AyahRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return []; // Not available in fallback mode
    }

    const db = await getDatabase();
    return db.getAllAsync<AyahRow>(
      'SELECT * FROM ayahs WHERE page = ? ORDER BY surah_id, ayah_number',
      [page]
    );
  },

  /**
   * Get ayahs by juz
   */
  async getByJuz(juz: number): Promise<AyahRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return [];
    }

    const db = await getDatabase();
    return db.getAllAsync<AyahRow>(
      'SELECT * FROM ayahs WHERE juz = ? ORDER BY surah_id, ayah_number',
      [juz]
    );
  },

  /**
   * Get ayah with all translations
   */
  async getWithTranslations(
    surahId: number,
    ayahNumber: number,
    resourceIds?: number[]
  ): Promise<AyahWithTranslations | null> {
    const ayah = await ayahRepo.getOne(surahId, ayahNumber);
    if (!ayah) return null;

    const translations: Record<string, string> = {};

    if (Platform.OS !== 'web' && isNativeDatabase()) {
      const db = await getDatabase();
      let sql = `SELECT t.text, r.slug FROM translations t
                 JOIN resources r ON r.id = t.resource_id
                 WHERE t.surah_id = ? AND t.ayah_number = ?`;
      const params: any[] = [surahId, ayahNumber];

      if (resourceIds && resourceIds.length > 0) {
        sql += ` AND t.resource_id IN (${resourceIds.map(() => '?').join(',')})`;
        params.push(...resourceIds);
      }

      const rows = await db.getAllAsync<{ text: string; slug: string }>(sql, params);
      for (const row of rows) {
        translations[row.slug] = row.text;
      }
    }

    return { ...ayah, translations };
  },

  /**
   * Search ayahs by text (Arabic)
   */
  async searchArabic(query: string, limit: number = 50): Promise<AyahRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return []; // FTS not available in fallback mode
    }

    const db = await getDatabase();
    try {
      return db.getAllAsync<AyahRow>(
        `SELECT a.* FROM ayahs a
         JOIN ayah_search s ON s.rowid = a.id
         WHERE ayah_search MATCH ?
         ORDER BY rank
         LIMIT ?`,
        [query, limit]
      );
    } catch {
      // Fallback to LIKE search if FTS fails
      return db.getAllAsync<AyahRow>(
        `SELECT * FROM ayahs
         WHERE text_simple_clean LIKE ?
         ORDER BY surah_id, ayah_number
         LIMIT ?`,
        [`%${query}%`, limit]
      );
    }
  },

  /**
   * Search translations
   */
  async searchTranslations(
    query: string,
    language?: string,
    limit: number = 50
  ): Promise<Array<{ surah_id: number; ayah_number: number; text: string; resource_name: string }>> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return [];
    }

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

    return db.getAllAsync(sql, params);
  },

  /**
   * Insert or update ayah
   */
  async upsert(ayah: Omit<AyahRow, 'id'>): Promise<void> {
    if (Platform.OS === 'web' || !isNativeDatabase()) return;

    const db = await getDatabase();
    await db.runAsync(
      `INSERT OR REPLACE INTO ayahs
       (surah_id, ayah_number, text_uthmani, text_simple, text_simple_clean,
        page, juz, hizb_quarter, manzil, ruku, sajda_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ayah.surah_id, ayah.ayah_number, ayah.text_uthmani,
        ayah.text_simple, ayah.text_simple_clean,
        ayah.page, ayah.juz, ayah.hizb_quarter, ayah.manzil,
        ayah.ruku, ayah.sajda_type,
      ]
    );
  },

  /**
   * Bulk insert ayahs (for migration)
   */
  async bulkInsert(ayahs: Omit<AyahRow, 'id'>[]): Promise<void> {
    if (Platform.OS === 'web' || !isNativeDatabase()) return;

    const db = await getDatabase();
    await db.execAsync('BEGIN TRANSACTION');

    try {
      for (const ayah of ayahs) {
        await db.runAsync(
          `INSERT OR REPLACE INTO ayahs
           (surah_id, ayah_number, text_uthmani, text_simple, text_simple_clean,
            page, juz, hizb_quarter, manzil, ruku, sajda_type)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            ayah.surah_id, ayah.ayah_number, ayah.text_uthmani,
            ayah.text_simple, ayah.text_simple_clean,
            ayah.page, ayah.juz, ayah.hizb_quarter, ayah.manzil,
            ayah.ruku, ayah.sajda_type,
          ]
        );
      }
      await db.execAsync('COMMIT');
    } catch (error) {
      await db.execAsync('ROLLBACK');
      throw error;
    }
  },
};
