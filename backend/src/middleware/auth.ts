import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { verifyAccessToken } from "../utils/tokens";

export interface AuthedRequest extends Request {
  user?: { userId: string; email: string };
}

/**
 * Protects a route: requires a valid Bearer access token.
 * Unauthenticated requests are rejected before reaching any controller,
 * so private dashboard data is never exposed to anonymous callers.
 */
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(AppError.unauthorized("Missing or invalid authorization header"));
  }
  const token = header.slice(7);
  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch {
    return next(AppError.unauthorized("Session expired or invalid. Please log in again."));
  }
}

/** Attaches user if a valid token is present, but does not reject the request otherwise. */
export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    try {
      req.user = verifyAccessToken(header.slice(7));
    } catch {
      // ignore invalid token in optional context
    }
  }
  next();
}
