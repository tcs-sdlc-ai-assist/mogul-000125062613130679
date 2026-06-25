// ─── Re-exports from @mogul/economy ────────────────────────────────
export type {
  BigNumber,
  GameState,
  Venture,
  Upgrade,
  Manager,
  UserSettings,
  Achievement,
  LeaderboardEntry,
  AuthResponse,
  SaveResponse,
  OfflineEarningsResponse,
  PrestigeResponse,
  ApiError,
  NumberNotation,
  UserStats,
} from '@mogul/economy';

// ─── Frontend-only Types ───────────────────────────────────────────

/** Authenticated user profile (subset returned by the auth endpoints). */
export interface User {
  id: number;
  handle: string;
  email: string;
}

/** Frontend authentication state tracked in context / store. */
export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
}

/** Discriminated union of game actions dispatched by the UI. */
export type GameAction =
  | { type: 'BUY_VENTURE'; ventureId: string }
  | { type: 'BUY_UPGRADE'; upgradeId: string }
  | { type: 'HIRE_MANAGER'; managerId: string }
  | { type: 'COLLECT_REVENUE'; ventureId: string }
  | { type: 'PRESTIGE' }
  | { type: 'TICK'; deltaMs: number }
  | { type: 'LOAD_STATE'; state: import('@mogul/economy').GameState };
