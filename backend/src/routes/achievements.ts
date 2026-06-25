import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  getAchievements,
  unlockAchievement,
} from "../services/achievementService";

// ─── Validation Schemas ─────────────────────────────────────────────

const unlockSchema = z.object({
  key: z.string().min(1, "Achievement key is required"),
});

// ─── Router ─────────────────────────────────────────────────────────

const router = Router();

// GET /achievements — list all unlocked achievements for the authenticated user
router.get(
  "/",
  requireAuth,
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userId = req.user!.id;
      const achievements = getAchievements(userId);
      res.status(200).json({ achievements });
    } catch (err) {
      next(err);
    }
  },
);

// POST /achievements/unlock — unlock a specific achievement
router.post(
  "/unlock",
  requireAuth,
  validate(unlockSchema),
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userId = req.user!.id;
      const { key } = req.body as z.infer<typeof unlockSchema>;
      const achievement = unlockAchievement(userId, key);
      res.status(201).json({ achievement });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
