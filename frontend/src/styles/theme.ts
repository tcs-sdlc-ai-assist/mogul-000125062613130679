/**
 * Mogul — Theme management utilities
 *
 * Dark-mode-first design-modern house style.
 * Persists user preference to localStorage and falls back to OS preference.
 */

// ── Types ──────────────────────────────────────────────────
export type Theme = 'dark' | 'light';

// ── Constants ──────────────────────────────────────────────
export const THEME_KEY = 'theme';
export const THEMES: readonly Theme[] = ['dark', 'light'] as const;

// ── Theme helpers ──────────────────────────────────────────

/**
 * Reads the saved theme from localStorage, falling back to the OS
 * `prefers-color-scheme` media query. Defaults to 'dark' if neither
 * is available (dark-mode-first).
 */
export function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';

  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'dark' || stored === 'light') return stored;

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

/**
 * Applies the given theme to the document root element and persists
 * the choice to localStorage.
 *
 * - Dark theme: no class on `<html>` (`:root` custom properties are dark by default)
 * - Light theme: `.light` class on `<html>` overrides the custom properties
 */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;

  if (theme === 'light') {
    root.classList.add('light');
    root.classList.remove('dark');
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
  }

  localStorage.setItem(THEME_KEY, theme);
}

/**
 * Toggles between dark and light themes.
 * Returns the new active theme.
 */
export function toggleTheme(): Theme {
  const current = document.documentElement.classList.contains('light')
    ? 'light'
    : 'dark';
  const next: Theme = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}

// ── Chart / JS color constants ─────────────────────────────
// Use these when you need raw color values in JS (e.g. Chart.js, SVG).
// They are NOT theme-aware — for themed colors, read CSS custom properties
// at runtime with `getComputedStyle`.

export const chartColors = {
  /** Brand gold */
  primary: '#F59E0B',
  primaryHover: '#D97706',
  /** Warm gold secondary */
  secondary: '#FBBF24',
  /** Income / positive — emerald */
  income: '#34D399',
  incomeDark: '#10B981',
  /** Expense / negative — red */
  danger: '#EF4444',
  dangerDark: '#DC2626',
  /** Informational — blue */
  info: '#60A5FA',
  infoDark: '#3B82F6',
  /** Warning — amber */
  warning: '#F59E0B',
  /** Neutral tones */
  neutral400: '#A8A29E',
  neutral600: '#57534E',
} as const;

/**
 * Categorical palette for charts — ordered for maximum visual distinction.
 * Derived from the brand + semantic colors.
 */
export const chartPalette: readonly string[] = [
  chartColors.primary,    // gold
  chartColors.income,     // emerald
  chartColors.info,       // blue
  chartColors.danger,     // red
  chartColors.secondary,  // warm gold
  '#A78BFA',              // violet
  '#F472B6',              // pink
  '#FB923C',              // orange
  '#2DD4BF',              // teal
  '#818CF8',              // indigo
] as const;

// ── Motion tokens (for JS animations) ─────────────────────
export const motion = {
  fast: 100,
  normal: 200,
  slow: 300,
  easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
  easeSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

// ── Radius tokens (for JS usage) ──────────────────────────
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
} as const;

/**
 * Reads a CSS custom property's current RGB value from the document root.
 * Returns an `rgb(r g b)` string suitable for inline styles.
 *
 * @example getRGBVar('--primary') → "rgb(245 158 11)"
 */
export function getRGBVar(name: string): string {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return `rgb(${value})`;
}
