import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  getSettings,
  upsertSettings,
  updateSettings,
} from "../services/settingsService";
import type { UserSettings } from "@mogul/economy";

// ─── Validation Schemas ─────────────────────────────────────────────

const settingsSchema = z.object({
  reducedMotion: z.boolean(),
  numberNotation: z.enum(["suffix", "scientific"]),
  notificationsOptIn: z.boolean(),
  keyboardPlay: z.boolean(),
  scalableText: z.number().min(0.8).max(2.0),
  colorSignals: z.boolean(),
  theme: z.enum(["dark", "light"]),
});

const partialSettingsSchema = settingsSchema.partial();

// ─── Router ─────────────────────────────────────────────────────────

const router = Router();

// GET /settings — retrieve current user settings
router.get(
  "/settings",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const settings: UserSettings = getSettings(req.user!.id);
      res.status(200).json({ settings });
    } catch (err) {
      next(err);
    }
  },
);

// POST /settings — full replace of user settings
router.post(
  "/settings",
  requireAuth,
  validate(settingsSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = req.body as z.infer<typeof settingsSchema>;
      const settings: UserSettings = upsertSettings(req.user!.id, body);
      res.status(200).json({ settings });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /settings — partial update of user settings
router.patch(
  "/settings",
  requireAuth,
  validate(partialSettingsSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = req.body as z.infer<typeof partialSettingsSchema>;
      const settings: UserSettings = updateSettings(req.user!.id, body);
      res.status(200).json({ settings });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
