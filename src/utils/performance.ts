/**
 * Performance optimization utilities
 * LRU Cache, debounce, throttle, memoize, FlashList config,
 * verse card memoization, batch processing
 */

/**
 * Simple LRU Cache
 */
export class LRUCache<K, V> {
  private cache = new Map<K, V>();
  private maxSize: number;

  constructor(maxSize: number = 100) {
    this.maxSize = maxSize;
  }

  get(key: K): V | undefined {
    if (!this.cache.has(key)) return undefined;
    const value = this.cache.get(key)!;
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}

/**
 * Debounce - delays until after wait ms of inactivity
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeoutId !== null) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, wait);
  };
}

/**
 * Throttle - at most once per wait ms
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  wait: number
): (...args: Parameters<T>) => void {
  let lastCallTime = 0;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    const now = Date.now();
    const remaining = wait - (now - lastCallTime);

    if (remaining <= 0) {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      lastCallTime = now;
      fn(...args);
    } else if (timeoutId === null) {
      timeoutId = setTimeout(() => {
        lastCallTime = Date.now();
        timeoutId = null;
        fn(...args);
      }, remaining);
    }
  };
}

/**
 * Memoize with LRU cache
 */
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  options?: { maxSize?: number; keyFn?: (...args: Parameters<T>) => string }
): T {
  const cache = new LRUCache<string, ReturnType<T>>(options?.maxSize ?? 100);
  const keyFn = options?.keyFn ?? ((...args: any[]) => JSON.stringify(args));

  return ((...args: Parameters<T>) => {
    const key = keyFn(...args);
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

/**
 * Chunk array for batch processing
 */
export function chunkArray<T>(array: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
}

/**
 * FlashList optimization constants for verse lists
 */
export const FLASHLIST_CONFIG = {
  estimatedItemSize: 180,
  drawDistance: 250,
  maxToRenderPerBatch: 10,
  windowSize: 5,
  initialNumToRender: 10,
};

/**
 * Estimate verse card height based on settings
 */
export function estimateVerseHeight(
  arabicFontSize: number,
  translationFontSize: number,
  showTranslation: boolean,
  hasCommentary: boolean
): number {
  let height = 32; // base padding
  height += arabicFontSize * 2.5; // Arabic text ~2 lines
  if (showTranslation) height += translationFontSize * 3;
  if (hasCommentary) height += 80;
  return Math.round(height);
}

/**
 * React.memo comparator for verse card components.
 * Only compares rendering-relevant props, ignoring callback references.
 */
export function areVersePropsEqual(prev: any, next: any): boolean {
  if (prev === next) return true;
  if (prev == null || next == null) return prev === next;

  const renderKeys = [
    'verseNumber', 'surahNumber', 'text', 'translation',
    'transliteration', 'isBookmarked', 'isPlaying', 'isHighlighted',
    'isSelected', 'fontSize', 'fontFamily', 'theme',
    'showTranslation', 'showTransliteration',
  ];

  for (const key of renderKeys) {
    if (prev[key] !== next[key]) return false;
  }
  return true;
}

/**
 * Process large arrays in batches, yielding to event loop between batches.
 */
export async function processBatch<T, R>(
  items: T[],
  processor: (item: T) => R | Promise<R>,
  batchSize: number = 50,
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map((item) => {
        const result = processor(item);
        return result instanceof Promise ? result : Promise.resolve(result);
      }),
    );
    results.push(...batchResults);
    if (i + batchSize < items.length) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }
  return results;
}
