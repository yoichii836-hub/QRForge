import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const router = Router();
router.use(requireAuth);

const templateSchema = z.object({
  name: z.string().min(1).max(150),
  category: z.enum(["restaurant", "business", "event", "product", "marketing", "social", "wifi", "contact"]),
  qrType: z.string(),
  config: z.record(z.any()),
});

router.get(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const templates = await prisma.qrTemplate.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ templates: templates.map((t: any) => ({ ...t, config: JSON.parse(t.config) })) });
  })
);

router.post(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const data = templateSchema.parse(req.body);
    const template = await prisma.qrTemplate.create({
      data: { ...data, config: JSON.stringify(data.config), userId: req.user!.userId },
    });
    res.status(201).json({ template: { ...template, config: data.config } });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.qrTemplate.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Template not found.");
    const data = templateSchema.partial().parse(req.body);
    const template = await prisma.qrTemplate.update({
      where: { id: req.params.id },
      data: { ...data, config: data.config ? JSON.stringify(data.config) : undefined },
    });
    res.json({ template: { ...template, config: JSON.parse(template.config) } });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.qrTemplate.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Template not found.");
    await prisma.qrTemplate.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

router.post(
  "/:id/duplicate",
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.qrTemplate.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) throw AppError.notFound("Template not found.");
    const template = await prisma.qrTemplate.create({
      data: {
        name: `${existing.name} (copy)`,
        category: existing.category,
        qrType: existing.qrType,
        config: existing.config,
        userId: req.user!.userId,
      },
    });
    res.status(201).json({ template: { ...template, config: JSON.parse(template.config) } });
  })
);

export default router;
