import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const router = Router();
router.use(requireAuth);

const campaignSchema = z.object({
  name: z.string().min(1).max(150),
  description: z.string().max(500).optional(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  targetAudience: z.string().max(200).optional(),
});

router.get(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const campaigns = await prisma.qrCampaign.findMany({
      where: { ownerUserId: req.user!.userId },
      include: { _count: { select: { qrCodes: true } }, qrCodes: { include: { _count: { select: { scans: true } } } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({
      campaigns: campaigns.map((c: any) => ({
        ...c,
        qrCount: c._count.qrCodes,
        totalScans: c.qrCodes.reduce((sum: number, q: any) => sum + q._count.scans, 0),
        qrCodes: undefined,
      })),
    });
  })
);

router.post(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const data = campaignSchema.parse(req.body);
    const campaign = await prisma.qrCampaign.create({
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        ownerUserId: req.user!.userId,
      },
    });
    res.status(201).json({ campaign });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const campaign = await prisma.qrCampaign.findFirst({
      where: { id: req.params.id, ownerUserId: req.user!.userId },
      include: { qrCodes: { include: { _count: { select: { scans: true } } } } },
    });
    if (!campaign) throw AppError.notFound("Campaign not found.");
    res.json({ campaign });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.qrCampaign.findFirst({ where: { id: req.params.id, ownerUserId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Campaign not found.");
    const data = campaignSchema.partial().parse(req.body);
    const campaign = await prisma.qrCampaign.update({
      where: { id: req.params.id },
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
    });
    res.json({ campaign });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.qrCampaign.findFirst({ where: { id: req.params.id, ownerUserId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Campaign not found.");
    await prisma.qrCode.updateMany({ where: { campaignId: req.params.id }, data: { campaignId: null } });
    await prisma.qrCampaign.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

export default router;
