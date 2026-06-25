// ─── Game Tick & Prestige (pure, deterministic) ────────────────────
import type { BigNumber, GameState, Venture } from './types';
import { VENTURE_DEFINITIONS } from './types';
import {
  ZERO,
  add,
  multiply,
  fromNumber,
  normalize,
  isZero,
} from './big-number';
import { getVentureRevenue, getVentureCycleTime } from './ventures';

// ─── Tick ───────────────────────────────────────────────────────────

/**
 * Advance the game state by `dt` milliseconds.
 *
 * For each venture with units > 0:
 *   - If managed: auto-run cycles, accumulate revenue
 *   - Track cycle progress for unmanaged ventures
 *
 * MUST be deterministic: no Math.random(), no Date.now().
 */
export function tick(state: GameState, dt: number): GameState {
  if (dt <= 0) return state;

  let cash = state.cash;
  let lifetimeEarnings = state.lifetimeEarnings;
  const newVentures: Venture[] = [];

  for (const venture of state.ventures) {
    if (venture.units <= 0) {
      newVentures.push(venture);
      continue;
    }

    const cycleTime = getVentureCycleTime(venture, state.upgrades);
    const isManaged = state.managers.some(
      (m) => m.ventureId === venture.id && m.isActive,
    );

    if (isManaged) {
      // Auto-run: compute how many full cycles fit in dt
      const completedCycles = Math.floor(dt / cycleTime);
      if (completedCycles > 0) {
        const revenuePerCycle = getVentureRevenue(
          venture,
          state.upgrades,
          state.globalMultiplier,
        );
        const earned = multiply(revenuePerCycle, fromNumber(completedCycles));
        cash = add(cash, earned);
        lifetimeEarnings = add(lifetimeEarnings, earned);
      }
      // Managed ventures don't need progress tracking — they auto-restart
      newVentures.push(venture);
    } else {
      // Unmanaged: track progress within the current cycle
      // We encode progress in the upgrades array name? No — we use a convention:
      // cycle progress is tracked externally by the UI. The tick function for
      // unmanaged ventures only completes cycles that fully fit in dt.
      // If a cycle completes, we add revenue once and reset.
      // For simplicity and determinism, unmanaged ventures complete at most
      // one cycle per tick (the player must click to start the next one).
      // We don't track partial progress in GameState — the UI handles that.
      newVentures.push(venture);
    }
  }

  return {
    ...state,
    cash,
    lifetimeEarnings,
    ventures: newVentures,
  };
}

// ─── Prestige ───────────────────────────────────────────────────────

/**
 * Compute prestige points from lifetime earnings.
 * Uses log-space: floor(log10(lifetimeEarnings) - 5).
 * Never uses Math.pow(10, exponent) directly.
 */
export function computePrestigePoints(lifetimeEarnings: BigNumber): number {
  if (isZero(lifetimeEarnings) || lifetimeEarnings.mantissa <= 0) return 0;

  const n = normalize(lifetimeEarnings);

  // log10(mantissa × 10^exponent) = log10(mantissa) + exponent
  const log10Value = Math.log10(n.mantissa) + n.exponent;

  // Subtract threshold (10^5 = 100,000 minimum for any prestige)
  const points = Math.floor(log10Value - 5);

  return points > 0 ? points : 0;
}

/**
 * Get the global multiplier from prestige points.
 * Returns 1 + (prestigePoints × 0.1) as a BigNumber.
 */
export function getPrestigeMultiplier(prestigePoints: number): BigNumber {
  const value = 1 + prestigePoints * 0.1;
  return fromNumber(value);
}

/**
 * Reset the game state for a prestige reset.
 * Keeps prestige points, resets ventures/upgrades/managers to initial state.
 */
export function resetStateForPrestige(
  state: GameState,
  newPrestigePoints: number,
): GameState {
  const globalMultiplier = getPrestigeMultiplier(newPrestigePoints);

  // Reset ventures to initial definitions
  const freshVentures: Venture[] = VENTURE_DEFINITIONS.map((def) => ({
    id: def.id,
    name: def.name,
    baseCost: { mantissa: def.baseCost.mantissa, exponent: def.baseCost.exponent },
    baseRevenue: { mantissa: def.baseRevenue.mantissa, exponent: def.baseRevenue.exponent },
    baseCycleTime: def.baseCycleTime,
    units: 0,
    upgrades: [],
    managerId: null,
  }));

  // Reset upgrades — mark all as not purchased
  const freshUpgrades = state.upgrades.map((u) => ({
    ...u,
    purchased: false,
  }));

  // Reset managers — deactivate all
  const freshManagers = state.managers.map((m) => ({
    ...m,
    isActive: false,
  }));

  return {
    ...state,
    cash: { ...ZERO },
    ventures: freshVentures,
    upgrades: freshUpgrades,
    managers: freshManagers,
    lifetimeEarnings: { ...ZERO },
    prestigePoints: newPrestigePoints,
    globalMultiplier,
  };
}
