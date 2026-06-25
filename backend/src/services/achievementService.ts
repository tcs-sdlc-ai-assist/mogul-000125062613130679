import { getDb } from "../db/index";
import { ConflictError } from "../middleware/errorHandler";
import type { Achievement } from "@mogul/economy";

// ─── Row shape returned by better-sqlite3 ───────────────────────────

interface AchievementRow {
  key: string;
  unlocked_at: string;
}

// ─── Queries ────────────────────────────────────────────────────────

/**
 * Return every achievement the user has unlocked.
 */
export function getAchievements(userId: number): Achievement[] {
  const db = getDb();

  const rows = db
    .prepare("SELECT key, unlocked_at FROM achievements WHERE user_id = ?")
    .all(userId) as AchievementRow[];

  return rows.map((r) => ({
    key: r.key,
    unlockedAt: r.unlocked_at,
  }));
}

/**
 * Unlock a new achievement for the user.
 * Throws ConflictError if the achievement is already unlocked.
 */
export function unlockAchievement(userId: number, key: string): Achievement {
  const db = getDb();

  try {
    db.prepare(
      "INSERT INTO achievements (user_id, key) VALUES (?, ?)",
    ).run(userId, key);

    return { key, unlockedAt: new Date().toISOString() };
  } catch (err: unknown) {
    if (
      err instanceof Error &&
      (err as NodeJS.ErrnoException).code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      throw new ConflictError("Achievement already unlocked");
    }
    throw err;
  }
}
