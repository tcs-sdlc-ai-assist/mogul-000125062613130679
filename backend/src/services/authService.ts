import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb } from "../db/index";
import { config } from "../config";
import {
  ConflictError,
  UnauthorizedError,
} from "../middleware/errorHandler";
import type { AuthResult } from "../types/index";

// ─── Constants ──────────────────────────────────────────────────────

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = "7d";

// ─── Token Generation ───────────────────────────────────────────────

/**
 * Create a signed JWT for the given user.
 * Uses `sub` as the standard subject claim (matches requireAuth middleware).
 */
export function generateToken(userId: number, handle: string): string {
  return jwt.sign({ sub: String(userId), handle }, config.jwtSecret, {
    expiresIn: TOKEN_EXPIRY,
  });
}

// ─── Register ───────────────────────────────────────────────────────

export async function registerUser(
  handle: string,
  email: string,
  password: string,
): Promise<AuthResult> {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const db = getDb();

  try {
    const stmt = db.prepare(
      "INSERT INTO users (handle, email, password_hash) VALUES (?, ?, ?)",
    );
    const info = stmt.run(handle, email, passwordHash);
    const userId = Number(info.lastInsertRowid);

    const token = generateToken(userId, handle);

    return { id: userId, handle, email, token };
  } catch (err: unknown) {
    // sql.js throws a generic Error whose message contains the constraint text
    if (
      err instanceof Error &&
      err.message.includes("UNIQUE constraint failed")
    ) {
      throw new ConflictError("Handle or email already exists");
    }
    throw err;
  }
}

// ─── Login ──────────────────────────────────────────────────────────

interface UserRow {
  id: number;
  handle: string;
  email: string;
  password_hash: string;
}

export async function loginUser(
  email: string,
  password: string,
): Promise<AuthResult> {
  const db = getDb();

  const row = db
    .prepare("SELECT id, handle, email, password_hash FROM users WHERE email = ?")
    .get(email) as UserRow | undefined;

  if (!row) {
    throw new UnauthorizedError("Invalid credentials");
  }

  const match = await bcrypt.compare(password, row.password_hash);

  if (!match) {
    throw new UnauthorizedError("Invalid credentials");
  }

  const token = generateToken(row.id, row.handle);

  return { id: row.id, handle: row.handle, email: row.email, token };
}
