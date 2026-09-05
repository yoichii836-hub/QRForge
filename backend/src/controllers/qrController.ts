import { Response } from "express";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { qrService } from "../services/qrService";
import { analyticsService } from "../services/analyticsService";
import { exportQr, ExportFormat, mimeTypeFor } from "../services/qrExportService";
import { checkReadability, generateQrSvg } from "../services/qrRenderService";
import { encodeQrContent } from "../services/qrContentEncoder";
import { createQrSchema, updateQrSchema, updateDestinationSchema } from "../validators/qrValidators";
import { AppError } from "../utils/AppError";
import { notificationService } from "../services/notificationService";

export const qrController = {
  create: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const input = createQrSchema.parse(req.body);
    const qr = await qrService.create(req.user!.userId, input);
    await notificationService.create(req.user!.userId, {
      type: "QR_CREATED",
      title: "QR code created",
      message: `"${qr.name}" is ready to use.`,
    });
    res.status(201).json({ qr });
  }),

  list: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { search, type, mode, status, folderId, campaignId, sort, page, pageSize } = req.query;
    const result = await qrService.list(req.user!.userId, {
      search: search as string,
      type: type as string,
      mode: mode as string,
      status: status as string,
      folderId: folderId as string,
      campaignId: campaignId as string,
      sort: sort as string,
      page: page ? parseInt(page as string, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize as string, 10) : undefined,
    });
    res.json(result);
  }),

  getOne: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const qr = await qrService.getById(req.user!.userId, req.params.id);
    res.json({ qr });
  }),

  update: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const input = updateQrSchema.parse(req.body);
    const qr = await qrService.update(req.user!.userId, req.params.id, input);
    res.json({ qr });
  }),

  remove: asyncHandler(async (req: AuthedRequest, res: Response) => {
    await qrService.delete(req.user!.userId, req.params.id);
    res.json({ success: true });
  }),

  duplicate: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const qr = await qrService.duplicate(req.user!.userId, req.params.id);
    res.status(201).json({ qr });
  }),

  preview: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { svg, readability } = await qrService.renderSvg(req.user!.userId, req.params.id);
    res.json({ svg, readability });
  }),

  /** Live preview for the creator screen, before the QR code is saved. */
  previewDraft: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { type, content, style } = req.body;
    if (!type) throw AppError.badRequest("QR type is required.");
    const payload = encodeQrContent(type, content || {});
    const svg = generateQrSvg(payload || "https://example.com", style || {});
    const readability = checkReadability(style || {});
    res.json({ svg, readability, payload });
  }),

  export: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const format = (req.params.format || "png") as ExportFormat;
    const { svg } = await qrService.renderSvg(req.user!.userId, req.params.id);
    const size = req.query.size ? parseInt(req.query.size as string, 10) : 1024;
    const buffer = await exportQr(svg, format, size);
    await qrService.logDownload(req.params.id);
    res.setHeader("Content-Type", mimeTypeFor(format));
    res.setHeader("Content-Disposition", `attachment; filename="qrcode.${format}"`);
    res.send(buffer);
  }),

  share: asyncHandler(async (req: AuthedRequest, res: Response) => {
    await qrService.logShare(req.params.id);
    res.json({ success: true });
  }),

  updateDestination: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { url, note } = updateDestinationSchema.parse(req.body);
    const qr = await qrService.updateDestination(req.user!.userId, req.params.id, url, note);
    res.json({ qr });
  }),

  listVersions: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const versions = await qrService.listVersions(req.user!.userId, req.params.id);
    res.json({ versions });
  }),

  restoreVersion: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const qr = await qrService.restoreVersion(req.user!.userId, req.params.id, req.params.versionId);
    res.json({ qr });
  }),

  history: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const events = await qrService.history(req.user!.userId, req.params.id);
    res.json({ events });
  }),

  analytics: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const range = req.query.range ? parseInt(req.query.range as string, 10) : 30;
    const data = await analyticsService.forQrCode(req.user!.userId, req.params.id, range);
    res.json({ analytics: data });
  }),

  readability: asyncHandler(async (req: AuthedRequest, res: Response) => {
    const report = checkReadability(req.body.style || {});
    res.json({ readability: report });
  }),
};
