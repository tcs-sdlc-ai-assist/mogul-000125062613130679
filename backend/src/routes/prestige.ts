import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { requireAuth } from "../middleware/auth";
import { triggerPrestige } from "../services/prestigeService";
import type { PrestigeResponse } from "@mogul/economy";

// ─── Router ─────────────────────────────────────────────────────────

const router = Router();

// POST /prestige — Trigger a prestige (IPO) reset
router.post(
  "/",
  requireAuth,
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userId = req.user!.id;
      const result = triggerPrestige(userId);

      const body: PrestigeResponse = {
        prestigePoints: result.prestigePoints,
        globalMultiplier: result.globalMultiplier,
        state: result.state,
      };

      res.status(200).json(body);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
