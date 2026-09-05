import { Router } from "express";
import { prisma } from "../config/prisma";
import { qrService } from "../services/qrService";
import { recordScan } from "../services/scanService";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

/**
 * Real dynamic-QR redirect endpoint. The QR image itself only ever encodes
 * this stable URL — changing the destination in the dashboard updates the
 * database row, not the QR image, so a previously printed/shared QR code
 * keeps working after the destination changes.
 */
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const qr = await prisma.qrCode.findUnique({ where: { id } });

    if (!qr || qr.mode !== "DYNAMIC") {
      return res.status(404).send(renderErrorPage("This QR code does not exist."));
    }

    if (qr.status === "PAUSED") {
      return res.status(410).send(renderErrorPage("This QR code has been paused by its owner."));
    }

    const destination = await qrService.getActiveDestination(id);
    if (!destination || !isSafeUrl(destination.url)) {
      return res.status(404).send(renderErrorPage("This QR code has no valid destination configured."));
    }

    // Record the scan (fire-and-forget from the client's perspective, but
    // awaited here so it reliably lands before redirecting).
    await recordScan(id, req);

    return res.redirect(302, destination.url);
  })
);

/** Basic SSRF / unsafe-redirect protection: only allow http(s) URLs. */
function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function renderErrorPage(message: string): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"/><title>QRForge</title>
<style>body{font-family:Inter,Arial,sans-serif;background:#0B0F19;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;}
.card{background:#141B2D;padding:2.5rem;border-radius:16px;max-width:420px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4);}
h1{font-size:1.25rem;margin-bottom:.5rem;} p{color:#9CA3AF;font-size:.9rem;}</style></head>
<body><div class="card"><h1>QRForge</h1><p>${message}</p></div></body></html>`;
}

export default router;
