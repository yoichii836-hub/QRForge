import fs from "fs";
import path from "path";
import archiver from "archiver";
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { encodeQrContent } from "./qrContentEncoder";
import { generateQrSvg, QrStyleConfig } from "./qrRenderService";
import { exportQr } from "./qrExportService";
import { notificationService } from "./notificationService";

const BULK_DIR = path.join(env.UPLOAD_DIR, "bulk");
if (!fs.existsSync(BULK_DIR)) fs.mkdirSync(BULK_DIR, { recursive: true });

interface BulkRow {
  name: string;
  url: string;
}

/**
 * Starts a bulk-generation job. Returns immediately with a job id; the rows
 * are then generated in the background in small batches (yielding to the
 * event loop between batches) so the API and the rest of the app stay
 * responsive even for large (1000+) batches, matching the "do not freeze
 * the UI" requirement. Progress is persisted to BulkJob and polled by the
 * client.
 */
export const bulkService = {
  async startJob(userId: string, rows: BulkRow[], style: QrStyleConfig, folderId?: string | null) {
    const job = await prisma.bulkJob.create({
      data: { userId, totalCount: rows.length, status: "PENDING" },
    });

    // Fire and forget — processed in the background.
    setImmediate(() => this.process(job.id, userId, rows, style, folderId).catch(async (err) => {
      await prisma.bulkJob.update({
        where: { id: job.id },
        data: { status: "FAILED", errorLog: String(err?.message || err) },
      });
    }));

    return job;
  },

  async process(jobId: string, userId: string, rows: BulkRow[], style: QrStyleConfig, folderId?: string | null) {
    await prisma.bulkJob.update({ where: { id: jobId }, data: { status: "PROCESSING" } });

    const zipPath = path.join(BULK_DIR, `${jobId}.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.pipe(output);

    const BATCH_SIZE = 25;
    let processed = 0;

    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      const batch = rows.slice(i, i + BATCH_SIZE);

      for (const row of batch) {
        const payload = encodeQrContent("URL", { url: row.url });
        const svg = generateQrSvg(payload, style);
        const pngBuffer = await exportQr(svg, "png", 512);

        await prisma.qrCode.create({
          data: {
            name: row.name,
            type: "URL",
            mode: "STATIC",
            status: "ACTIVE",
            content: JSON.stringify({ url: row.url }),
            style: JSON.stringify(style),
            userId,
            folderId: folderId || null,
          },
        });

        const safeName = row.name.replace(/[^a-z0-9\-_]+/gi, "_").slice(0, 60) || "qr";
        archive.append(pngBuffer, { name: `${safeName}_${processed + 1}.png` });

        processed += 1;
      }

      await prisma.bulkJob.update({ where: { id: jobId }, data: { processedCount: processed } });
      // Yield control back to the event loop so other requests (including
      // this job's own progress-polling endpoint) are not starved.
      await new Promise((resolve) => setImmediate(resolve));
    }

    await new Promise<void>((resolve, reject) => {
      output.on("close", () => resolve());
      archive.on("error", reject);
      archive.finalize();
    });

    await prisma.bulkJob.update({
      where: { id: jobId },
      data: { status: "COMPLETED", resultZipPath: `${jobId}.zip`, processedCount: processed },
    });

    await notificationService.create(userId, {
      type: "BULK_COMPLETE",
      title: "Bulk generation completed",
      message: `${processed} QR codes were generated and are ready to download.`,
    });
  },

  async getJob(userId: string, jobId: string) {
    return prisma.bulkJob.findFirst({ where: { id: jobId, userId } });
  },

  zipPathFor(job: { id: string; resultZipPath: string | null }) {
    return job.resultZipPath ? path.join(BULK_DIR, job.resultZipPath) : null;
  },
};
