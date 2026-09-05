import { prisma } from "../config/prisma";
import { AppError } from "../utils/AppError";
import { encodeQrContent } from "./qrContentEncoder";
import { checkReadability, generateQrSvg, QrStyleConfig } from "./qrRenderService";
import { env } from "../config/env";

function parseJson<T>(str: string | null | undefined, fallback: T): T {
  if (!str) return fallback;
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

function serializeQr(qr: any) {
  return {
    ...qr,
    content: parseJson(qr.content, {}),
    style: parseJson(qr.style, {}),
  };
}

export const qrService = {
  /** Builds the raw payload that gets encoded into the QR image right now. */
  resolvePayload(qrType: string, mode: string, content: Record<string, any>, id?: string) {
    if (mode === "DYNAMIC" && id) {
      // Dynamic QR codes always encode a stable redirect URL — the actual
      // destination can change later without regenerating the QR image.
      return `${env.API_PUBLIC_URL}/q/${id}`;
    }
    return encodeQrContent(qrType, content);
  },

  async create(userId: string, input: any) {
    const qr = await prisma.qrCode.create({
      data: {
        name: input.name,
        type: input.type,
        mode: input.mode,
        status: "ACTIVE",
        content: JSON.stringify(input.content || {}),
        style: JSON.stringify(input.style || {}),
        userId,
        folderId: input.folderId || null,
        campaignId: input.campaignId || null,
      },
    });

    if (input.mode === "DYNAMIC") {
      const destUrl = encodeQrContent(input.type, input.content);
      await prisma.qrDestination.create({ data: { qrCodeId: qr.id, url: destUrl || "https://example.com" } });
      await prisma.qrVersion.create({ data: { qrCodeId: qr.id, versionNo: 1, url: destUrl || "https://example.com", note: "Initial destination" } });
    }

    await prisma.qrHistoryEvent.create({ data: { qrCodeId: qr.id, action: "CREATED" } });

    return this.getById(userId, qr.id);
  },

  async getById(userId: string, id: string) {
    const qr = await prisma.qrCode.findFirst({ where: { id, userId } });
    if (!qr) throw AppError.notFound("QR code not found.");
    return serializeQr(qr);
  },

  async list(
    userId: string,
    opts: {
      search?: string;
      type?: string;
      mode?: string;
      status?: string;
      folderId?: string;
      campaignId?: string;
      sort?: string;
      page?: number;
      pageSize?: number;
    }
  ) {
    const where: any = { userId };
    if (opts.search) where.name = { contains: opts.search };
    if (opts.type) where.type = opts.type;
    if (opts.mode) where.mode = opts.mode;
    if (opts.status) where.status = opts.status;
    if (opts.folderId) where.folderId = opts.folderId;
    if (opts.campaignId) where.campaignId = opts.campaignId;

    let orderBy: any = { createdAt: "desc" };
    if (opts.sort === "oldest") orderBy = { createdAt: "asc" };
    if (opts.sort === "name") orderBy = { name: "asc" };

    const page = opts.page || 1;
    const pageSize = opts.pageSize || 20;

    const [items, total] = await Promise.all([
      prisma.qrCode.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { _count: { select: { scans: true } } },
      }),
      prisma.qrCode.count({ where }),
    ]);

    let serialized = items.map((i: any) => ({ ...serializeQr(i), scanCount: i._count.scans }));

    if (opts.sort === "most_scans") {
      serialized = serialized.sort((a, b) => b.scanCount - a.scanCount);
    }

    return { items: serialized, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  },

  async update(userId: string, id: string, input: any) {
    const existing = await prisma.qrCode.findFirst({ where: { id, userId } });
    if (!existing) throw AppError.notFound("QR code not found.");

    const data: any = {};
    if (input.name) data.name = input.name;
    if (input.content) data.content = JSON.stringify(input.content);
    if (input.style) data.style = JSON.stringify({ ...parseJson(existing.style, {}), ...input.style });
    if (input.folderId !== undefined) data.folderId = input.folderId;
    if (input.campaignId !== undefined) data.campaignId = input.campaignId;
    if (input.status) data.status = input.status;

    await prisma.qrCode.update({ where: { id }, data });

    if (input.status && input.status !== existing.status) {
      await prisma.qrHistoryEvent.create({
        data: { qrCodeId: id, action: input.status === "PAUSED" ? "PAUSED" : "ACTIVATED" },
      });
    } else {
      await prisma.qrHistoryEvent.create({ data: { qrCodeId: id, action: "EDITED" } });
    }

    return this.getById(userId, id);
  },

  async delete(userId: string, id: string) {
    const existing = await prisma.qrCode.findFirst({ where: { id, userId } });
    if (!existing) throw AppError.notFound("QR code not found.");
    await prisma.qrCode.delete({ where: { id } });
    return { success: true };
  },

  async duplicate(userId: string, id: string) {
    const existing = await prisma.qrCode.findFirst({ where: { id, userId } });
    if (!existing) throw AppError.notFound("QR code not found.");

    const copy = await prisma.qrCode.create({
      data: {
        name: `${existing.name} (copy)`,
        type: existing.type,
        mode: existing.mode,
        status: "ACTIVE",
        content: existing.content,
        style: existing.style,
        userId,
        folderId: existing.folderId,
        campaignId: existing.campaignId,
      },
    });

    if (existing.mode === "DYNAMIC") {
      const dest = await prisma.qrDestination.findFirst({ where: { qrCodeId: existing.id }, orderBy: { createdAt: "desc" } });
      const url = dest?.url || "https://example.com";
      await prisma.qrDestination.create({ data: { qrCodeId: copy.id, url } });
      await prisma.qrVersion.create({ data: { qrCodeId: copy.id, versionNo: 1, url, note: "Duplicated destination" } });
    }

    await prisma.qrHistoryEvent.create({ data: { qrCodeId: copy.id, action: "CREATED", detail: `Duplicated from ${existing.id}` } });
    return this.getById(userId, copy.id);
  },

  /** Renders the current SVG for a QR code (used for preview + export). */
  async renderSvg(userId: string, id: string) {
    const qr = await this.getById(userId, id);
    const payload = this.resolvePayload(qr.type, qr.mode, qr.content, qr.id);
    const svg = generateQrSvg(payload, qr.style as QrStyleConfig);
    const readability = checkReadability(qr.style as QrStyleConfig);
    return { svg, readability, payload };
  },

  async getActiveDestination(qrCodeId: string) {
    return prisma.qrDestination.findFirst({ where: { qrCodeId, isActive: true }, orderBy: { createdAt: "desc" } });
  },

  async updateDestination(userId: string, id: string, url: string, note?: string) {
    const qr = await prisma.qrCode.findFirst({ where: { id, userId } });
    if (!qr) throw AppError.notFound("QR code not found.");
    if (qr.mode !== "DYNAMIC") throw AppError.badRequest("Only dynamic QR codes support destination updates.");

    await prisma.qrDestination.updateMany({ where: { qrCodeId: id }, data: { isActive: false } });
    await prisma.qrDestination.create({ data: { qrCodeId: id, url, isActive: true } });

    const lastVersion = await prisma.qrVersion.findFirst({ where: { qrCodeId: id }, orderBy: { versionNo: "desc" } });
    const nextVersionNo = (lastVersion?.versionNo || 0) + 1;
    await prisma.qrVersion.create({ data: { qrCodeId: id, versionNo: nextVersionNo, url, note } });

    await prisma.qrHistoryEvent.create({ data: { qrCodeId: id, action: "DESTINATION_CHANGED", detail: url } });

    return this.getById(userId, id);
  },

  async listVersions(userId: string, id: string) {
    await this.getById(userId, id); // ownership check
    return prisma.qrVersion.findMany({ where: { qrCodeId: id }, orderBy: { versionNo: "desc" } });
  },

  async restoreVersion(userId: string, id: string, versionId: string) {
    const qr = await prisma.qrCode.findFirst({ where: { id, userId } });
    if (!qr) throw AppError.notFound("QR code not found.");
    const version = await prisma.qrVersion.findFirst({ where: { id: versionId, qrCodeId: id } });
    if (!version) throw AppError.notFound("Version not found.");
    return this.updateDestination(userId, id, version.url, `Restored from version ${version.versionNo}`);
  },

  async history(userId: string, id: string) {
    await this.getById(userId, id);
    return prisma.qrHistoryEvent.findMany({ where: { qrCodeId: id }, orderBy: { createdAt: "desc" } });
  },

  async logDownload(id: string) {
    await prisma.qrHistoryEvent.create({ data: { qrCodeId: id, action: "DOWNLOADED" } });
  },

  async logShare(id: string) {
    await prisma.qrHistoryEvent.create({ data: { qrCodeId: id, action: "SHARED" } });
  },
};
