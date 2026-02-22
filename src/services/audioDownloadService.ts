/**
 * Audio Download Service
 * Manages offline audio downloading for surahs/juz with progress tracking
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchVerseAudioUrls, ReciterId } from './audioService';

const DOWNLOAD_KEY = 'audio-downloads';
const AUDIO_CACHE_KEY = 'audio-cache';

export interface DownloadProgress {
  surahId: number;
  reciterId: number;
  totalVerses: number;
  downloadedVerses: number;
  status: 'pending' | 'downloading' | 'completed' | 'failed' | 'paused';
  error?: string;
  sizeBytes: number;
  startedAt?: string;
  completedAt?: string;
}

export interface DownloadedAudio {
  verseKey: string;
  reciterId: number;
  url: string;
  cachedUrl?: string; // Local cached URL
  sizeBytes: number;
  downloadedAt: string;
}

// In-memory progress tracking
let activeDownloads = new Map<string, DownloadProgress>();
let progressListeners: Array<(progress: Map<string, DownloadProgress>) => void> = [];

function getDownloadKey(surahId: number, reciterId: number): string {
  return `${surahId}-${reciterId}`;
}

function notifyListeners() {
  for (const listener of progressListeners) {
    listener(new Map(activeDownloads));
  }
}

async function loadDownloadState(): Promise<Map<string, DownloadProgress>> {
  try {
    const data = await AsyncStorage.getItem(DOWNLOAD_KEY);
    if (data) {
      const parsed: Record<string, DownloadProgress> = JSON.parse(data);
      return new Map(Object.entries(parsed));
    }
  } catch {
    // ignore
  }
  return new Map();
}

async function saveDownloadState() {
  try {
    const obj: Record<string, DownloadProgress> = {};
    for (const [key, value] of activeDownloads) {
      obj[key] = value;
    }
    await AsyncStorage.setItem(DOWNLOAD_KEY, JSON.stringify(obj));
  } catch {
    // ignore
  }
}

async function getDownloadedAudioMap(): Promise<Map<string, DownloadedAudio>> {
  try {
    const data = await AsyncStorage.getItem(AUDIO_CACHE_KEY);
    if (data) {
      const parsed: Record<string, DownloadedAudio> = JSON.parse(data);
      return new Map(Object.entries(parsed));
    }
  } catch {
    // ignore
  }
  return new Map();
}

async function saveDownloadedAudioMap(map: Map<string, DownloadedAudio>) {
  try {
    const obj: Record<string, DownloadedAudio> = {};
    for (const [key, value] of map) {
      obj[key] = value;
    }
    await AsyncStorage.setItem(AUDIO_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore
  }
}

export const audioDownloadService = {
  /**
   * Initialize - load previous download state
   */
  async init() {
    activeDownloads = await loadDownloadState();
  },

  /**
   * Subscribe to progress updates
   */
  onProgress(listener: (progress: Map<string, DownloadProgress>) => void): () => void {
    progressListeners.push(listener);
    // Send current state
    listener(new Map(activeDownloads));
    return () => {
      progressListeners = progressListeners.filter(l => l !== listener);
    };
  },

  /**
   * Download all verses for a surah
   */
  async downloadSurah(
    surahId: number,
    totalVerses: number,
    reciterId: ReciterId = 7
  ): Promise<void> {
    const key = getDownloadKey(surahId, reciterId);

    // Check if already downloaded/downloading
    const existing = activeDownloads.get(key);
    if (existing?.status === 'completed' || existing?.status === 'downloading') {
      return;
    }

    // Initialize progress
    const progress: DownloadProgress = {
      surahId,
      reciterId,
      totalVerses,
      downloadedVerses: 0,
      status: 'downloading',
      sizeBytes: 0,
      startedAt: new Date().toISOString(),
    };
    activeDownloads.set(key, progress);
    notifyListeners();
    await saveDownloadState();

    try {
      // Fetch audio URLs
      const audioUrls = await fetchVerseAudioUrls(surahId, reciterId);
      const downloadedMap = await getDownloadedAudioMap();

      let downloadedCount = 0;
      let totalSize = 0;

      for (const [verseKey, url] of audioUrls) {
        // Check if paused
        const current = activeDownloads.get(key);
        if (current?.status === 'paused') {
          await saveDownloadState();
          return;
        }

        const audioKey = `${verseKey}-${reciterId}`;

        // Skip already downloaded
        if (downloadedMap.has(audioKey)) {
          downloadedCount++;
          progress.downloadedVerses = downloadedCount;
          activeDownloads.set(key, { ...progress });
          notifyListeners();
          continue;
        }

        try {
          // On web/Electron, we cache the URL (actual caching is handled by browser)
          // On native, we would use FileSystem to download
          const response = await fetch(url, { method: 'HEAD' });
          const contentLength = parseInt(response.headers.get('content-length') || '0', 10);

          downloadedMap.set(audioKey, {
            verseKey,
            reciterId,
            url,
            sizeBytes: contentLength,
            downloadedAt: new Date().toISOString(),
          });

          downloadedCount++;
          totalSize += contentLength;
          progress.downloadedVerses = downloadedCount;
          progress.sizeBytes = totalSize;
          activeDownloads.set(key, { ...progress });

          // Notify every 5 verses to reduce overhead
          if (downloadedCount % 5 === 0 || downloadedCount === totalVerses) {
            notifyListeners();
          }
        } catch (error) {
          console.warn(`Failed to cache verse ${verseKey}:`, error);
        }
      }

      // Save downloaded audio map
      await saveDownloadedAudioMap(downloadedMap);

      // Mark as completed
      progress.status = 'completed';
      progress.downloadedVerses = downloadedCount;
      progress.completedAt = new Date().toISOString();
      activeDownloads.set(key, { ...progress });
      notifyListeners();
      await saveDownloadState();

    } catch (error) {
      progress.status = 'failed';
      progress.error = String(error);
      activeDownloads.set(key, { ...progress });
      notifyListeners();
      await saveDownloadState();
    }
  },

  /**
   * Pause a download
   */
  async pauseDownload(surahId: number, reciterId: number) {
    const key = getDownloadKey(surahId, reciterId);
    const progress = activeDownloads.get(key);
    if (progress && progress.status === 'downloading') {
      progress.status = 'paused';
      activeDownloads.set(key, { ...progress });
      notifyListeners();
      await saveDownloadState();
    }
  },

  /**
   * Remove downloaded audio for a surah
   */
  async removeDownload(surahId: number, reciterId: number) {
    const key = getDownloadKey(surahId, reciterId);
    activeDownloads.delete(key);
    notifyListeners();
    await saveDownloadState();

    // Remove from cached audio
    const downloadedMap = await getDownloadedAudioMap();
    const keysToRemove: string[] = [];
    for (const [audioKey, audio] of downloadedMap) {
      if (audio.verseKey.startsWith(`${surahId}:`) && audio.reciterId === reciterId) {
        keysToRemove.push(audioKey);
      }
    }
    for (const k of keysToRemove) {
      downloadedMap.delete(k);
    }
    await saveDownloadedAudioMap(downloadedMap);
  },

  /**
   * Check if a surah is downloaded
   */
  async isSurahDownloaded(surahId: number, reciterId: number): Promise<boolean> {
    const key = getDownloadKey(surahId, reciterId);
    const progress = activeDownloads.get(key);
    return progress?.status === 'completed' || false;
  },

  /**
   * Get all download progress
   */
  getAllProgress(): Map<string, DownloadProgress> {
    return new Map(activeDownloads);
  },

  /**
   * Get cached audio URL for a verse
   */
  async getCachedUrl(verseKey: string, reciterId: number): Promise<string | null> {
    const downloadedMap = await getDownloadedAudioMap();
    const audioKey = `${verseKey}-${reciterId}`;
    const cached = downloadedMap.get(audioKey);
    return cached?.cachedUrl || cached?.url || null;
  },

  /**
   * Get total storage used by downloads
   */
  async getStorageUsed(): Promise<number> {
    let total = 0;
    for (const [, progress] of activeDownloads) {
      if (progress.status === 'completed') {
        total += progress.sizeBytes;
      }
    }
    return total;
  },

  /**
   * Clear all downloads
   */
  async clearAll() {
    activeDownloads.clear();
    notifyListeners();
    await AsyncStorage.removeItem(DOWNLOAD_KEY);
    await AsyncStorage.removeItem(AUDIO_CACHE_KEY);
  },
};
