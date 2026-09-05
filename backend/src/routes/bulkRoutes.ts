import { Router } from "express";
import fs from "fs";
import Papa from "papaparse";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { upload } from "../middleware/upload";
import { bulkService } from "../services/bulkService";
import { bulkGenerateSchema } from "../validators/qrValidators";

const router = Router();
router.use(requireAuth);

/** Accepts a CSV file (name,url columns) and returns parsed rows for preview before generation starts. */
router.post(
  "/parse-csv",
  upload.single("file"),
  asyncHandler(async (req: AuthedRequest & { file?: Express.Multer.File }, res) => {
    if (!req.file) throw AppError.badRequest("No CSV file uploaded.");
    const text = req.file.buffer.toString("utf-8");
    const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
    if (parsed.errors.length > 0) {
      throw AppError.badRequest("Could not parse CSV file.", parsed.errors.slice(0, 5));
    }
    const rows = (parsed.data as any[])
      .map((r) => ({ name: (r.name || r.Name || "").trim(), url: (r.url || r.URL || "").trim() }))
      .filter((r) => r.name && r.url);

    if (rows.length === 0) {
      throw AppError.badRequest("No valid rows found. Ensure the CSV has 'name' and 'url' columns.");
    }
    if (rows.length > 2000) {
      throw AppError.badRequest("Maximum 2000 rows per bulk job.");
    }

    res.json({ rows, count: rows.length });
  })
);

router.post(
  "/generate",
  asyncHandler(async (req: AuthedRequest, res) => {
    const { rows, style } = bulkGenerateSchema.parse(req.body);
    const job = await bulkService.startJob(
      req.user!.userId,
      rows,
      { ...style, logoDataUrl: style.logoDataUrl ?? undefined },
      req.body.folderId || null
    );
    res.status(202).json({ job });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req: AuthedRequest, res) => {
    const job = await bulkService.getJob(req.user!.userId, req.params.id);
    if (!job) throw AppError.notFound("Bulk job not found.");
    res.json({ job });
  })
);

router.get(
  "/:id/download",
  asyncHandler(async (req: AuthedRequest, res) => {
    const job = await bulkService.getJob(req.user!.userId, req.params.id);
    if (!job || job.status !== "COMPLETED") throw AppError.notFound("Export not ready.");
    const zipPath = bulkService.zipPathFor(job);
    if (!zipPath || !fs.existsSync(zipPath)) throw AppError.notFound("Export file not found.");
    res.download(zipPath, "qrforge-bulk-export.zip");
  })
);

export default router;
