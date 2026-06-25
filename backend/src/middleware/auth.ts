import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { UnauthorizedError } from "./errorHandler";

// ─── Extend Express Request ─────────────────────────────────────────

export interface AuthPayload {
  id: number;
  handle: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

// ─── JWT Verification Middleware (required auth) ────────────────────

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new UnauthorizedError("Missing or malformed authorization header");
    }

    const token = header.slice(7);
    const decoded = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;

    if (!decoded.sub) {
      throw new UnauthorizedError("Invalid token payload");
    }

    req.user = {
      id: parseInt(decoded.sub, 10),
      handle: (decoded as Record<string, unknown>)["handle"] as string ?? "",
    };

    next();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      next(err);
      return;
    }
    if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
      next(new UnauthorizedError("Invalid or expired token"));
      return;
    }
    next(err);
  }
}

// ─── Optional Auth Middleware ───────────────────────────────────────
// Attaches user if a valid token is present, but does NOT reject if missing.

export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    next();
    return;
  }

  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;

    if (decoded.sub) {
      req.user = {
        id: parseInt(decoded.sub, 10),
        handle: (decoded as Record<string, unknown>)["handle"] as string ?? "",
      };
    }
  } catch {
    // Token invalid — proceed without user, don't reject
  }

  next();
}
