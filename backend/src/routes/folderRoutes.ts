import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const router = Router();
router.use(requireAuth);

const folderSchema = z.object({
  name: z.string().min(1).max(100),
  parentId: z.string().optional().nullable(),
});

router.get(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const folders = await prisma.qrFolder.findMany({
      where: { userId: req.user!.userId },
      include: { _count: { select: { qrCodes: true } } },
      orderBy: { name: "asc" },
    });
    res.json({ folders: folders.map((f: any) => ({ ...f, qrCount: f._count.qrCodes })) });
  })
);

router.post(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const data = folderSchema.parse(req.body);
    const folder = await prisma.qrFolder.create({ data: { ...data, userId: req.user!.userId } });
    res.status(201).json({ folder });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const data = folderSchema.partial().parse(req.body);
    const existing = await prisma.qrFolder.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Folder not found.");
    const folder = await prisma.qrFolder.update({ where: { id: req.params.id }, data });
    res.json({ folder });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.qrFolder.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Folder not found.");
    await prisma.qrCode.updateMany({ where: { folderId: req.params.id }, data: { folderId: null } });
    await prisma.qrFolder.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

router.post(
  "/bulk-move",
  asyncHandler(async (req: AuthedRequest, res) => {
    const schema = z.object({ qrIds: z.array(z.string()).min(1), folderId: z.string().nullable() });
    const { qrIds, folderId } = schema.parse(req.body);
    await prisma.qrCode.updateMany({
      where: { id: { in: qrIds }, userId: req.user!.userId },
      data: { folderId },
    });
    res.json({ success: true, moved: qrIds.length });
  })
);

export default router;
