import { describe, it, expect } from 'vitest';
import { readTheme, resolveTheme, nextTheme, THEME_KEY } from '../src/scripts/theme';

describe('theme', () => {
  it('follows the system when nothing is stored', () => {
    expect(readTheme(null)).toBe('system');
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
  });

  it('uses the system setting for junk values', () => {
    expect(readTheme('sepia')).toBe('system');
    expect(resolveTheme('sepia', true)).toBe('dark');
    expect(resolveTheme('sepia', false)).toBe('light');
    expect(resolveTheme('system', false)).toBe('light');
  });

  it('lets explicit choices beat the system', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('cycles system, light, dark', () => {
    expect(nextTheme('system')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('system');
  });

  it('uses one storage key', () => {
    expect(THEME_KEY).toBe('theme');
  });
});
