import React from 'react';
import clsx from 'clsx';
import { Card } from '../components/ui/Card';
import { FormField } from '../components/ui/FormField';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/ui/Toast';
import type { NumberNotation } from '../types';

// ── Toggle Switch ──────────────────────────────────────────

interface ToggleSwitchProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  id,
  checked,
  onChange,
  label,
  description,
}) => {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-col">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {description && (
          <span className="text-xs text-foreground-muted">{description}</span>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
          'transition-colors duration-200 motion-reduce:transition-none',
          'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          checked ? 'bg-primary' : 'bg-neutral-600',
        )}
      >
        <span
          aria-hidden="true"
          className={clsx(
            'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm',
            'transition-transform duration-200 motion-reduce:transition-none',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  );
};

// ── Settings Page ──────────────────────────────────────────

const SettingsPage: React.FC = () => {
  const { settings, updateSetting, isLoading } = useSettings();
  const { theme } = useTheme();
  const { addToast } = useToast();

  const handleToggle = (key: keyof typeof settings, value: boolean) => {
    updateSetting(key, value);
    addToast('Setting updated', 'success', 2500);
  };

  const handleNotationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateSetting('numberNotation', e.target.value as NumberNotation);
    addToast('Number notation updated', 'success', 2500);
  };

  const handleScalableText = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSetting('scalableText', parseFloat(e.target.value));
  };

  const handleScalableTextCommit = () => {
    addToast('Text scale updated', 'success', 2500);
  };

  const handleThemeToggle = (isDark: boolean) => {
    updateSetting('theme', isDark ? 'dark' : 'light');
    addToast(`Switched to ${isDark ? 'dark' : 'light'} mode`, 'success', 2500);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Customize your Mogul experience. Changes are saved automatically.
        </p>
      </div>

      {/* ── Display Section ─────────────────────────────────── */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold text-foreground mb-4">Display</h2>
        <FormField
          label="Number Notation"
          id="numberNotation"
          hint="Choose how large numbers are displayed"
        >
          <select
            value={settings.numberNotation}
            onChange={handleNotationChange}
            className={clsx(
              'w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-foreground',
              'transition-colors duration-200 motion-reduce:transition-none',
              'focus:outline-none focus:ring-2 focus:ring-primary/60 focus:ring-offset-2 focus:ring-offset-background',
            )}
          >
            <option value="suffix">Suffix (1.5M, 2.3B)</option>
            <option value="scientific">Scientific (1.5e6, 2.3e9)</option>
          </select>
        </FormField>
      </Card>

      {/* ── Accessibility Section ───────────────────────────── */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Accessibility
        </h2>
        <div className="space-y-5">
          <ToggleSwitch
            id="reducedMotion"
            checked={settings.reducedMotion}
            onChange={(v) => handleToggle('reducedMotion', v)}
            label="Reduced Motion"
            description="Minimize animations and transitions"
          />

          <ToggleSwitch
            id="keyboardPlay"
            checked={settings.keyboardPlay}
            onChange={(v) => handleToggle('keyboardPlay', v)}
            label="Keyboard Play"
            description="Enable keyboard shortcuts for gameplay"
          />

          <ToggleSwitch
            id="colorSignals"
            checked={settings.colorSignals}
            onChange={(v) => handleToggle('colorSignals', v)}
            label="Color Signals"
            description="Use color to indicate status changes"
          />

          {/* Scalable Text Range Slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="scalableText"
                className="text-sm font-medium text-foreground"
              >
                Text Scale
              </label>
              <span className="text-sm font-medium text-primary tabular-nums">
                {Math.round(settings.scalableText * 100)}%
              </span>
            </div>
            <input
              id="scalableText"
              type="range"
              min="0.8"
              max="2.0"
              step="0.1"
              value={settings.scalableText}
              onChange={handleScalableText}
              onMouseUp={handleScalableTextCommit}
              onTouchEnd={handleScalableTextCommit}
              aria-valuemin={80}
              aria-valuemax={200}
              aria-valuenow={Math.round(settings.scalableText * 100)}
              aria-valuetext={`${Math.round(settings.scalableText * 100)}%`}
              className={clsx(
                'w-full h-2 rounded-full appearance-none cursor-pointer bg-neutral-700',
                '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5',
                '[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary',
                '[&::-webkit-slider-thumb]:shadow-glow [&::-webkit-slider-thumb]:cursor-pointer',
                '[&::-webkit-slider-thumb]:transition-shadow [&::-webkit-slider-thumb]:duration-200',
                '[&::-webkit-slider-thumb]:hover:shadow-glow-lg',
                '[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5',
                '[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary',
                '[&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
              )}
            />
            <p
              className="text-xs text-foreground-muted"
              style={{ fontSize: `${settings.scalableText * 0.75}rem` }}
            >
              Preview: This text scales with your setting
            </p>
          </div>
        </div>
      </Card>

      {/* ── Notifications Section ───────────────────────────── */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Notifications
        </h2>
        <ToggleSwitch
          id="notificationsOptIn"
          checked={settings.notificationsOptIn}
          onChange={(v) => handleToggle('notificationsOptIn', v)}
          label="Enable Notifications"
          description="Receive in-game notifications and alerts"
        />
      </Card>

      {/* ── Theme Section ───────────────────────────────────── */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold text-foreground mb-4">Theme</h2>
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">
              Dark Mode
            </span>
            <span className="text-xs text-foreground-muted">
              {theme === 'dark'
                ? 'Dark theme is active'
                : 'Light theme is active'}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label="Toggle dark mode"
            onClick={() => handleThemeToggle(theme !== 'dark')}
            className={clsx(
              'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
              'transition-colors duration-200 motion-reduce:transition-none',
              'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              theme === 'dark' ? 'bg-primary' : 'bg-neutral-600',
            )}
          >
            <span
              aria-hidden="true"
              className={clsx(
                'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm',
                'transition-transform duration-200 motion-reduce:transition-none',
                theme === 'dark' ? 'translate-x-5' : 'translate-x-0',
              )}
            />
          </button>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
