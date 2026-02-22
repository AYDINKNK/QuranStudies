/**
 * Translation Registry & Download Service
 * Manages additional Quran translations from quran.com API
 * Supports downloading, caching, and serving translations dynamically
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

const QURAN_API_BASE = "https://api.quran.com/api/v4";
const TRANSLATION_CACHE_PREFIX = "translation_cache_";
const TRANSLATION_META_KEY = "translation_downloaded_meta";

export interface TranslationResource {
  id: number; // quran.com API resource ID
  slug: string; // Unique identifier
  name: string; // Display name
  author: string; // Translator name
  language: "tr" | "en" | "ar" | "ur" | "fr" | "de" | "id" | "bn" | "ru";
  languageName: string; // Human-readable language name
  type: "translation" | "tafsir";
  isLocal: boolean; // Available offline (bundled with app)
  isDownloaded: boolean; // Downloaded by user
  downloadSize?: string; // Approximate size
}

// Registry of all available translations
// quran.com API resource IDs
export const TRANSLATION_REGISTRY: TranslationResource[] = [
  // === TURKISH TRANSLATIONS ===
  {
    id: 77,
    slug: "diyanet",
    name: "Diyanet İşleri",
    author: "Diyanet İşleri Başkanlığı",
    language: "tr",
    languageName: "Türkçe",
    type: "translation",
    isLocal: true,
    isDownloaded: true,
  },
  {
    id: 52,
    slug: "elmalili",
    name: "Elmalılı Hamdi Yazır",
    author: "Elmalılı Muhammed Hamdi Yazır",
    language: "tr",
    languageName: "Türkçe",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~2 MB",
  },
  {
    id: 210,
    slug: "hayrat",
    name: "Hayrat Vakfı",
    author: "Hayrat Neşriyat",
    language: "tr",
    languageName: "Türkçe",
    type: "translation",
    isLocal: true,
    isDownloaded: true,
  },
  {
    id: 112,
    slug: "suat-yildirim",
    name: "Suat Yıldırım",
    author: "Prof. Dr. Suat Yıldırım",
    language: "tr",
    languageName: "Türkçe",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~2 MB",
  },
  {
    id: 124,
    slug: "ali-bulac",
    name: "Ali Bulaç",
    author: "Ali Bulaç",
    language: "tr",
    languageName: "Türkçe",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~2 MB",
  },
  {
    id: 210,
    slug: "yazir-meal",
    name: "Elmalılı (Sadeleştirilmiş)",
    author: "Elmalılı Hamdi Yazır (Sadeleştirilmiş)",
    language: "tr",
    languageName: "Türkçe",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~2 MB",
  },

  // === ENGLISH TRANSLATIONS ===
  {
    id: 131,
    slug: "sahih-intl",
    name: "Sahih International",
    author: "Sahih International",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: true,
    isDownloaded: true,
  },
  {
    id: 85,
    slug: "haleem",
    name: "Abdel Haleem",
    author: "M.A.S. Abdel Haleem",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: true,
    isDownloaded: true,
  },
  {
    id: 131,
    slug: "clear-quran",
    name: "The Clear Quran",
    author: "Dr. Mustafa Khattab",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: true,
    isDownloaded: true,
  },
  {
    id: 149,
    slug: "study-quran",
    name: "The Study Quran",
    author: "Seyyed Hossein Nasr",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: true,
    isDownloaded: true,
  },
  {
    id: 17,
    slug: "asad",
    name: "Muhammad Asad",
    author: "Muhammad Asad",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~3 MB",
  },
  {
    id: 19,
    slug: "pickthall",
    name: "Pickthall",
    author: "Mohammed Marmaduke Pickthall",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~2 MB",
  },
  {
    id: 22,
    slug: "yusuf-ali",
    name: "Yusuf Ali",
    author: "Abdullah Yusuf Ali",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~3 MB",
  },
  {
    id: 18,
    slug: "ghali",
    name: "Dr. Ghali",
    author: "Dr. Muhammad Mahmoud Ghali",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~2 MB",
  },
  {
    id: 203,
    slug: "hilali-khan",
    name: "Muhsin Khan & Hilali",
    author: "Dr. Muhammad Muhsin Khan & Dr. Muhammad Taqi-ud-Din Al-Hilali",
    language: "en",
    languageName: "English",
    type: "translation",
    isLocal: false,
    isDownloaded: false,
    downloadSize: "~3 MB",
  },
];

// Clean HTML tags from API response text
function cleanText(text: string): string {
  return text?.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() || "";
}

// In-memory cache for downloaded translations
const memoryCache = new Map<string, Map<string, string>>();

/**
 * Get all available translations for a specific language
 */
export function getAvailableTranslations(
  language?: string
): TranslationResource[] {
  if (language) {
    return TRANSLATION_REGISTRY.filter((t) => t.language === language);
  }
  return TRANSLATION_REGISTRY;
}

/**
 * Get downloaded (available) translations
 */
export async function getDownloadedTranslations(): Promise<
  TranslationResource[]
> {
  const metaStr = await AsyncStorage.getItem(TRANSLATION_META_KEY);
  const downloadedSlugs: string[] = metaStr ? JSON.parse(metaStr) : [];

  return TRANSLATION_REGISTRY.map((t) => ({
    ...t,
    isDownloaded: t.isLocal || downloadedSlugs.includes(t.slug),
  }));
}

/**
 * Download a translation from quran.com API (all 114 surahs)
 * Stores in AsyncStorage for offline use
 */
export async function downloadTranslation(
  slug: string,
  onProgress?: (surah: number, total: number) => void
): Promise<boolean> {
  const resource = TRANSLATION_REGISTRY.find((t) => t.slug === slug);
  if (!resource) {
    console.error(`Translation not found: ${slug}`);
    return false;
  }

  if (resource.isLocal) {
    return true; // Already available locally
  }

  const translationData: Record<string, string> = {};

  try {
    // Download all 114 surahs
    for (let surahId = 1; surahId <= 114; surahId++) {
      onProgress?.(surahId, 114);

      const response = await fetch(
        `${QURAN_API_BASE}/verses/by_chapter/${surahId}?translations=${resource.id}&per_page=300`
      );

      if (!response.ok) {
        console.error(
          `Failed to fetch surah ${surahId} for ${slug}: ${response.status}`
        );
        continue;
      }

      const data = await response.json();
      const verses = data.verses || [];

      for (const verse of verses) {
        const translation = verse.translations?.find(
          (t: { resource_id: number; text: string }) =>
            t.resource_id === resource.id
        );
        if (translation) {
          translationData[verse.verse_key] = cleanText(translation.text);
        }
      }

      // Small delay to avoid rate limiting
      if (surahId % 10 === 0) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    // Save to AsyncStorage
    const cacheKey = `${TRANSLATION_CACHE_PREFIX}${slug}`;
    await AsyncStorage.setItem(cacheKey, JSON.stringify(translationData));

    // Update download metadata
    const metaStr = await AsyncStorage.getItem(TRANSLATION_META_KEY);
    const downloadedSlugs: string[] = metaStr ? JSON.parse(metaStr) : [];
    if (!downloadedSlugs.includes(slug)) {
      downloadedSlugs.push(slug);
      await AsyncStorage.setItem(
        TRANSLATION_META_KEY,
        JSON.stringify(downloadedSlugs)
      );
    }

    // Update memory cache
    const verseMap = new Map<string, string>();
    for (const [key, value] of Object.entries(translationData)) {
      verseMap.set(key, value);
    }
    memoryCache.set(slug, verseMap);

    return true;
  } catch (error) {
    console.error(`Error downloading translation ${slug}:`, error);
    return false;
  }
}

/**
 * Get a translation for a specific verse
 * Returns empty string if not available
 */
export async function getTranslation(
  slug: string,
  verseKey: string
): Promise<string> {
  // Check memory cache first
  if (memoryCache.has(slug)) {
    return memoryCache.get(slug)!.get(verseKey) || "";
  }

  // Check AsyncStorage
  const cacheKey = `${TRANSLATION_CACHE_PREFIX}${slug}`;
  const cached = await AsyncStorage.getItem(cacheKey);

  if (cached) {
    const data: Record<string, string> = JSON.parse(cached);
    // Populate memory cache
    const verseMap = new Map<string, string>();
    for (const [key, value] of Object.entries(data)) {
      verseMap.set(key, value);
    }
    memoryCache.set(slug, verseMap);
    return data[verseKey] || "";
  }

  return "";
}

/**
 * Get translations for an entire surah
 * Returns map of verseKey -> text
 */
export async function getSurahTranslation(
  slug: string,
  surahId: number
): Promise<Map<number, string>> {
  const result = new Map<number, string>();

  // Check memory cache
  if (memoryCache.has(slug)) {
    const cache = memoryCache.get(slug)!;
    for (const [key, value] of cache.entries()) {
      const [s, v] = key.split(":");
      if (parseInt(s) === surahId) {
        result.set(parseInt(v), value);
      }
    }
    if (result.size > 0) return result;
  }

  // Check AsyncStorage
  const cacheKey = `${TRANSLATION_CACHE_PREFIX}${slug}`;
  const cached = await AsyncStorage.getItem(cacheKey);

  if (cached) {
    const data: Record<string, string> = JSON.parse(cached);
    // Populate memory cache for future use
    const verseMap = new Map<string, string>();
    for (const [key, value] of Object.entries(data)) {
      verseMap.set(key, value);
      const [s, v] = key.split(":");
      if (parseInt(s) === surahId) {
        result.set(parseInt(v), value);
      }
    }
    memoryCache.set(slug, verseMap);
    return result;
  }

  // If not downloaded, try fetching from API for this surah only
  const resource = TRANSLATION_REGISTRY.find((t) => t.slug === slug);
  if (resource && !resource.isLocal) {
    try {
      const response = await fetch(
        `${QURAN_API_BASE}/verses/by_chapter/${surahId}?translations=${resource.id}&per_page=300`
      );
      const data = await response.json();
      const verses = data.verses || [];

      for (const verse of verses) {
        const translation = verse.translations?.find(
          (t: { resource_id: number; text: string }) =>
            t.resource_id === resource.id
        );
        if (translation) {
          result.set(verse.verse_number, cleanText(translation.text));
        }
      }
    } catch (error) {
      console.error(`Error fetching ${slug} for surah ${surahId}:`, error);
    }
  }

  return result;
}

/**
 * Remove a downloaded translation
 */
export async function removeTranslation(slug: string): Promise<void> {
  const cacheKey = `${TRANSLATION_CACHE_PREFIX}${slug}`;
  await AsyncStorage.removeItem(cacheKey);
  memoryCache.delete(slug);

  // Update metadata
  const metaStr = await AsyncStorage.getItem(TRANSLATION_META_KEY);
  const downloadedSlugs: string[] = metaStr ? JSON.parse(metaStr) : [];
  const updated = downloadedSlugs.filter((s) => s !== slug);
  await AsyncStorage.setItem(TRANSLATION_META_KEY, JSON.stringify(updated));
}

/**
 * Get download status of all translations
 */
export async function getTranslationStatus(): Promise<
  Array<TranslationResource & { sizeOnDisk?: number }>
> {
  const metaStr = await AsyncStorage.getItem(TRANSLATION_META_KEY);
  const downloadedSlugs: string[] = metaStr ? JSON.parse(metaStr) : [];

  return TRANSLATION_REGISTRY.map((t) => ({
    ...t,
    isDownloaded: t.isLocal || downloadedSlugs.includes(t.slug),
  }));
}

/**
 * Get total storage used by downloaded translations
 */
export async function getTranslationStorageUsed(): Promise<number> {
  let totalSize = 0;
  const metaStr = await AsyncStorage.getItem(TRANSLATION_META_KEY);
  const downloadedSlugs: string[] = metaStr ? JSON.parse(metaStr) : [];

  for (const slug of downloadedSlugs) {
    const cacheKey = `${TRANSLATION_CACHE_PREFIX}${slug}`;
    const data = await AsyncStorage.getItem(cacheKey);
    if (data) {
      totalSize += data.length;
    }
  }

  return totalSize;
}
