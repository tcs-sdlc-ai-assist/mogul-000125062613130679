// ─── Mogul Shared Types ─────────────────────────────────────────────
// Shared between frontend (@mogul/economy) and backend.
// All field names use camelCase to match the API contract.

// ─── Primitives ─────────────────────────────────────────────────────

/** Arbitrary-precision number represented as mantissa × 10^exponent. */
export interface BigNumber {
  mantissa: number;
  exponent: number;
}

/** User-selectable number display format. */
export type NumberNotation = 'suffix' | 'scientific';

// ─── Economy Entities ───────────────────────────────────────────────

/** A single venture (business) the player can own and upgrade. */
export interface Venture {
  id: string;
  name: string;
  baseCost: BigNumber;
  baseRevenue: BigNumber;
  baseCycleTime: number;
  units: number;
  upgrades: string[];
  managerId: string | null;
}

/** An upgrade that boosts a venture's revenue or speed. */
export interface Upgrade {
  id: string;
  ventureId: string;
  name: string;
  cost: BigNumber;
  multiplier: number;
  type: 'revenue' | 'speed';
  purchased: boolean;
}

/** A manager that automates a venture's cycle. */
export interface Manager {
  id: string;
  ventureId: string;
  name: string;
  cost: BigNumber;
  isActive: boolean;
}

// ─── Game State ─────────────────────────────────────────────────────

/** Full serializable game state persisted to the server. */
export interface GameState {
  cash: BigNumber;
  ventures: Venture[];
  upgrades: Upgrade[];
  managers: Manager[];
  lifetimeEarnings: BigNumber;
  prestigePoints: number;
  globalMultiplier: BigNumber;
  lastSeenAt: string;
}

// ─── User Settings ──────────────────────────────────────────────────

/** User preference and accessibility settings. */
export interface UserSettings {
  reducedMotion: boolean;
  numberNotation: NumberNotation;
  notificationsOptIn: boolean;
  keyboardPlay: boolean;
  scalableText: number;
  colorSignals: boolean;
  theme: 'dark' | 'light';
}

// ─── Achievements & Leaderboard ─────────────────────────────────────

/** A single achievement record. `unlockedAt` is null if still locked. */
export interface Achievement {
  key: string;
  unlockedAt: string | null;
}

/** A single entry on the leaderboard. */
export interface LeaderboardEntry {
  rank: number;
  handle: string;
  value: BigNumber;
  metric: 'networth' | 'lifetime' | 'prestige';
}

// ─── API Response Types ─────────────────────────────────────────────

/** Response from POST /api/auth/register and POST /api/auth/login. */
export interface AuthResponse {
  token: string;
  user: {
    id: number;
    handle: string;
    email: string;
  };
}

/** Response from GET /api/save. */
export interface SaveResponse {
  state: GameState;
  lastSeenAt: string;
}

/** Response from POST /api/offline. */
export interface OfflineEarningsResponse {
  offlineEarnings: BigNumber;
  elapsedSeconds: number;
  state: GameState;
}

/** Response from POST /api/prestige. */
export interface PrestigeResponse {
  prestigePoints: number;
  globalMultiplier: BigNumber;
  state: GameState;
}

/** Standard API error response shape. */
export interface ApiError {
  error: string;
  code: string;
  details?: unknown;
}

// ─── User Stats ─────────────────────────────────────────────────────

/** Aggregate stats returned by GET /api/me/stats. */
export interface UserStats {
  netWorth: BigNumber;
  lifetimeEarnings: BigNumber;
  prestigePoints: number;
  totalVentures: number;
  totalUpgrades: number;
  totalManagers: number;
  achievementsUnlocked: number;
  playTimeSec: number;
}

// ─── Constants ──────────────────────────────────────────────────────

/** Maximum offline duration in seconds (8 hours). */
export const MAX_OFFLINE_DURATION: number = 28800;

/** Exponential cost scaling factor for venture unit purchases. */
export const COST_EXPONENT: number = 1.15;

// ─── Venture Definitions ────────────────────────────────────────────

/** Initial configuration for a venture before any player interaction. */
export interface VentureDefinition {
  id: string;
  name: string;
  baseCost: BigNumber;
  baseRevenue: BigNumber;
  baseCycleTime: number;
}

/** Seed data: the starting ventures available to every new player. */
export const VENTURE_DEFINITIONS: readonly VentureDefinition[] = [
  {
    id: 'lemonade_stand',
    name: 'Lemonade Stand',
    baseCost: { mantissa: 4, exponent: 0 },
    baseRevenue: { mantissa: 1, exponent: 0 },
    baseCycleTime: 1000,
  },
  {
    id: 'newspaper_route',
    name: 'Newspaper Route',
    baseCost: { mantissa: 6, exponent: 1 },
    baseRevenue: { mantissa: 6, exponent: 1 },
    baseCycleTime: 3000,
  },
  {
    id: 'car_wash',
    name: 'Car Wash',
    baseCost: { mantissa: 7.2, exponent: 2 },
    baseRevenue: { mantissa: 5.4, exponent: 2 },
    baseCycleTime: 6000,
  },
  {
    id: 'pizza_shop',
    name: 'Pizza Shop',
    baseCost: { mantissa: 8.64, exponent: 3 },
    baseRevenue: { mantissa: 4.32, exponent: 3 },
    baseCycleTime: 12000,
  },
  {
    id: 'donut_shop',
    name: 'Donut Shop',
    baseCost: { mantissa: 1.036, exponent: 5 },
    baseRevenue: { mantissa: 5.184, exponent: 4 },
    baseCycleTime: 24000,
  },
  {
    id: 'shrimp_boat',
    name: 'Shrimp Boat',
    baseCost: { mantissa: 1.244, exponent: 6 },
    baseRevenue: { mantissa: 6.22, exponent: 5 },
    baseCycleTime: 48000,
  },
  {
    id: 'hockey_team',
    name: 'Hockey Team',
    baseCost: { mantissa: 1.493, exponent: 7 },
    baseRevenue: { mantissa: 7.464, exponent: 6 },
    baseCycleTime: 96000,
  },
  {
    id: 'movie_studio',
    name: 'Movie Studio',
    baseCost: { mantissa: 1.791, exponent: 8 },
    baseRevenue: { mantissa: 8.957, exponent: 7 },
    baseCycleTime: 192000,
  },
  {
    id: 'bank',
    name: 'Bank',
    baseCost: { mantissa: 2.149, exponent: 9 },
    baseRevenue: { mantissa: 1.075, exponent: 9 },
    baseCycleTime: 384000,
  },
  {
    id: 'oil_company',
    name: 'Oil Company',
    baseCost: { mantissa: 2.579, exponent: 10 },
    baseRevenue: { mantissa: 1.29, exponent: 10 },
    baseCycleTime: 768000,
  },
] as const;
