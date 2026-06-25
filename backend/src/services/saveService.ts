import { getDb } from "../db/index";
import { config } from "../config";
import {
  NotFoundError,
  ValidationError,
} from "../middleware/errorHandler";
import type { GameState, BigNumber } from "@mogul/economy";
import { calculateOfflineEarnings as calcOffline, add } from "@mogul/economy";

// ─── DB Row Interfaces ──────────────────────────────────────────────

interface SaveRow {
  state: string;
  last_seen_at: string;
}

// ─── Load Game State ────────────────────────────────────────────────

/**
 * Load the persisted game state for a user.
 * Returns the parsed state and last-seen timestamp, or null if no save exists.
 */
export function loadGameState(
  userId: number,
): { state: GameState; lastSeenAt: string } | null {
  const db = getDb();

  const row = db
    .prepare("SELECT state, last_seen_at FROM saves WHERE user_id = ?")
    .get(userId) as SaveRow | undefined;

  if (!row) {
    return null;
  }

  const state: GameState = JSON.parse(row.state);

  return { state, lastSeenAt: row.last_seen_at };
}

// ─── Save Game State ────────────────────────────────────────────────

/**
 * Persist the game state for a user (upsert).
 * Performs basic sanity validation before writing.
 */
export function saveGameState(
  userId: number,
  state: GameState,
): { success: boolean; updatedAt: string } {
  // ── Basic sanity checks ───────────────────────────────────────────
  validateState(state);

  const db = getDb();
  const now = new Date().toISOString();

  // Extract leaderboard-indexable fields
  const netWorthExp = state.cash.exponent;
  const lifetimeEarningsExp = state.lifetimeEarnings.exponent;
  const prestigePoints = state.prestigePoints;

  const stmt = db.prepare(`
    INSERT INTO saves (user_id, state, net_worth_exp, lifetime_earnings_exp, prestige_points, last_seen_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      state = excluded.state,
      net_worth_exp = excluded.net_worth_exp,
      lifetime_earnings_exp = excluded.lifetime_earnings_exp,
      prestige_points = excluded.prestige_points,
      last_seen_at = excluded.last_seen_at,
      updated_at = excluded.updated_at
  `);

  stmt.run(
    userId,
    JSON.stringify(state),
    netWorthExp,
    lifetimeEarningsExp,
    prestigePoints,
    now,
    now,
  );

  return { success: true, updatedAt: now };
}

// ─── Calculate Offline Earnings ─────────────────────────────────────

/**
 * Compute offline earnings since the player's last save, apply them to
 * the game state, persist the updated state, and return the result.
 */
export function calculateOfflineEarnings(
  userId: number,
): { offlineEarnings: BigNumber; elapsedSeconds: number; state: GameState } {
  const saved = loadGameState(userId);

  if (!saved) {
    throw new NotFoundError("No save found for this user");
  }

  const { state, lastSeenAt } = saved;

  // Compute elapsed seconds since last seen, capped to max offline duration
  const lastSeenMs = new Date(lastSeenAt).getTime();
  const nowMs = Date.now();
  const rawElapsed = Math.max(0, Math.floor((nowMs - lastSeenMs) / 1000));
  const elapsedSeconds = Math.min(rawElapsed, config.maxOfflineDuration);

  // Use the economy package to compute earnings for managed ventures
  const offlineEarnings = calcOffline(state, elapsedSeconds, config.maxOfflineDuration);

  // Apply earnings to state
  const updatedState: GameState = {
    ...state,
    cash: add(state.cash, offlineEarnings),
    lifetimeEarnings: add(state.lifetimeEarnings, offlineEarnings),
    lastSeenAt: new Date().toISOString(),
  };

  // Persist the updated state
  saveGameState(userId, updatedState);

  return { offlineEarnings, elapsedSeconds, state: updatedState };
}

// ─── Validation Helpers ─────────────────────────────────────────────

/**
 * Basic sanity checks on a GameState to reject obviously invalid data.
 * This is NOT a full anti-cheat system — just a guard against corrupt payloads.
 */
function validateState(state: GameState): void {
  if (!state || typeof state !== "object") {
    throw new ValidationError("Invalid game state: must be an object");
  }

  if (!state.cash || typeof state.cash.mantissa !== "number" || typeof state.cash.exponent !== "number") {
    throw new ValidationError("Invalid game state: cash must be a BigNumber");
  }

  if (state.cash.mantissa < 0) {
    throw new ValidationError("Invalid game state: cash cannot be negative");
  }

  if (!Array.isArray(state.ventures)) {
    throw new ValidationError("Invalid game state: ventures must be an array");
  }

  if (!Array.isArray(state.upgrades)) {
    throw new ValidationError("Invalid game state: upgrades must be an array");
  }

  if (!Array.isArray(state.managers)) {
    throw new ValidationError("Invalid game state: managers must be an array");
  }

  if (
    !state.lifetimeEarnings ||
    typeof state.lifetimeEarnings.mantissa !== "number" ||
    typeof state.lifetimeEarnings.exponent !== "number"
  ) {
    throw new ValidationError("Invalid game state: lifetimeEarnings must be a BigNumber");
  }

  if (typeof state.prestigePoints !== "number" || state.prestigePoints < 0) {
    throw new ValidationError("Invalid game state: prestigePoints must be a non-negative number");
  }

  if (
    !state.globalMultiplier ||
    typeof state.globalMultiplier.mantissa !== "number" ||
    typeof state.globalMultiplier.exponent !== "number"
  ) {
    throw new ValidationError("Invalid game state: globalMultiplier must be a BigNumber");
  }

  // Validate each venture has required fields
  for (const venture of state.ventures) {
    if (typeof venture.units !== "number" || venture.units < 0) {
      throw new ValidationError(`Invalid venture "${venture.id}": units must be non-negative`);
    }
  }
}
