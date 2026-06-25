import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { UserSettings } from '../types';
import { getSettings, updateSettings, saveSettings } from '../api/settings';
import { useTheme } from './ThemeContext';

// ── Constants ──────────────────────────────────────────────
const SETTINGS_KEY = 'mogul_settings';

const DEFAULT_SETTINGS: UserSettings = {
  reducedMotion: false,
  numberNotation: 'suffix',
  notificationsOptIn: true,
  keyboardPlay: false,
  scalableText: 1.0,
  colorSignals: true,
  theme: 'dark',
};

// ── Context shape ──────────────────────────────────────────
interface SettingsContextValue {
  /** Current user settings. */
  settings: UserSettings;
  /** Update a single setting by key. */
  updateSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => void;
  /** Replace all settings at once. */
  saveAllSettings: (next: UserSettings) => Promise<void>;
  /** Whether settings are being loaded from the server. */
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

// ── Helpers ────────────────────────────────────────────────

function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem('authToken'));
}

function loadLocalSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserSettings>;
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    // Corrupted data — fall back to defaults
  }
  return { ...DEFAULT_SETTINGS };
}

function persistLocal(settings: UserSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// ── Accessibility side-effects ─────────────────────────────

function applyAccessibilityEffects(settings: UserSettings): void {
  const root = document.documentElement;

  // Reduced motion
  if (settings.reducedMotion) {
    root.classList.add('reduce-motion');
  } else {
    root.classList.remove('reduce-motion');
  }

  // Scalable text
  root.style.fontSize = `${settings.scalableText * 100}%`;
}

// ── Provider ───────────────────────────────────────────────

interface SettingsProviderProps {
  children: React.ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<UserSettings>(loadLocalSettings);
  const [isLoading, setIsLoading] = useState(false);
  const { setTheme } = useTheme();
  const mountedRef = useRef(true);

  // Fetch from server on mount if authenticated
  useEffect(() => {
    mountedRef.current = true;

    if (isAuthenticated()) {
      setIsLoading(true);
      getSettings()
        .then(({ settings: serverSettings }) => {
          if (mountedRef.current) {
            setSettings(serverSettings);
            persistLocal(serverSettings);
          }
        })
        .catch(() => {
          // Server unavailable — keep local settings
        })
        .finally(() => {
          if (mountedRef.current) {
            setIsLoading(false);
          }
        });
    }

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Apply accessibility effects whenever settings change
  useEffect(() => {
    applyAccessibilityEffects(settings);
  }, [settings.reducedMotion, settings.scalableText]);

  // Sync theme with ThemeContext whenever settings.theme changes
  useEffect(() => {
    setTheme(settings.theme);
  }, [settings.theme, setTheme]);

  const updateSetting = useCallback(
    <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
      setSettings((prev) => {
        const next = { ...prev, [key]: value };
        persistLocal(next);

        // Fire-and-forget server update when authenticated
        if (isAuthenticated()) {
          updateSettings({ [key]: value }).catch(() => {
            // Silently fail — local state is already updated
          });
        }

        return next;
      });
    },
    [],
  );

  const saveAllSettings = useCallback(async (next: UserSettings) => {
    setSettings(next);
    persistLocal(next);

    if (isAuthenticated()) {
      await saveSettings(next);
    }
  }, []);

  return (
    <SettingsContext.Provider
      value={{ settings, updateSetting, saveAllSettings, isLoading }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

// ── Hook ───────────────────────────────────────────────────

/**
 * Access user settings and update helpers.
 * Must be used inside a `<SettingsProvider>`.
 */
export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a <SettingsProvider>');
  }
  return ctx;
}
