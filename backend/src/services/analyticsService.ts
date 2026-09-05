import { prisma } from "../config/prisma";
import { AppError } from "../utils/AppError";

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export const analyticsService = {
  /** Analytics for a single QR code — only ever built from real QrScan rows. */
  async forQrCode(userId: string, qrCodeId: string, rangeDays = 30) {
    const qr = await prisma.qrCode.findFirst({ where: { id: qrCodeId, userId } });
    if (!qr) throw AppError.notFound("QR code not found.");

    const since = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000);
    const scans = await prisma.qrScan.findMany({
      where: { qrCodeId, scannedAt: { gte: since } },
      orderBy: { scannedAt: "asc" },
    });

    return buildAnalyticsFromScans(scans);
  },

  /** Aggregate analytics across all of a user's QR codes for the dashboard. */
  async forUser(userId: string, rangeDays = 30) {
    const since = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000);
    const [totalQr, activeQr, scans, topQr] = await Promise.all([
      prisma.qrCode.count({ where: { userId } }),
      prisma.qrCode.count({ where: { userId, status: "ACTIVE" } }),
      prisma.qrScan.findMany({
        where: { qrCode: { userId }, scannedAt: { gte: since } },
        orderBy: { scannedAt: "asc" },
      }),
      prisma.qrCode.findMany({
        where: { userId },
        include: { _count: { select: { scans: true } } },
        orderBy: { scans: { _count: "desc" } },
        take: 5,
      }),
    ]);

    const totalScansAllTime = await prisma.qrScan.count({ where: { qrCode: { userId } } });

    const base = buildAnalyticsFromScans(scans);
    return {
      ...base,
      totalQrCodes: totalQr,
      activeQrCodes: activeQr,
      totalScansAllTime,
      topQrCodes: topQr.map((q: any) => ({ id: q.id, name: q.name, type: q.type, scans: q._count.scans })),
    };
  },
};

function buildAnalyticsFromScans(scans: { scannedAt: Date; deviceType: string | null; browser: string | null; os: string | null; country: string | null; ipHash: string | null }[]) {
  const totalScans = scans.length;
  const uniqueVisitors = new Set(scans.map((s) => s.ipHash).filter(Boolean)).size;

  const dailyMap = new Map<string, number>();
  const deviceMap = new Map<string, number>();
  const browserMap = new Map<string, number>();
  const osMap = new Map<string, number>();
  const countryMap = new Map<string, number>();

  for (const s of scans) {
    const key = dayKey(s.scannedAt);
    dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
    const device = s.deviceType || "desktop";
    deviceMap.set(device, (deviceMap.get(device) || 0) + 1);
    const browser = s.browser || "Unknown";
    browserMap.set(browser, (browserMap.get(browser) || 0) + 1);
    const os = s.os || "Unknown";
    osMap.set(os, (osMap.get(os) || 0) + 1);
    const country = s.country || "Unknown";
    countryMap.set(country, (countryMap.get(country) || 0) + 1);
  }

  const daily = Array.from(dailyMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const avgDaily = daily.length > 0 ? Math.round((totalScans / daily.length) * 10) / 10 : 0;
  const peakDay = daily.reduce((max, d) => (d.count > (max?.count || 0) ? d : max), daily[0]);

  return {
    totalScans,
    uniqueVisitors,
    avgDailyScans: avgDaily,
    peakDay: peakDay ? peakDay.date : null,
    daily,
    deviceBreakdown: toSortedArray(deviceMap),
    browserBreakdown: toSortedArray(browserMap),
    osBreakdown: toSortedArray(osMap),
    countryBreakdown: toSortedArray(countryMap),
  };
}

function toSortedArray(map: Map<string, number>) {
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}
