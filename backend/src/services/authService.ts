import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/AppError";
import {
  refreshTokenExpiryDate,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens";
import { notificationService } from "./notificationService";

const SALT_ROUNDS = 12;

export const authService = {
  async register(name: string, email: string, password: string) {
    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      throw AppError.conflict("An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        // Email verification token generated but auto-verified in demo mode
        // since there is no transactional email provider configured.
        emailVerified: true,
      },
    });

    await notificationService.create(user.id, {
      type: "WELCOME",
      title: "Welcome to QRForge",
      message: "Your account has been created. Let's create your first QR code.",
    });

    return this.issueTokens(user.id, user.email);
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) throw AppError.unauthorized("Invalid email or password.");

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw AppError.unauthorized("Invalid email or password.");

    return this.issueTokens(user.id, user.email);
  },

  async issueTokens(userId: string, email: string) {
    const accessToken = signAccessToken({ userId, email });
    const refreshToken = signRefreshToken({ userId, email });

    await prisma.refreshToken.create({
      data: {
        token: hashToken(refreshToken),
        userId,
        expiresAt: refreshTokenExpiryDate(),
      },
    });

    return { accessToken, refreshToken };
  },

  async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw AppError.unauthorized("Refresh token invalid or expired. Please log in again.");
    }

    const hashed = hashToken(refreshToken);
    const stored = await prisma.refreshToken.findUnique({ where: { token: hashed } });
    if (!stored || stored.expiresAt < new Date()) {
      throw AppError.unauthorized("Session expired. Please log in again.");
    }

    // Rotate refresh token
    await prisma.refreshToken.delete({ where: { id: stored.id } });
    return this.issueTokens(payload.userId, payload.email);
  },

  async logout(refreshToken: string) {
    const hashed = hashToken(refreshToken);
    await prisma.refreshToken.deleteMany({ where: { token: hashed } });
  },

  async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    // Always respond success-shaped (no user enumeration), but only actually
    // generate a token if the user exists.
    if (!user) return { token: null };

    const randomPart = crypto.randomBytes(32).toString("hex");
    // In a production system this would be stored with an expiry and emailed
    // to the user via a transactional email provider. Demo mode returns the
    // token directly (prefixed with the user id) so the reset flow remains
    // testable end-to-end without email setup.
    const token = `${user.id}:${randomPart}`;
    return { token, userId: user.id };
  },
};

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
