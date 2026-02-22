/**
 * SQLite Database Schema for Kuran-ı Kerim Application
 * Uses expo-sqlite for cross-platform support
 */

export const DB_NAME = 'kuran.db';
export const DB_VERSION = 1;

// Schema creation SQL statements
export const SCHEMA_SQL = `
-- Sureler (Surahs)
CREATE TABLE IF NOT EXISTS surahs (
  id INTEGER PRIMARY KEY,
  name_arabic TEXT NOT NULL,
  name_turkish TEXT NOT NULL,
  name_english TEXT,
  name_transliteration TEXT NOT NULL,
  revelation_type TEXT NOT NULL CHECK(revelation_type IN ('meccan', 'medinan')),
  revelation_order INTEGER,
  ayah_count INTEGER NOT NULL,
  bismillah_pre INTEGER DEFAULT 1,
  start_page INTEGER,
  ruku_count INTEGER
);

-- Ayetler (Verses)
CREATE TABLE IF NOT EXISTS ayahs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surah_id INTEGER NOT NULL,
  ayah_number INTEGER NOT NULL,
  text_uthmani TEXT NOT NULL,
  text_simple TEXT,
  text_simple_clean TEXT,
  page INTEGER DEFAULT 0,
  juz INTEGER DEFAULT 0,
  hizb_quarter INTEGER DEFAULT 0,
  manzil INTEGER DEFAULT 0,
  ruku INTEGER DEFAULT 0,
  sajda_type TEXT CHECK(sajda_type IN ('obligatory', 'recommended', NULL)),
  checksum_uthmani TEXT,
  checksum_simple TEXT,
  UNIQUE(surah_id, ayah_number),
  FOREIGN KEY (surah_id) REFERENCES surahs(id)
);

-- Kelimeler (Words - word by word)
CREATE TABLE IF NOT EXISTS words (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ayah_id INTEGER NOT NULL,
  surah_id INTEGER NOT NULL,
  ayah_number INTEGER NOT NULL,
  word_position INTEGER NOT NULL,
  text_uthmani TEXT NOT NULL,
  text_simple TEXT,
  transliteration TEXT,
  root TEXT,
  lemma TEXT,
  pos_tag TEXT,
  translation_tr TEXT,
  translation_en TEXT,
  audio_url TEXT,
  UNIQUE(surah_id, ayah_number, word_position),
  FOREIGN KEY (ayah_id) REFERENCES ayahs(id)
);

-- Kaynaklar (Resources - translation/tafsir metadata)
CREATE TABLE IF NOT EXISTS resources (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  language TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('translation', 'tafsir', 'transliteration')),
  author TEXT,
  slug TEXT UNIQUE,
  is_default INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0
);

-- Ceviriler (Translations)
CREATE TABLE IF NOT EXISTS translations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surah_id INTEGER NOT NULL,
  ayah_number INTEGER NOT NULL,
  resource_id INTEGER NOT NULL,
  text TEXT NOT NULL,
  UNIQUE(surah_id, ayah_number, resource_id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Tefsirler (Tafsirs)
CREATE TABLE IF NOT EXISTS tafsirs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surah_id INTEGER NOT NULL,
  ayah_number INTEGER NOT NULL,
  resource_id INTEGER NOT NULL,
  text TEXT NOT NULL,
  range_start INTEGER,
  range_end INTEGER,
  UNIQUE(surah_id, ayah_number, resource_id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Yer imleri (Bookmarks)
CREATE TABLE IF NOT EXISTS bookmarks (
  id TEXT PRIMARY KEY,
  surah_id INTEGER NOT NULL,
  ayah_number INTEGER NOT NULL,
  collection_id TEXT,
  note TEXT,
  color TEXT DEFAULT '#059669',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (collection_id) REFERENCES collections(id)
);

-- Koleksiyonlar (Collections / Bookmark folders)
CREATE TABLE IF NOT EXISTS collections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#059669',
  icon TEXT DEFAULT 'bookmark',
  sort_order INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Okuma gecmisi (Reading history)
CREATE TABLE IF NOT EXISTS reading_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surah_id INTEGER NOT NULL,
  ayah_number INTEGER NOT NULL,
  page INTEGER,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Son okunan konum (Last reading position per surah)
CREATE TABLE IF NOT EXISTS reading_positions (
  surah_id INTEGER PRIMARY KEY,
  ayah_number INTEGER NOT NULL,
  scroll_offset REAL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Hifz (Memorization progress)
CREATE TABLE IF NOT EXISTS hifz_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surah_id INTEGER NOT NULL,
  ayah_start INTEGER NOT NULL,
  ayah_end INTEGER NOT NULL,
  strength INTEGER DEFAULT 0,
  last_reviewed TEXT,
  next_review TEXT,
  review_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(surah_id, ayah_start, ayah_end)
);

-- Indirilen sesler (Downloaded audio)
CREATE TABLE IF NOT EXISTS downloaded_audio (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surah_id INTEGER NOT NULL,
  reciter_id INTEGER NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER DEFAULT 0,
  downloaded_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(surah_id, reciter_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ayahs_surah ON ayahs(surah_id);
CREATE INDEX IF NOT EXISTS idx_ayahs_page ON ayahs(page);
CREATE INDEX IF NOT EXISTS idx_ayahs_juz ON ayahs(juz);
CREATE INDEX IF NOT EXISTS idx_words_ayah ON words(ayah_id);
CREATE INDEX IF NOT EXISTS idx_words_surah_ayah ON words(surah_id, ayah_number);
CREATE INDEX IF NOT EXISTS idx_words_root ON words(root);
CREATE INDEX IF NOT EXISTS idx_translations_resource ON translations(resource_id);
CREATE INDEX IF NOT EXISTS idx_translations_surah ON translations(surah_id, ayah_number);
CREATE INDEX IF NOT EXISTS idx_tafsirs_resource ON tafsirs(resource_id);
CREATE INDEX IF NOT EXISTS idx_tafsirs_surah ON tafsirs(surah_id, ayah_number);
CREATE INDEX IF NOT EXISTS idx_bookmarks_surah ON bookmarks(surah_id, ayah_number);
CREATE INDEX IF NOT EXISTS idx_bookmarks_collection ON bookmarks(collection_id);
CREATE INDEX IF NOT EXISTS idx_reading_history_ts ON reading_history(timestamp);
CREATE INDEX IF NOT EXISTS idx_hifz_surah ON hifz_progress(surah_id);
`;

// FTS5 full-text search index
export const FTS5_SCHEMA_SQL = `
-- Full-text search for Arabic text (diacritics-insensitive)
CREATE VIRTUAL TABLE IF NOT EXISTS ayah_search USING fts5(
  text_simple_clean,
  surah_id UNINDEXED,
  ayah_number UNINDEXED,
  content='ayahs',
  content_rowid='id',
  tokenize='unicode61 remove_diacritics 2'
);

-- Full-text search for translations
CREATE VIRTUAL TABLE IF NOT EXISTS translation_search USING fts5(
  text,
  surah_id UNINDEXED,
  ayah_number UNINDEXED,
  resource_id UNINDEXED,
  tokenize='unicode61 remove_diacritics 2'
);

-- Triggers to keep FTS in sync with main tables
CREATE TRIGGER IF NOT EXISTS ayah_search_insert AFTER INSERT ON ayahs BEGIN
  INSERT INTO ayah_search(rowid, text_simple_clean, surah_id, ayah_number)
  VALUES (new.id, new.text_simple_clean, new.surah_id, new.ayah_number);
END;

CREATE TRIGGER IF NOT EXISTS ayah_search_delete AFTER DELETE ON ayahs BEGIN
  INSERT INTO ayah_search(ayah_search, rowid, text_simple_clean, surah_id, ayah_number)
  VALUES ('delete', old.id, old.text_simple_clean, old.surah_id, old.ayah_number);
END;

CREATE TRIGGER IF NOT EXISTS ayah_search_update AFTER UPDATE ON ayahs BEGIN
  INSERT INTO ayah_search(ayah_search, rowid, text_simple_clean, surah_id, ayah_number)
  VALUES ('delete', old.id, old.text_simple_clean, old.surah_id, old.ayah_number);
  INSERT INTO ayah_search(rowid, text_simple_clean, surah_id, ayah_number)
  VALUES (new.id, new.text_simple_clean, new.surah_id, new.ayah_number);
END;

CREATE TRIGGER IF NOT EXISTS translation_search_insert AFTER INSERT ON translations BEGIN
  INSERT INTO translation_search(rowid, text, surah_id, ayah_number, resource_id)
  VALUES (new.id, new.text, new.surah_id, new.ayah_number, new.resource_id);
END;
`;

// Default resources (translations and tafsirs)
export const DEFAULT_RESOURCES_SQL = `
-- Turkish Translations
INSERT OR IGNORE INTO resources (id, name, language, type, author, slug, is_default, sort_order)
VALUES
  (77, 'Diyanet İşleri', 'tr', 'translation', 'Diyanet İşleri Başkanlığı', 'diyanet', 1, 1),
  (52, 'Elmalılı Hamdi Yazır', 'tr', 'translation', 'Elmalılı Muhammed Hamdi Yazır', 'elmalili', 0, 2),
  (1001, 'Hayrat Vakfı', 'tr', 'translation', 'Hayrat Neşriyat', 'hayrat', 0, 3),
  (1002, 'Suat Yıldırım', 'tr', 'translation', 'Prof. Dr. Suat Yıldırım', 'suat-yildirim', 0, 4),
  (1003, 'Ali Bulaç', 'tr', 'translation', 'Ali Bulaç', 'ali-bulac', 0, 5),
  (1004, 'Muhammed Esed', 'tr', 'translation', 'Muhammed Esed', 'muhammed-esed-tr', 0, 6);

-- English Translations
INSERT OR IGNORE INTO resources (id, name, language, type, author, slug, is_default, sort_order)
VALUES
  (20, 'Sahih International', 'en', 'translation', 'Saheeh International', 'sahih-intl', 1, 10),
  (85, 'Abdel Haleem', 'en', 'translation', 'M.A.S. Abdel Haleem', 'haleem', 0, 11),
  (131, 'The Clear Quran', 'en', 'translation', 'Dr. Mustafa Khattab', 'clearquran', 0, 12),
  (1005, 'The Study Quran', 'en', 'translation', 'Seyyed Hossein Nasr', 'studyquran', 0, 13),
  (22, 'Pickthall', 'en', 'translation', 'Mohammed Marmaduke Pickthall', 'pickthall', 0, 14),
  (21, 'Yusuf Ali', 'en', 'translation', 'Abdullah Yusuf Ali', 'yusufali', 0, 15),
  (19, 'Muhammad Asad', 'en', 'translation', 'Muhammad Asad', 'asad', 0, 16),
  (17, 'Dr. Ghali', 'en', 'translation', 'Dr. Muhammad Mahmoud Ghali', 'ghali', 0, 17),
  (18, 'Muhsin Khan & Hilali', 'en', 'translation', 'Dr. Muhsin Khan & Dr. Hilali', 'muhsin-khan', 0, 18);

-- Transliteration
INSERT OR IGNORE INTO resources (id, name, language, type, author, slug, is_default, sort_order)
VALUES
  (57, 'Transliteration', 'en', 'transliteration', 'Quran.com', 'transliteration', 1, 100);

-- Turkish Tafsirs
INSERT OR IGNORE INTO resources (id, name, language, type, author, slug, is_default, sort_order)
VALUES
  (2001, 'Kur''an Yolu Tefsiri', 'tr', 'tafsir', 'Diyanet İşleri Başkanlığı', 'kuranyolu', 1, 200),
  (2002, 'Elmalılı Tefsiri', 'tr', 'tafsir', 'Elmalılı Muhammed Hamdi Yazır', 'elmalili-tefsir', 0, 201),
  (2003, 'Hayrat Tefsiri', 'tr', 'tafsir', 'Hayrat Neşriyat', 'hayrat-tefsir', 0, 202);

-- English Tafsirs
INSERT OR IGNORE INTO resources (id, name, language, type, author, slug, is_default, sort_order)
VALUES
  (2010, 'Study Quran Commentary', 'en', 'tafsir', 'Seyyed Hossein Nasr', 'studyquran-commentary', 0, 210);
`;
