import { Router } from "express";
import { prisma } from "../config/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { analyticsService } from "../services/analyticsService";

const router = Router();
router.use(requireAuth);

router.get(
  "/summary",
  asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.user!.userId;

    const [analytics, recentQr, campaignCount] = await Promise.all([
      analyticsService.forUser(userId, 30),
      prisma.qrCode.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { _count: { select: { scans: true } } },
      }),
      prisma.qrCampaign.count({ where: { ownerUserId: userId } }),
    ]);

    res.json({
      stats: {
        totalQrCodes: analytics.totalQrCodes,
        activeQrCodes: analytics.activeQrCodes,
        totalScans: analytics.totalScansAllTime,
        uniqueScans: analytics.uniqueVisitors,
        activeCampaigns: campaignCount,
      },
      analytics,
      recentQrCodes: recentQr.map((q: any) => ({
        id: q.id,
        name: q.name,
        type: q.type,
        mode: q.mode,
        status: q.status,
        scans: q._count.scans,
        createdAt: q.createdAt,
      })),
    });
  })
);

export default router;
