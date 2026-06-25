import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import type { ApiError } from "@mogul/economy";

// ─── Application Error Classes ──────────────────────────────────────

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, "VALIDATION_ERROR", details);
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized", code = "UNAUTHORIZED") {
    super(message, 401, code);
    this.name = "UnauthorizedError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, 404, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource already exists") {
    super(message, 409, "CONFLICT");
    this.name = "ConflictError";
  }
}

export class UnprocessableError extends AppError {
  constructor(message = "Unprocessable entity") {
    super(message, 422, "UNPROCESSABLE");
    this.name = "UnprocessableError";
  }
}

// ─── Centralized Error Handler (mount LAST) ─────────────────────────

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Zod validation errors → 400
  if (err instanceof ZodError) {
    const body: ApiError = {
      error: "Validation failed",
      code: "VALIDATION_ERROR",
      details: err.errors.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      })),
    };
    res.status(400).json(body);
    return;
  }

  // Known application errors
  if (err instanceof AppError) {
    const body: ApiError = {
      error: err.message,
      code: err.code,
      details: err.details ?? null,
    };
    res.status(err.statusCode).json(body);
    return;
  }

  // Unexpected errors → 500
  console.error("Unhandled error:", err);
  const body: ApiError = {
    error: "Internal server error",
    code: "INTERNAL_ERROR",
    details: null,
  };
  res.status(500).json(body);
};
