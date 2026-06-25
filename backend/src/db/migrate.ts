import { getDb } from "./index";

export function runMigrations(): void {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      handle TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS saves (
      user_id INTEGER PRIMARY KEY REFERENCES users(id),
      state TEXT NOT NULL,
      net_worth_exp INTEGER NOT NULL DEFAULT 0,
      lifetime_earnings_exp INTEGER NOT NULL DEFAULT 0,
      prestige_points INTEGER NOT NULL DEFAULT 0,
      last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS achievements (
      user_id INTEGER NOT NULL REFERENCES users(id),
      key TEXT NOT NULL,
      unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, key)
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id INTEGER PRIMARY KEY REFERENCES users(id),
      reduced_motion INTEGER NOT NULL DEFAULT 0,
      number_notation TEXT NOT NULL DEFAULT 'suffix',
      notifications_opt_in INTEGER NOT NULL DEFAULT 1,
      keyboard_play INTEGER NOT NULL DEFAULT 0,
      scalable_text REAL NOT NULL DEFAULT 1.0,
      color_signals INTEGER NOT NULL DEFAULT 1,
      theme TEXT NOT NULL DEFAULT 'dark',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_saves_net_worth ON saves(net_worth_exp DESC);
    CREATE INDEX IF NOT EXISTS idx_saves_prestige ON saves(prestige_points DESC);
    CREATE INDEX IF NOT EXISTS idx_saves_lifetime ON saves(lifetime_earnings_exp DESC);
  `);

  console.log("Database migrations complete");
}
