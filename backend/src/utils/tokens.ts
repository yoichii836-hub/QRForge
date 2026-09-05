import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AccessTokenPayload {
  userId: string;
  email: string;
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as any });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
}

export function signRefreshToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN as any });
}

export function verifyRefreshToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as AccessTokenPayload;
}

export function refreshTokenExpiryDate(): Date {
  // 30 days from now, matching JWT_REFRESH_EXPIRES_IN default
  const days = parseInt((env.JWT_REFRESH_EXPIRES_IN.match(/\d+/) || ["30"])[0], 10);
  const unit = env.JWT_REFRESH_EXPIRES_IN.replace(/\d+/, "");
  const ms = unit === "d" ? days * 24 * 60 * 60 * 1000 : days * 60 * 1000;
  return new Date(Date.now() + ms);
}
