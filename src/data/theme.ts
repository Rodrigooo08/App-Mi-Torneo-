export type Theme = 'light' | 'dark';

const HEADER_COLORS: Record<Theme, string> = { light: '#0b543c', dark: '#093d2c' };

// The script in index.html sets the first theme with this same key and colors.
export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', HEADER_COLORS[theme]);
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
}
