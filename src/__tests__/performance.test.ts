import { LRUCache, debounce, throttle, memoize, chunkArray, estimateVerseHeight, FLASHLIST_CONFIG } from '../utils/performance';

describe('LRUCache', () => {
  test('stores and retrieves values', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    expect(cache.get('a')).toBe(1);
    expect(cache.get('b')).toBe(2);
  });

  test('returns undefined for missing keys', () => {
    const cache = new LRUCache<string, number>(3);
    expect(cache.get('missing')).toBeUndefined();
  });

  test('evicts least recently used when full', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    cache.set('d', 4); // should evict 'a'
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBe(2);
    expect(cache.get('d')).toBe(4);
  });

  test('accessing a key makes it recently used', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    cache.get('a'); // 'a' is now most recently used
    cache.set('d', 4); // should evict 'b', not 'a'
    expect(cache.get('a')).toBe(1);
    expect(cache.get('b')).toBeUndefined();
  });

  test('overwriting a key updates value', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('a', 10);
    expect(cache.get('a')).toBe(10);
    expect(cache.size).toBe(1);
  });

  test('has() returns correct boolean', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('x', 99);
    expect(cache.has('x')).toBe(true);
    expect(cache.has('y')).toBe(false);
  });

  test('clear() empties the cache', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();
    expect(cache.size).toBe(0);
    expect(cache.get('a')).toBeUndefined();
  });

  test('size property tracks count', () => {
    const cache = new LRUCache<string, number>(5);
    expect(cache.size).toBe(0);
    cache.set('a', 1);
    expect(cache.size).toBe(1);
    cache.set('b', 2);
    expect(cache.size).toBe(2);
  });
});

describe('debounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('delays execution until after wait period', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 200);

    debounced();
    expect(fn).not.toHaveBeenCalled();

    jest.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('resets timer on subsequent calls', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 200);

    debounced();
    jest.advanceTimersByTime(100);
    debounced(); // reset
    jest.advanceTimersByTime(100);
    expect(fn).not.toHaveBeenCalled();

    jest.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('passes arguments correctly', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 100);

    debounced('hello', 42);
    jest.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledWith('hello', 42);
  });
});

describe('throttle', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('executes immediately on first call', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 200);

    throttled();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('throttles subsequent calls within wait period', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 200);

    throttled();
    throttled();
    throttled();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('allows call after wait period', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 200);

    throttled();
    jest.advanceTimersByTime(200);
    throttled();
    expect(fn).toHaveBeenCalledTimes(2);
  });

  test('queues trailing call', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 200);

    throttled('first');
    throttled('second');
    expect(fn).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith('second');
  });
});

describe('memoize', () => {
  test('caches function results', () => {
    const fn = jest.fn((x: number) => x * 2);
    const memoized = memoize(fn);

    expect(memoized(5)).toBe(10);
    expect(memoized(5)).toBe(10);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('differentiates by arguments', () => {
    const fn = jest.fn((x: number) => x * 2);
    const memoized = memoize(fn);

    expect(memoized(5)).toBe(10);
    expect(memoized(3)).toBe(6);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  test('supports custom key function', () => {
    const fn = jest.fn((obj: { id: number; name: string }) => obj.name.toUpperCase());
    const memoized = memoize(fn, { keyFn: (obj) => String(obj.id) });

    expect(memoized({ id: 1, name: 'test' })).toBe('TEST');
    expect(memoized({ id: 1, name: 'different' })).toBe('TEST'); // cached by id
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('respects maxSize', () => {
    const fn = jest.fn((x: number) => x * 2);
    const memoized = memoize(fn, { maxSize: 2 });

    memoized(1);
    memoized(2);
    memoized(3); // evicts 1
    expect(fn).toHaveBeenCalledTimes(3);

    memoized(1); // not cached anymore
    expect(fn).toHaveBeenCalledTimes(4);
  });
});

describe('chunkArray', () => {
  test('splits array into chunks', () => {
    expect(chunkArray([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  test('handles exact division', () => {
    expect(chunkArray([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]]);
  });

  test('handles empty array', () => {
    expect(chunkArray([], 3)).toEqual([]);
  });

  test('handles chunk size larger than array', () => {
    expect(chunkArray([1, 2], 5)).toEqual([[1, 2]]);
  });

  test('handles chunk size of 1', () => {
    expect(chunkArray([1, 2, 3], 1)).toEqual([[1], [2], [3]]);
  });
});

describe('estimateVerseHeight', () => {
  test('returns base height for minimal settings', () => {
    const height = estimateVerseHeight(28, 16, false, false);
    expect(height).toBeGreaterThan(32);
    expect(height).toBe(Math.round(32 + 28 * 2.5));
  });

  test('adds translation height when enabled', () => {
    const withoutTranslation = estimateVerseHeight(28, 16, false, false);
    const withTranslation = estimateVerseHeight(28, 16, true, false);
    expect(withTranslation).toBeGreaterThan(withoutTranslation);
    expect(withTranslation - withoutTranslation).toBe(16 * 3);
  });

  test('adds commentary height', () => {
    const without = estimateVerseHeight(28, 16, true, false);
    const with_ = estimateVerseHeight(28, 16, true, true);
    expect(with_ - without).toBe(80);
  });

  test('scales with font size', () => {
    const small = estimateVerseHeight(20, 14, true, false);
    const large = estimateVerseHeight(40, 20, true, false);
    expect(large).toBeGreaterThan(small);
  });
});

describe('FLASHLIST_CONFIG', () => {
  test('has required properties', () => {
    expect(FLASHLIST_CONFIG.estimatedItemSize).toBeGreaterThan(0);
    expect(FLASHLIST_CONFIG.drawDistance).toBeGreaterThan(0);
    expect(FLASHLIST_CONFIG.maxToRenderPerBatch).toBeGreaterThan(0);
    expect(FLASHLIST_CONFIG.windowSize).toBeGreaterThan(0);
    expect(FLASHLIST_CONFIG.initialNumToRender).toBeGreaterThan(0);
  });
});
