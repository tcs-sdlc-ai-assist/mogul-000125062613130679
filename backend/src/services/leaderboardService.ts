import { getDb } from "../db/index";
import type { BigNumber, LeaderboardEntry } from "@mogul/economy";

// ─── Metric → column whitelist ──────────────────────────────────────

type Metric = "networth" | "lifetime" | "prestige";

const METRIC_COLUMN: Record<Metric, string> = {
  networth: "net_worth_exp",
  lifetime: "lifetime_earnings_exp",
  prestige: "prestige_points",
};

// ─── Row shape returned by better-sqlite3 ───────────────────────────

interface LeaderboardRow {
  user_id: number;
  handle: string;
  net_worth_exp: number;
  lifetime_earnings_exp: number;
  prestige_points: number;
}

// ─── Query ──────────────────────────────────────────────────────────

/**
 * Return the top players ranked by the given metric.
 *
 * The column name is resolved through a static whitelist — never
 * interpolated from user input — so SQL injection is impossible.
 */
export function getLeaderboard(
  metric: Metric,
  limit: number = 10,
): LeaderboardEntry[] {
  const db = getDb();

  const column = METRIC_COLUMN[metric];

  // Column name comes from the whitelist above, so it is safe to
  // embed directly.  The LIMIT value is parameterized.
  const rows = db
    .prepare(
      `SELECT s.user_id, u.handle, s.net_worth_exp, s.lifetime_earnings_exp, s.prestige_points
       FROM saves s
       JOIN users u ON s.user_id = u.id
       ORDER BY ${column} DESC
       LIMIT ?`,
    )
    .all(limit) as LeaderboardRow[];

  return rows.map((r, idx): LeaderboardEntry => {
    const rawValue = r[column as keyof LeaderboardRow] as number;

    // Convert the stored exponent integer into a BigNumber.
    // For prestige_points the value is already a plain number, so
    // mantissa = value, exponent = 0.
    const value: BigNumber =
      metric === "prestige"
        ? { mantissa: rawValue, exponent: 0 }
        : { mantissa: 1, exponent: rawValue };

    return {
      rank: idx + 1,
      handle: r.handle,
      value,
      metric,
    };
  });
}
