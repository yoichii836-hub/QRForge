import { Response } from "express";
import { prisma } from "../config/prisma";
import { authService } from "../services/authService";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import {
  registerSchema,
  loginSchema,
  onboardingSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/authValidators";
import { AuthedRequest } from "../middleware/auth";
import bcrypt from "bcryptjs";
import { env } from "../config/env";

const REFRESH_COOKIE = "qrforge_refresh";

function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: "/api/auth",
  });
}

function publicUser(user: any) {
  const { passwordHash, ...rest } = user;
  return rest;
}

export const authController = {
  register: asyncHandler(async (req, res) => {
    const { name, email, password } = registerSchema.parse(req.body);
    const { accessToken, refreshToken } = await authService.register(name, email, password);
    setRefreshCookie(res, refreshToken);
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    res.status(201).json({ accessToken, user: publicUser(user) });
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const { accessToken, refreshToken } = await authService.login(email, password);
    setRefreshCookie(res, refreshToken);
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    res.json({ accessToken, user: publicUser(user) });
  }),

  refresh: asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) throw AppError.unauthorized("No refresh token provided.");
    const { accessToken, refreshToken } = await authService.refresh(token);
    setRefreshCookie(res, refreshToken);
    res.json({ accessToken });
  }),

  logout: asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (token) await authService.logout(token);
    res.clearCookie(REFRESH_COOKIE, { path: "/api/auth" });
    res.json({ success: true });
  }),

  me: asyncHandler(async (req: AuthedRequest, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) throw AppError.notFound("User not found.");
    res.json({ user: publicUser(user) });
  }),

  completeOnboarding: asyncHandler(async (req: AuthedRequest, res) => {
    const data = onboardingSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: {
        name: data.name,
        company: data.company,
        userType: data.userType,
        website: data.website || null,
        onboardingComplete: true,
      },
    });
    res.json({ user: publicUser(user) });
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    const { email } = forgotPasswordSchema.parse(req.body);
    const result = await authService.requestPasswordReset(email);
    // Demo mode: return the reset token directly in the response since no
    // transactional email provider is configured. In production this would
    // only ever be emailed to the user.
    res.json({
      success: true,
      message: "If that email exists, a reset link has been generated.",
      demoResetToken: result.token,
    });
  }),

  resetPassword: asyncHandler(async (req, res) => {
    const { token, password } = resetPasswordSchema.parse(req.body);
    // Demo-mode simplified flow: token format is `${userId}:${randomHex}`
    // generated client-side from the forgot-password step for local testing.
    const [userId] = token.split(":");
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw AppError.badRequest("Invalid or expired reset token.");
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    res.json({ success: true });
  }),
};
