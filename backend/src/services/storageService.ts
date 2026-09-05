import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";
import { env } from "../config/env";

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

if (!fs.existsSync(env.UPLOAD_DIR)) {
  fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
}

/**
 * Clean storage abstraction: local disk today, swappable for an object-store
 * (e.g. Supabase Storage / S3) later by reimplementing this module's two
 * functions with the same signatures.
 */
export const storageService = {
  isAllowedMime(mime: string) {
    return ALLOWED_MIME.includes(mime);
  },

  async saveLogo(buffer: Buffer, mime: string): Promise<{ filename: string; url: string; dataUrl: string }> {
    const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : mime === "image/svg+xml" ? "svg" : "jpg";
    const filename = `logo_${uuidv4()}.${ext}`;
    const filepath = path.join(env.UPLOAD_DIR, filename);

    let outBuffer = buffer;
    if (mime !== "image/svg+xml") {
      // Normalize to a reasonable max size for logo overlays.
      outBuffer = await sharp(buffer).resize(512, 512, { fit: "inside" }).toBuffer();
    }

    fs.writeFileSync(filepath, outBuffer);
    const base64 = outBuffer.toString("base64");
    return {
      filename,
      url: `/uploads/${filename}`,
      dataUrl: `data:${mime};base64,${base64}`,
    };
  },

  deleteFile(filename: string) {
    const filepath = path.join(env.UPLOAD_DIR, filename);
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  },
};
