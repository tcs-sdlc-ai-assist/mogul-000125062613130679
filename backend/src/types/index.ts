import type { AuthPayload } from "../middleware/auth";

// ─── Re-export AuthPayload for convenience ──────────────────────────
export type { AuthPayload };

// ─── Extend Express Request (augmentation) ──────────────────────────
// The canonical declaration lives in middleware/auth.ts via `declare global`.
// This file re-exports the payload type so other modules can import it
// from a single location without pulling in the middleware.

// ─── Auth result returned by the auth service ───────────────────────

export interface AuthResult {
  id: number;
  handle: string;
  email: string;
  token: string;
}
