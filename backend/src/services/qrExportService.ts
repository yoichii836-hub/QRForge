import sharp from "sharp";
import PDFDocument from "pdfkit";

export type ExportFormat = "png" | "jpg" | "webp" | "svg" | "pdf";

/**
 * Rasterizes the generated SVG into the requested real, downloadable file
 * format. PNG/JPG/WebP go through sharp (true raster conversion, not a
 * screenshot placeholder). PDF embeds the rasterized PNG into a real PDF
 * document via pdfkit so it opens correctly in any PDF viewer.
 */
export async function exportQr(svg: string, format: ExportFormat, sizePx = 1024): Promise<Buffer> {
  const svgBuffer = Buffer.from(svg);

  switch (format) {
    case "svg":
      return svgBuffer;

    case "png":
      return sharp(svgBuffer).resize(sizePx, sizePx, { fit: "contain" }).png().toBuffer();

    case "jpg":
      return sharp(svgBuffer)
        .resize(sizePx, sizePx, { fit: "contain", background: "#ffffff" })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 92 })
        .toBuffer();

    case "webp":
      return sharp(svgBuffer).resize(sizePx, sizePx, { fit: "contain" }).webp({ quality: 92 }).toBuffer();

    case "pdf": {
      const pngBuffer = await sharp(svgBuffer)
        .resize(sizePx, sizePx, { fit: "contain", background: "#ffffff" })
        .flatten({ background: "#ffffff" })
        .png()
        .toBuffer();

      return new Promise<Buffer>((resolve, reject) => {
        const doc = new PDFDocument({ size: "A4", margin: 50 });
        const chunks: Buffer[] = [];
        doc.on("data", (chunk) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);

        const pageWidth = doc.page.width - 100;
        doc.fontSize(18).fillColor("#111827").text("QRForge — QR Code Export", { align: "center" });
        doc.moveDown(1.5);
        const imgSize = Math.min(pageWidth, 380);
        const x = (doc.page.width - imgSize) / 2;
        doc.image(pngBuffer, x, doc.y, { width: imgSize, height: imgSize });
        doc.moveDown(imgSize / 14);
        doc
          .fontSize(10)
          .fillColor("#6B7280")
          .text(`Generated ${new Date().toLocaleString()}`, { align: "center" });
        doc.end();
      });
    }

    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
}

export function mimeTypeFor(format: ExportFormat): string {
  switch (format) {
    case "png": return "image/png";
    case "jpg": return "image/jpeg";
    case "webp": return "image/webp";
    case "svg": return "image/svg+xml";
    case "pdf": return "application/pdf";
  }
}
