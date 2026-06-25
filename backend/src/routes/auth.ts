import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { registerUser, loginUser } from "../services/authService";
import { validate } from "../middleware/validate";
import type { AuthResponse } from "@mogul/economy";

// ─── Validation Schemas ─────────────────────────────────────────────

const registerSchema = z.object({
  handle: z
    .string()
    .min(3, "Handle must be at least 3 characters")
    .max(20, "Handle must be at most 20 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// ─── Router ─────────────────────────────────────────────────────────

const router = Router();

// POST /register
router.post(
  "/register",
  validate(registerSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { handle, email, password } = req.body as z.infer<
        typeof registerSchema
      >;

      const result = await registerUser(handle, email, password);

      const body: AuthResponse = {
        token: result.token,
        user: {
          id: result.id,
          handle: result.handle,
          email: result.email,
        },
      };

      res.status(201).json(body);
    } catch (err) {
      next(err);
    }
  },
);

// POST /login
router.post(
  "/login",
  validate(loginSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body as z.infer<typeof loginSchema>;

      const result = await loginUser(email, password);

      const body: AuthResponse = {
        token: result.token,
        user: {
          id: result.id,
          handle: result.handle,
          email: result.email,
        },
      };

      res.status(200).json(body);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
