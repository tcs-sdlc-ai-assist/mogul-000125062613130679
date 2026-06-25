import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";

/**
 * Returns Express middleware that validates `req.body` against the given
 * Zod schema.  On success the parsed (and potentially transformed) value
 * replaces `req.body`; on failure the ZodError is forwarded to `next()`
 * where the centralized error handler converts it to a 400 response.
 */
export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(result.error);
      return;
    }

    req.body = result.data;
    next();
  };
}
