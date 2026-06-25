import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  loadGameState,
  saveGameState,
  calculateOfflineEarnings,
} from "../services/saveService";
import type { SaveResponse, OfflineEarningsResponse } from "@mogul/economy";
import { NotFoundError } from "../middleware/errorHandler";

// ─── Validation Schemas ─────────────────────────────────────────────

const bigNumberSchema = z.object({
  mantissa: z.number(),
  exponent: z.number(),
});

const ventureSchema = z.object({
  id: z.string(),
  name: z.string(),
  baseCost: bigNumberSchema,
  baseRevenue: bigNumberSchema,
  baseCycleTime: z.number(),
  units: z.number().int().min(0),
  upgrades: z.array(z.string()),
  managerId: z.string().nullable(),
});

const upgradeSchema = z.object({
  id: z.string(),
  ventureId: z.string(),
  name: z.string(),
  cost: bigNumberSchema,
  multiplier: z.number(),
  type: z.enum(["revenue", "speed"]),
  purchased: z.boolean(),
});

const managerSchema = z.object({
  id: z.string(),
  ventureId: z.string(),
  name: z.string(),
  cost: bigNumberSchema,
  isActive: z.boolean(),
});

const saveBodySchema = z.object({
  state: z.object({
    cash: bigNumberSchema,
    ventures: z.array(ventureSchema),
    upgrades: z.array(upgradeSchema),
    managers: z.array(managerSchema),
    lifetimeEarnings: bigNumberSchema,
    prestigePoints: z.number().min(0),
    globalMultiplier: bigNumberSchema,
    lastSeenAt: z.string(),
  }),
});

// ─── Router ─────────────────────────────────────────────────────────

const router = Router();

// GET /save — Load the player's saved game state
router.get(
  "/",
  requireAuth,
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userId = req.user!.id;
      const result = loadGameState(userId);

      if (!result) {
        throw new NotFoundError("No save found for this user");
      }

      const body: SaveResponse = {
        state: result.state,
        lastSeenAt: result.lastSeenAt,
      };

      res.status(200).json(body);
    } catch (err) {
      next(err);
    }
  },
);

// POST /save — Persist the player's game state
router.post(
  "/",
  requireAuth,
  validate(saveBodySchema),
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userId = req.user!.id;
      const { state } = req.body as z.infer<typeof saveBodySchema>;

      const result = saveGameState(userId, state);

      res.status(200).json({ success: result.success, updatedAt: result.updatedAt });
    } catch (err) {
      next(err);
    }
  },
);

// POST /offline — Calculate and apply offline earnings
router.post(
  "/offline",
  requireAuth,
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userId = req.user!.id;
      const result = calculateOfflineEarnings(userId);

      const body: OfflineEarningsResponse = {
        offlineEarnings: result.offlineEarnings,
        elapsedSeconds: result.elapsedSeconds,
        state: result.state,
      };

      res.status(200).json(body);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
