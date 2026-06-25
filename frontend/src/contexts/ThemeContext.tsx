import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Theme } from '../styles/theme';
import { applyTheme, getInitialTheme } from '../styles/theme';

// ── Context shape ──────────────────────────────────────────
interface ThemeContextValue {
  /** Current active theme. */
  theme: Theme;
  /** Toggle between dark and light. */
  toggleTheme: () => void;
  /** Set a specific theme. */
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ── Provider ───────────────────────────────────────────────
interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  // Apply theme class + persist on every change
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// ── Hook ───────────────────────────────────────────────────
/**
 * Access the current theme and toggle/set helpers.
 * Must be used inside a `<ThemeProvider>`.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }
  return ctx;
}
