// ─── Venture Logic (pure, deterministic) ───────────────────────────
import type { BigNumber, GameState, Venture, Upgrade, Manager } from './types';
import { COST_EXPONENT, MAX_OFFLINE_DURATION } from './types';
import {
  ZERO,
  add,
  subtract,
  multiply,
  compare,
  isZero,
  fromNumber,
  normalize,
} from './big-number';

// ─── Cost / Revenue / Cycle ─────────────────────────────────────────

/**
 * Calculate the cost to buy the next unit of a venture.
 * cost = baseCost × COST_EXPONENT^units
 *
 * Uses repeated multiply in log-space to avoid Math.pow overflow.
 */
export function getVentureCost(venture: Venture, units: number): BigNumber {
  const costExponentBN = fromNumber(COST_EXPONENT);
  let result: BigNumber = { mantissa: venture.baseCost.mantissa, exponent: venture.baseCost.exponent };

  for (let i = 0; i < units; i++) {
    result = multiply(result, costExponentBN);
  }

  return result;
}

/**
 * Calculate the revenue per cycle for a venture, including upgrades and global multiplier.
 * revenue = baseRevenue × Π(upgrade.multiplier for revenue upgrades) × globalMultiplier
 */
export function getVentureRevenue(
  venture: Venture,
  upgrades: Upgrade[],
  globalMultiplier: BigNumber,
): BigNumber {
  let revenue: BigNumber = { mantissa: venture.baseRevenue.mantissa, exponent: venture.baseRevenue.exponent };

  // Apply revenue upgrade multipliers
  for (const upgrade of upgrades) {
    if (
      upgrade.ventureId === venture.id &&
      upgrade.type === 'revenue' &&
      upgrade.purchased
    ) {
      revenue = multiply(revenue, fromNumber(upgrade.multiplier));
    }
  }

  // Apply global multiplier
  revenue = multiply(revenue, globalMultiplier);

  // Multiply by number of units
  if (venture.units > 0) {
    revenue = multiply(revenue, fromNumber(venture.units));
  }

  return revenue;
}

/**
 * Calculate the cycle time for a venture, factoring in speed upgrades.
 * cycleTime = baseCycleTime / Π(upgrade.multiplier for speed upgrades)
 */
export function getVentureCycleTime(venture: Venture, upgrades: Upgrade[]): number {
  let speedMultiplier = 1;

  for (const upgrade of upgrades) {
    if (
      upgrade.ventureId === venture.id &&
      upgrade.type === 'speed' &&
      upgrade.purchased
    ) {
      speedMultiplier *= upgrade.multiplier;
    }
  }

  return venture.baseCycleTime / speedMultiplier;
}

/** Check if the player can afford a cost. */
export function canAfford(cash: BigNumber, cost: BigNumber): boolean {
  return compare(cash, cost) >= 0;
}

// ─── State Mutations (immutable) ────────────────────────────────────

/**
 * Buy one unit of a venture. Returns a new GameState or null if unaffordable.
 */
export function buyVenture(state: GameState, ventureId: string): GameState | null {
  const ventureIndex = state.ventures.findIndex((v) => v.id === ventureId);
  if (ventureIndex === -1) return null;

  const venture = state.ventures[ventureIndex];
  const cost = getVentureCost(venture, venture.units);

  if (!canAfford(state.cash, cost)) return null;

  const newCash = subtract(state.cash, cost);
  const newVentures = state.ventures.map((v, i) =>
    i === ventureIndex ? { ...v, units: v.units + 1 } : v,
  );

  return {
    ...state,
    cash: newCash,
    ventures: newVentures,
  };
}

/**
 * Purchase an upgrade. Returns a new GameState or null if unaffordable / already purchased.
 */
export function buyUpgrade(state: GameState, upgradeId: string): GameState | null {
  const upgradeIndex = state.upgrades.findIndex((u) => u.id === upgradeId);
  if (upgradeIndex === -1) return null;

  const upgrade = state.upgrades[upgradeIndex];
  if (upgrade.purchased) return null;
  if (!canAfford(state.cash, upgrade.cost)) return null;

  const newCash = subtract(state.cash, upgrade.cost);
  const newUpgrades = state.upgrades.map((u, i) =>
    i === upgradeIndex ? { ...u, purchased: true } : u,
  );

  return {
    ...state,
    cash: newCash,
    upgrades: newUpgrades,
  };
}

/**
 * Hire a manager. Returns a new GameState or null if unaffordable / already active.
 */
export function hireManager(state: GameState, managerId: string): GameState | null {
  const managerIndex = state.managers.findIndex((m) => m.id === managerId);
  if (managerIndex === -1) return null;

  const manager = state.managers[managerIndex];
  if (manager.isActive) return null;
  if (!canAfford(state.cash, manager.cost)) return null;

  const newCash = subtract(state.cash, manager.cost);
  const newManagers = state.managers.map((m, i) =>
    i === managerIndex ? { ...m, isActive: true } : m,
  );

  return {
    ...state,
    cash: newCash,
    managers: newManagers,
  };
}

/**
 * Calculate offline earnings for managed ventures.
 * Caps elapsed time to maxDuration (default MAX_OFFLINE_DURATION).
 */
export function calculateOfflineEarnings(
  state: GameState,
  elapsedSeconds: number,
  maxDuration: number = MAX_OFFLINE_DURATION,
): BigNumber {
  const cappedElapsed = Math.min(elapsedSeconds, maxDuration);
  const elapsedMs = cappedElapsed * 1000;

  let totalEarnings: BigNumber = { ...ZERO };

  for (const venture of state.ventures) {
    if (venture.units <= 0) continue;

    // Only managed ventures earn offline
    const manager = state.managers.find(
      (m) => m.ventureId === venture.id && m.isActive,
    );
    if (!manager) continue;

    const cycleTime = getVentureCycleTime(venture, state.upgrades);
    if (cycleTime <= 0) continue;

    const completedCycles = Math.floor(elapsedMs / cycleTime);
    if (completedCycles <= 0) continue;

    const revenuePerCycle = getVentureRevenue(
      venture,
      state.upgrades,
      state.globalMultiplier,
    );
    const ventureEarnings = multiply(revenuePerCycle, fromNumber(completedCycles));
    totalEarnings = add(totalEarnings, ventureEarnings);
  }

  return totalEarnings;
}
