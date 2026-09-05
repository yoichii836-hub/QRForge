import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const router = Router();
router.use(requireAuth);

const brandKitSchema = z.object({
  name: z.string().min(1).max(100),
  logoUrl: z.string().optional().nullable(),
  primaryColor: z.string().default("#4F46E5"),
  secondaryColor: z.string().default("#7C3AED"),
  defaultStyle: z.record(z.any()).optional(),
  defaultCta: z.string().max(60).optional(),
  defaultFrame: z.string().optional(),
  isDefault: z.boolean().optional(),
});

router.get(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const kits = await prisma.brandKit.findMany({ where: { userId: req.user!.userId }, orderBy: { createdAt: "desc" } });
    res.json({
      brandKits: kits.map((k: any) => ({ ...k, defaultStyle: k.defaultStyle ? JSON.parse(k.defaultStyle) : null })),
    });
  })
);

router.post(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const data = brandKitSchema.parse(req.body);
    if (data.isDefault) {
      await prisma.brandKit.updateMany({ where: { userId: req.user!.userId }, data: { isDefault: false } });
    }
    const kit = await prisma.brandKit.create({
      data: { ...data, defaultStyle: data.defaultStyle ? JSON.stringify(data.defaultStyle) : null, userId: req.user!.userId },
    });
    res.status(201).json({ brandKit: kit });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.brandKit.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Brand kit not found.");
    const data = brandKitSchema.partial().parse(req.body);
    if (data.isDefault) {
      await prisma.brandKit.updateMany({ where: { userId: req.user!.userId }, data: { isDefault: false } });
    }
    const kit = await prisma.brandKit.update({
      where: { id: req.params.id },
      data: { ...data, defaultStyle: data.defaultStyle ? JSON.stringify(data.defaultStyle) : undefined },
    });
    res.json({ brandKit: kit });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.brandKit.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Brand kit not found.");
    await prisma.brandKit.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

export default router;
