import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { getLeaderboard } from "../services/leaderboardService";

// ─── Validation ─────────────────────────────────────────────────────

const leaderboardQuerySchema = z.object({
  by: z.enum(["networth", "lifetime", "prestige"]).default("networth"),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

// ─── Router ─────────────────────────────────────────────────────────

const router = Router();

// GET /leaderboard — public (no auth required)
router.get(
  "/",
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = leaderboardQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        next(parsed.error);
        return;
      }

      const { by, limit } = parsed.data;
      const entries = getLeaderboard(by, limit);

      res.status(200).json({ entries });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
