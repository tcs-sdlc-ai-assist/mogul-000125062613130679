import {
  loadGameState,
  saveGameState,
} from "./saveService";
import {
  NotFoundError,
  ValidationError,
} from "../middleware/errorHandler";
import type { GameState, BigNumber } from "@mogul/economy";
import {
  computePrestigePoints,
  getPrestigeMultiplier,
  resetStateForPrestige,
} from "@mogul/economy";

// ─── Prestige Service ───────────────────────────────────────────────

/**
 * Trigger a prestige (IPO) reset for the given user.
 *
 * 1. Load the current save.
 * 2. Compute new prestige points from lifetime earnings.
 * 3. Add new points to existing prestige points.
 * 4. Reset the game state via the economy package.
 * 5. Persist the reset state and return the result.
 */
export function triggerPrestige(
  userId: number,
): { prestigePoints: number; globalMultiplier: BigNumber; state: GameState } {
  const saved = loadGameState(userId);

  if (!saved) {
    throw new NotFoundError("No save found for this user");
  }

  const { state } = saved;

  // Compute new prestige points earned from this run's lifetime earnings
  const newPoints = computePrestigePoints(state.lifetimeEarnings);

  if (newPoints <= 0) {
    throw new ValidationError("Not enough lifetime earnings for prestige");
  }

  // Accumulate with existing prestige points
  const totalPoints = state.prestigePoints + newPoints;

  // Reset the game state for prestige, applying the new total points
  const resetState = resetStateForPrestige(state, totalPoints);

  // Compute the new global multiplier from total prestige points
  const globalMultiplier = getPrestigeMultiplier(totalPoints);

  // Persist the reset state
  saveGameState(userId, resetState);

  return { prestigePoints: totalPoints, globalMultiplier, state: resetState };
}
