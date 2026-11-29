export const THEME_KEY = 'theme';

export type Theme = 'system' | 'light' | 'dark';

export function readTheme(stored: string | null | undefined): Theme {
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

export function resolveTheme(theme: Theme | string | null | undefined, systemDark: boolean): 'light' | 'dark' {
  const choice = readTheme(theme);
  return choice === 'system' ? (systemDark ? 'dark' : 'light') : choice;
}

export function nextTheme(theme: Theme): Theme {
  return theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
}
