import { Router } from "express";
import archiver from "archiver";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { qrService } from "../services/qrService";
import { exportQr, ExportFormat } from "../services/qrExportService";
import { generateQrSvg } from "../services/qrRenderService";

const router = Router();
router.use(requireAuth);

const selectionSchema = z.object({
  qrIds: z.array(z.string()).min(1).max(500),
  format: z.enum(["png", "svg", "pdf"]).default("png"),
});

/** Streams a ZIP containing the selected QR codes in the requested format. */
router.post(
  "/selected",
  asyncHandler(async (req: AuthedRequest, res) => {
    const { qrIds, format } = selectionSchema.parse(req.body);

    const codes = await prisma.qrCode.findMany({ where: { id: { in: qrIds }, userId: req.user!.userId } });
    if (codes.length === 0) throw AppError.notFound("No matching QR codes found.");

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="qrforge-export.zip"`);

    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.pipe(res);

    for (const qr of codes) {
      const payload = qrService.resolvePayload(qr.type, qr.mode, JSON.parse(qr.content), qr.id);
      const style = JSON.parse(qr.style);
      const svg = generateQrSvg(payload, style);
      const buffer = await exportQr(svg, format as ExportFormat, 1024);
      const safeName = qr.name.replace(/[^a-z0-9\-_]+/gi, "_").slice(0, 60) || qr.id;
      archive.append(buffer, { name: `${safeName}.${format}` });
    }

    await archive.finalize();
  })
);

export default router;
