/**
 * Bookmark Repository - Data access for bookmarks and collections
 */

import { getDatabase, isNativeDatabase } from '../index';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface BookmarkRow {
  id: string;
  surah_id: number;
  ayah_number: number;
  collection_id: string | null;
  note: string | null;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface CollectionRow {
  id: string;
  name: string;
  color: string;
  icon: string;
  sort_order: number;
  created_at: string;
  bookmark_count?: number;
}

const BOOKMARKS_STORAGE_KEY = 'bookmarks-v2';
const COLLECTIONS_STORAGE_KEY = 'collections-v2';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

// Fallback for web: use AsyncStorage
async function getFallbackBookmarks(): Promise<BookmarkRow[]> {
  try {
    const data = await AsyncStorage.getItem(BOOKMARKS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

async function saveFallbackBookmarks(bookmarks: BookmarkRow[]): Promise<void> {
  await AsyncStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
}

async function getFallbackCollections(): Promise<CollectionRow[]> {
  try {
    const data = await AsyncStorage.getItem(COLLECTIONS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

async function saveFallbackCollections(collections: CollectionRow[]): Promise<void> {
  await AsyncStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(collections));
}

export const bookmarkRepo = {
  // ===== Bookmarks =====

  async getAll(): Promise<BookmarkRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return getFallbackBookmarks();
    }

    const db = await getDatabase();
    return db.getAllAsync<BookmarkRow>(
      'SELECT * FROM bookmarks ORDER BY created_at DESC'
    );
  },

  async getBySurah(surahId: number): Promise<BookmarkRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackBookmarks();
      return all.filter(b => b.surah_id === surahId);
    }

    const db = await getDatabase();
    return db.getAllAsync<BookmarkRow>(
      'SELECT * FROM bookmarks WHERE surah_id = ? ORDER BY ayah_number',
      [surahId]
    );
  },

  async getByCollection(collectionId: string): Promise<BookmarkRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackBookmarks();
      return all.filter(b => b.collection_id === collectionId);
    }

    const db = await getDatabase();
    return db.getAllAsync<BookmarkRow>(
      'SELECT * FROM bookmarks WHERE collection_id = ? ORDER BY created_at DESC',
      [collectionId]
    );
  },

  async isBookmarked(surahId: number, ayahNumber: number): Promise<boolean> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackBookmarks();
      return all.some(b => b.surah_id === surahId && b.ayah_number === ayahNumber);
    }

    const db = await getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM bookmarks WHERE surah_id = ? AND ayah_number = ?',
      [surahId, ayahNumber]
    );
    return (result?.count || 0) > 0;
  },

  async add(
    surahId: number,
    ayahNumber: number,
    options?: { collectionId?: string; note?: string; color?: string }
  ): Promise<BookmarkRow> {
    const now = new Date().toISOString();
    const bookmark: BookmarkRow = {
      id: generateId(),
      surah_id: surahId,
      ayah_number: ayahNumber,
      collection_id: options?.collectionId || null,
      note: options?.note || null,
      color: options?.color || '#059669',
      created_at: now,
      updated_at: now,
    };

    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackBookmarks();
      all.unshift(bookmark);
      await saveFallbackBookmarks(all);
      return bookmark;
    }

    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO bookmarks (id, surah_id, ayah_number, collection_id, note, color, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [bookmark.id, surahId, ayahNumber, bookmark.collection_id, bookmark.note, bookmark.color, now, now]
    );

    return bookmark;
  },

  async update(id: string, updates: Partial<Pick<BookmarkRow, 'note' | 'color' | 'collection_id'>>): Promise<void> {
    const now = new Date().toISOString();

    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackBookmarks();
      const idx = all.findIndex(b => b.id === id);
      if (idx !== -1) {
        all[idx] = { ...all[idx], ...updates, updated_at: now };
        await saveFallbackBookmarks(all);
      }
      return;
    }

    const db = await getDatabase();
    const setClauses: string[] = ['updated_at = ?'];
    const params: any[] = [now];

    if (updates.note !== undefined) {
      setClauses.push('note = ?');
      params.push(updates.note);
    }
    if (updates.color !== undefined) {
      setClauses.push('color = ?');
      params.push(updates.color);
    }
    if (updates.collection_id !== undefined) {
      setClauses.push('collection_id = ?');
      params.push(updates.collection_id);
    }

    params.push(id);
    await db.runAsync(
      `UPDATE bookmarks SET ${setClauses.join(', ')} WHERE id = ?`,
      params
    );
  },

  async remove(id: string): Promise<void> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackBookmarks();
      await saveFallbackBookmarks(all.filter(b => b.id !== id));
      return;
    }

    const db = await getDatabase();
    await db.runAsync('DELETE FROM bookmarks WHERE id = ?', [id]);
  },

  async removeByVerse(surahId: number, ayahNumber: number): Promise<void> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackBookmarks();
      await saveFallbackBookmarks(
        all.filter(b => !(b.surah_id === surahId && b.ayah_number === ayahNumber))
      );
      return;
    }

    const db = await getDatabase();
    await db.runAsync(
      'DELETE FROM bookmarks WHERE surah_id = ? AND ayah_number = ?',
      [surahId, ayahNumber]
    );
  },

  // ===== Collections =====

  async getAllCollections(): Promise<CollectionRow[]> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      return getFallbackCollections();
    }

    const db = await getDatabase();
    return db.getAllAsync<CollectionRow>(
      `SELECT c.*, COUNT(b.id) as bookmark_count
       FROM collections c
       LEFT JOIN bookmarks b ON b.collection_id = c.id
       GROUP BY c.id
       ORDER BY c.sort_order, c.created_at`
    );
  },

  async addCollection(name: string, options?: { color?: string; icon?: string }): Promise<CollectionRow> {
    const now = new Date().toISOString();
    const collection: CollectionRow = {
      id: generateId(),
      name,
      color: options?.color || '#059669',
      icon: options?.icon || 'bookmark',
      sort_order: 0,
      created_at: now,
    };

    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackCollections();
      all.push(collection);
      await saveFallbackCollections(all);
      return collection;
    }

    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO collections (id, name, color, icon, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [collection.id, name, collection.color, collection.icon, 0, now]
    );

    return collection;
  },

  async updateCollection(id: string, updates: Partial<Pick<CollectionRow, 'name' | 'color' | 'icon'>>): Promise<void> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const all = await getFallbackCollections();
      const idx = all.findIndex(c => c.id === id);
      if (idx !== -1) {
        all[idx] = { ...all[idx], ...updates };
        await saveFallbackCollections(all);
      }
      return;
    }

    const db = await getDatabase();
    const setClauses: string[] = [];
    const params: any[] = [];

    if (updates.name !== undefined) { setClauses.push('name = ?'); params.push(updates.name); }
    if (updates.color !== undefined) { setClauses.push('color = ?'); params.push(updates.color); }
    if (updates.icon !== undefined) { setClauses.push('icon = ?'); params.push(updates.icon); }

    if (setClauses.length === 0) return;
    params.push(id);

    await db.runAsync(
      `UPDATE collections SET ${setClauses.join(', ')} WHERE id = ?`,
      params
    );
  },

  async removeCollection(id: string): Promise<void> {
    if (Platform.OS === 'web' || !isNativeDatabase()) {
      const bookmarks = await getFallbackBookmarks();
      // Move bookmarks to uncategorized
      await saveFallbackBookmarks(
        bookmarks.map(b => b.collection_id === id ? { ...b, collection_id: null } : b)
      );
      const collections = await getFallbackCollections();
      await saveFallbackCollections(collections.filter(c => c.id !== id));
      return;
    }

    const db = await getDatabase();
    // Move bookmarks to uncategorized first
    await db.runAsync('UPDATE bookmarks SET collection_id = NULL WHERE collection_id = ?', [id]);
    await db.runAsync('DELETE FROM collections WHERE id = ?', [id]);
  },
};
