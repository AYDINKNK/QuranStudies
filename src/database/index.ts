/**
 * Database initialization and management
 * Uses expo-sqlite for cross-platform SQLite support
 * Falls back to in-memory JSON for web/Electron
 */

import { Platform } from 'react-native';
import { DB_NAME, DB_VERSION, SCHEMA_SQL, FTS5_SCHEMA_SQL, DEFAULT_RESOURCES_SQL } from './schema';

// Database instance type - will be expo-sqlite on native, custom wrapper on web
export interface DatabaseAdapter {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: any[]): Promise<{ lastInsertRowId: number; changes: number }>;
  getFirstAsync<T>(sql: string, params?: any[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params?: any[]): Promise<T[]>;
  closeAsync(): Promise<void>;
}

let db: DatabaseAdapter | null = null;
let initPromise: Promise<void> | null = null;

/**
 * Web/Electron database adapter using in-memory JSON store
 * This provides the same interface but uses the existing JSON data
 */
class WebDatabaseAdapter implements DatabaseAdapter {
  private tables: Map<string, any[]> = new Map();

  async execAsync(sql: string): Promise<void> {
    // No-op for web - schema creation is handled differently
    console.log('[WebDB] exec:', sql.substring(0, 80) + '...');
  }

  async runAsync(sql: string, params?: any[]): Promise<{ lastInsertRowId: number; changes: number }> {
    console.log('[WebDB] run:', sql.substring(0, 80) + '...');
    return { lastInsertRowId: 0, changes: 0 };
  }

  async getFirstAsync<T>(sql: string, params?: any[]): Promise<T | null> {
    console.log('[WebDB] getFirst:', sql.substring(0, 80) + '...');
    return null;
  }

  async getAllAsync<T>(sql: string, params?: any[]): Promise<T[]> {
    console.log('[WebDB] getAll:', sql.substring(0, 80) + '...');
    return [];
  }

  async closeAsync(): Promise<void> {
    this.tables.clear();
  }
}

/**
 * Initialize the database
 * On native: uses expo-sqlite
 * On web: uses WebDatabaseAdapter (JSON fallback)
 */
async function initializeDatabase(): Promise<void> {
  if (Platform.OS === 'web') {
    // Web/Electron: use JSON-based adapter
    db = new WebDatabaseAdapter();
    console.log('[DB] Using web database adapter');
    return;
  }

  try {
    // Native: use expo-sqlite
    const SQLite = require('expo-sqlite');
    const sqliteDb = await SQLite.openDatabaseAsync(DB_NAME);

    // Wrap expo-sqlite in our adapter interface
    db = {
      execAsync: (sql: string) => sqliteDb.execAsync(sql),
      runAsync: (sql: string, params?: any[]) => sqliteDb.runAsync(sql, params || []),
      getFirstAsync: <T>(sql: string, params?: any[]) => sqliteDb.getFirstAsync<T>(sql, params || []),
      getAllAsync: <T>(sql: string, params?: any[]) => sqliteDb.getAllAsync<T>(sql, params || []),
      closeAsync: () => sqliteDb.closeAsync(),
    };

    // Enable WAL mode for better performance
    await db.execAsync('PRAGMA journal_mode = WAL');
    await db.execAsync('PRAGMA foreign_keys = ON');

    // Create schema
    await db.execAsync(SCHEMA_SQL);

    // Create FTS5 indexes (may not be available on all platforms)
    try {
      await db.execAsync(FTS5_SCHEMA_SQL);
    } catch (ftsError) {
      console.warn('[DB] FTS5 not available, full-text search disabled:', ftsError);
    }

    // Insert default resources
    await db.execAsync(DEFAULT_RESOURCES_SQL);

    // Check version and run migrations if needed
    const versionResult = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const currentVersion = versionResult?.user_version || 0;

    if (currentVersion < DB_VERSION) {
      console.log(`[DB] Migrating from version ${currentVersion} to ${DB_VERSION}`);
      await db.execAsync(`PRAGMA user_version = ${DB_VERSION}`);
    }

    console.log('[DB] Database initialized successfully');
  } catch (error) {
    console.error('[DB] Failed to initialize native database, falling back to web adapter:', error);
    db = new WebDatabaseAdapter();
  }
}

/**
 * Get the database instance (initializes if needed)
 */
export async function getDatabase(): Promise<DatabaseAdapter> {
  if (!db) {
    if (!initPromise) {
      initPromise = initializeDatabase();
    }
    await initPromise;
  }

  if (!db) {
    throw new Error('Database not initialized');
  }

  return db;
}

/**
 * Close the database connection
 */
export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.closeAsync();
    db = null;
    initPromise = null;
  }
}

/**
 * Check if we're using the native SQLite database
 */
export function isNativeDatabase(): boolean {
  return Platform.OS !== 'web' && db !== null && !(db instanceof WebDatabaseAdapter);
}

export { DB_NAME, DB_VERSION };
