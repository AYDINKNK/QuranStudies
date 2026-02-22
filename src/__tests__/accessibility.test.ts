import {
  verseAccessibilityLabel,
  verseAccessibilityHint,
  surahAccessibilityLabel,
  audioAccessibilityLabel,
  bookmarkAccessibilityLabel,
  learningCardAccessibilityLabel,
  progressAccessibilityLabel,
  getHighContrastColors,
  accessibleProps,
  MIN_TOUCH_TARGET,
} from '../utils/accessibility';

describe('verseAccessibilityLabel', () => {
  test('returns base label without translation', () => {
    expect(verseAccessibilityLabel('Fatiha', 1)).toBe('Fatiha, Ayet 1');
  });

  test('includes translation when provided', () => {
    const result = verseAccessibilityLabel('Fatiha', 1, 'Rahman ve Rahim olan Allah\'in adiyla');
    expect(result).toContain('Fatiha, Ayet 1');
    expect(result).toContain('Rahman ve Rahim olan Allah\'in adiyla');
  });
});

describe('verseAccessibilityHint', () => {
  test('returns base hint without audio', () => {
    const hint = verseAccessibilityHint(false);
    expect(hint).toContain('dokunun');
    expect(hint).not.toContain('dinlemek');
  });

  test('includes audio hint when available', () => {
    const hint = verseAccessibilityHint(true);
    expect(hint).toContain('dinlemek');
  });
});

describe('surahAccessibilityLabel', () => {
  test('generates correct label for Meccan surah', () => {
    const label = surahAccessibilityLabel(1, 'Fatiha', 7, 'meccan');
    expect(label).toContain('Sure 1');
    expect(label).toContain('Fatiha');
    expect(label).toContain('7 ayet');
    expect(label).toContain('Mekki');
  });

  test('generates correct label for Medinan surah', () => {
    const label = surahAccessibilityLabel(2, 'Bakara', 286, 'medinan');
    expect(label).toContain('Medeni');
  });
});

describe('audioAccessibilityLabel', () => {
  test('shows playing state', () => {
    const label = audioAccessibilityLabel(true, 'Mishari');
    expect(label).toContain('Caliniyor');
    expect(label).toContain('Mishari');
  });

  test('shows paused state', () => {
    const label = audioAccessibilityLabel(false, 'Mishari');
    expect(label).toContain('Durdu');
  });

  test('includes verse when provided', () => {
    const label = audioAccessibilityLabel(true, 'Mishari', '2:255');
    expect(label).toContain('Ayet 2:255');
  });
});

describe('bookmarkAccessibilityLabel', () => {
  test('shows bookmarked state', () => {
    const label = bookmarkAccessibilityLabel('Bakara', 255, true);
    expect(label).toContain('Yer imi eklenmis');
  });

  test('shows not bookmarked state', () => {
    const label = bookmarkAccessibilityLabel('Bakara', 255, false);
    expect(label).toContain('Yer imi eklenmemis');
  });
});

describe('learningCardAccessibilityLabel', () => {
  test('shows translation when revealed', () => {
    const label = learningCardAccessibilityLabel('كتاب', 'kitap', true);
    expect(label).toContain('كتاب');
    expect(label).toContain('kitap');
  });

  test('hides translation when not revealed', () => {
    const label = learningCardAccessibilityLabel('كتاب', 'kitap', false);
    expect(label).toContain('كتاب');
    expect(label).toContain('gizli');
    expect(label).not.toContain('kitap');
  });
});

describe('progressAccessibilityLabel', () => {
  test('calculates percentage correctly', () => {
    const label = progressAccessibilityLabel(50, 100, 'Ilerleme');
    expect(label).toContain('yuzde 50');
    expect(label).toContain('50 / 100');
  });

  test('handles zero total', () => {
    const label = progressAccessibilityLabel(0, 0, 'Ilerleme');
    expect(label).toContain('yuzde 0');
  });

  test('rounds percentage', () => {
    const label = progressAccessibilityLabel(1, 3, 'Test');
    expect(label).toContain('yuzde 33');
  });
});

describe('getHighContrastColors', () => {
  test('returns dark theme high contrast colors', () => {
    const colors = getHighContrastColors(true);
    expect(colors.text).toBe('#FFFFFF');
    expect(colors.background).toBe('#000000');
    expect(colors.primary).toBe('#66FF66');
  });

  test('returns light theme high contrast colors', () => {
    const colors = getHighContrastColors(false);
    expect(colors.text).toBe('#000000');
    expect(colors.background).toBe('#FFFFFF');
    expect(colors.primary).toBe('#006600');
  });
});

describe('accessibleProps', () => {
  test('returns accessible props with defaults', () => {
    const props = accessibleProps('Test Label');
    expect(props.accessible).toBe(true);
    expect(props.accessibilityLabel).toBe('Test Label');
    expect(props.accessibilityRole).toBe('button');
  });

  test('includes hint when provided', () => {
    const props = accessibleProps('Label', 'Hint text');
    expect(props.accessibilityHint).toBe('Hint text');
  });

  test('supports custom role', () => {
    const props = accessibleProps('Label', undefined, 'link');
    expect(props.accessibilityRole).toBe('link');
  });
});

describe('MIN_TOUCH_TARGET', () => {
  test('is 44 per WCAG 2.1', () => {
    expect(MIN_TOUCH_TARGET).toBe(44);
  });
});
