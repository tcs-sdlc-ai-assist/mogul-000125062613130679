import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { requireAuth } from "../middleware/auth";
import { getDb } from "../db/index";
import type { BigNumber } from "@mogul/economy";

// ─── Row Interfaces ─────────────────────────────────────────────────

interface SaveRow {
  net_worth_exp: number;
  lifetime_earnings_exp: number;
  prestige_points: number;
}

interface CountRow {
  cnt: number;
}

interface RankRow {
  rnk: number;
}

// ─── Response Shape ─────────────────────────────────────────────────

interface StatsResponse {
  stats: {
    netWorth: BigNumber;
    lifetimeEarnings: BigNumber;
    prestigePoints: number;
    achievementCount: number;
    ranks: {
      networth: number;
      lifetime: number;
      prestige: number;
    };
  };
}

// ─── Router ─────────────────────────────────────────────────────────

const router = Router();

// GET /stats — aggregate stats for the authenticated user
router.get(
  "/stats",
  requireAuth,
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userId = req.user!.id;
      const db = getDb();

      // ── Fetch save data ──────────────────────────────────────────
      const saveRow = db
        .prepare(
          "SELECT net_worth_exp, lifetime_earnings_exp, prestige_points FROM saves WHERE user_id = ?",
        )
        .get(userId) as SaveRow | undefined;

      const netWorthExp = saveRow?.net_worth_exp ?? 0;
      const lifetimeEarningsExp = saveRow?.lifetime_earnings_exp ?? 0;
      const prestigePoints = saveRow?.prestige_points ?? 0;

      // Convert stored exponents into BigNumber representations
      const netWorth: BigNumber =
        netWorthExp === 0
          ? { mantissa: 0, exponent: 0 }
          : { mantissa: 1, exponent: netWorthExp };

      const lifetimeEarnings: BigNumber =
        lifetimeEarningsExp === 0
          ? { mantissa: 0, exponent: 0 }
          : { mantissa: 1, exponent: lifetimeEarningsExp };

      // ── Achievement count ────────────────────────────────────────
      const achRow = db
        .prepare(
          "SELECT COUNT(*) AS cnt FROM achievements WHERE user_id = ?",
        )
        .get(userId) as CountRow | undefined;

      const achievementCount = achRow?.cnt ?? 0;

      // ── Leaderboard ranks ────────────────────────────────────────
      // Rank = 1 + number of players with a strictly higher value.
      // If the user has no save row, rank defaults to 0 (unranked).

      const networthRankRow = saveRow
        ? (db
            .prepare(
              `SELECT COUNT(*) + 1 AS rnk FROM saves WHERE net_worth_exp > ?`,
            )
            .get(netWorthExp) as RankRow)
        : undefined;

      const lifetimeRankRow = saveRow
        ? (db
            .prepare(
              `SELECT COUNT(*) + 1 AS rnk FROM saves WHERE lifetime_earnings_exp > ?`,
            )
            .get(lifetimeEarningsExp) as RankRow)
        : undefined;

      const prestigeRankRow = saveRow
        ? (db
            .prepare(
              `SELECT COUNT(*) + 1 AS rnk FROM saves WHERE prestige_points > ?`,
            )
            .get(prestigePoints) as RankRow)
        : undefined;

      const body: StatsResponse = {
        stats: {
          netWorth,
          lifetimeEarnings,
          prestigePoints,
          achievementCount,
          ranks: {
            networth: networthRankRow?.rnk ?? 0,
            lifetime: lifetimeRankRow?.rnk ?? 0,
            prestige: prestigeRankRow?.rnk ?? 0,
          },
        },
      };

      res.status(200).json(body);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
