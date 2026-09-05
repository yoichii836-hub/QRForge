import crypto from "crypto";
import { UAParser } from "ua-parser-js";
import { Request } from "express";
import { prisma } from "../config/prisma";

/**
 * Records a real scan event from request data. Never fabricates
 * geographic data — country/region/city are only populated if a reverse-
 * proxy / CDN header (e.g. CF-IPCountry) provides them; otherwise they are
 * left null and the analytics UI clearly reports "Unknown" rather than
 * inventing a location. The IP address itself is never stored — only a
 * one-way hash, to keep analytics privacy-conscious per the product spec.
 */
export async function recordScan(qrCodeId: string, req: Request) {
  const ua = new UAParser(req.headers["user-agent"] || "");
  const device = ua.getDevice();
  const browser = ua.getBrowser();
  const os = ua.getOS();

  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.socket.remoteAddress || "";
  const ipHash = ip ? crypto.createHash("sha256").update(ip).digest("hex") : null;

  const country = (req.headers["cf-ipcountry"] as string) || null;

  await prisma.qrScan.create({
    data: {
      qrCodeId,
      deviceType: device.type || "desktop",
      browser: browser.name || "Unknown",
      os: os.name || "Unknown",
      country,
      referrer: (req.headers["referer"] as string) || null,
      ipHash,
    },
  });
}
