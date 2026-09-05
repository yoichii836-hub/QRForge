import { Response } from "express";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { storageService } from "../services/storageService";

export const uploadController = {
  uploadLogo: asyncHandler(async (req: AuthedRequest & { file?: Express.Multer.File }, res: Response) => {
    if (!req.file) throw AppError.badRequest("No file uploaded.");
    if (!storageService.isAllowedMime(req.file.mimetype)) {
      throw AppError.badRequest("Unsupported file type. Use PNG, JPG, WebP, or SVG.");
    }
    const result = await storageService.saveLogo(req.file.buffer, req.file.mimetype);
    res.status(201).json(result);
  }),
};
