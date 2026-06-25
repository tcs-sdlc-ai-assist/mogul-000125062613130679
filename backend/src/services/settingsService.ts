import { getDb } from "../db/index";
import type { UserSettings } from "@mogul/economy";

// ─── DB Row Shape ───────────────────────────────────────────────────

interface SettingsRow {
  user_id: number;
  reduced_motion: number;
  number_notation: string;
  notifications_opt_in: number;
  keyboard_play: number;
  scalable_text: number;
  color_signals: number;
  theme: string;
  updated_at: string;
}

// ─── Default Settings ───────────────────────────────────────────────

const DEFAULT_SETTINGS: UserSettings = {
  reducedMotion: false,
  numberNotation: "suffix",
  notificationsOptIn: true,
  keyboardPlay: false,
  scalableText: 1.0,
  colorSignals: true,
  theme: "dark",
};

// ─── Helpers ────────────────────────────────────────────────────────

function rowToSettings(row: SettingsRow): UserSettings {
  return {
    reducedMotion: row.reduced_motion === 1,
    numberNotation: row.number_notation as UserSettings["numberNotation"],
    notificationsOptIn: row.notifications_opt_in === 1,
    keyboardPlay: row.keyboard_play === 1,
    scalableText: row.scalable_text,
    colorSignals: row.color_signals === 1,
    theme: row.theme as UserSettings["theme"],
  };
}

// ─── Get Settings ───────────────────────────────────────────────────

export function getSettings(userId: number): UserSettings {
  const db = getDb();

  const row = db
    .prepare("SELECT * FROM user_settings WHERE user_id = ?")
    .get(userId) as SettingsRow | undefined;

  if (!row) {
    return { ...DEFAULT_SETTINGS };
  }

  return rowToSettings(row);
}

// ─── Upsert Settings ────────────────────────────────────────────────

export function upsertSettings(
  userId: number,
  settings: UserSettings,
): UserSettings {
  const db = getDb();

  db.prepare(
    `INSERT OR REPLACE INTO user_settings
       (user_id, reduced_motion, number_notation, notifications_opt_in,
        keyboard_play, scalable_text, color_signals, theme, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
  ).run(
    userId,
    settings.reducedMotion ? 1 : 0,
    settings.numberNotation,
    settings.notificationsOptIn ? 1 : 0,
    settings.keyboardPlay ? 1 : 0,
    settings.scalableText,
    settings.colorSignals ? 1 : 0,
    settings.theme,
  );

  return getSettings(userId);
}

// ─── Update Settings (partial merge) ────────────────────────────────

export function updateSettings(
  userId: number,
  partial: Partial<UserSettings>,
): UserSettings {
  const current = getSettings(userId);
  const merged: UserSettings = { ...current, ...partial };
  return upsertSettings(userId, merged);
}
