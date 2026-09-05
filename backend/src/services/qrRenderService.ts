import QRCode from "qrcode";

export interface QrStyleConfig {
  size?: number; // px, default 512
  fgColor?: string;
  bgColor?: string;
  useGradient?: boolean;
  gradientTo?: string;
  dotStyle?: "square" | "rounded" | "dots" | "classy" | "classy-rounded" | "extra-rounded";
  cornerStyle?: "square" | "rounded" | "extra-rounded";
  eyeStyle?: "square" | "rounded" | "circle";
  errorCorrection?: "L" | "M" | "Q" | "H";
  margin?: number; // quiet zone modules
  logoDataUrl?: string; // base64 data URL
  logoSizePct?: number; // percent of QR width, default 20
  frame?: "none" | "simple" | "rounded" | "label-bottom" | "label-top";
  label?: string; // CTA / frame text
  labelColor?: string;
  frameColor?: string;
}

export interface ReadabilityReport {
  score: "Excellent" | "Good" | "Needs Attention";
  issues: string[];
  contrastRatio: number;
  recommendedErrorCorrection: string;
}

const DEFAULTS: Required<
  Pick<QrStyleConfig, "size" | "fgColor" | "bgColor" | "dotStyle" | "cornerStyle" | "eyeStyle" | "errorCorrection" | "margin" | "logoSizePct" | "frame">
> = {
  size: 512,
  fgColor: "#111827",
  bgColor: "#FFFFFF",
  dotStyle: "square",
  cornerStyle: "square",
  eyeStyle: "square",
  errorCorrection: "M",
  margin: 4,
  logoSizePct: 20,
  frame: "none",
};

/** Relative luminance + contrast ratio (WCAG) for readability checks. */
function relativeLuminance(hex: string): number {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;
  const lin = (v: number) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1) + 0.05;
  const l2 = relativeLuminance(hex2) + 0.05;
  return l1 > l2 ? l1 / l2 : l2 / l1;
}

/**
 * Runs readability checks before download: contrast, quiet zone, logo size
 * vs error correction. Never fabricates a scan-success percentage — only
 * reports the structural checks that can actually be verified.
 */
export function checkReadability(style: QrStyleConfig): ReadabilityReport {
  const merged = { ...DEFAULTS, ...style };
  const issues: string[] = [];
  const ratio = contrastRatio(merged.fgColor, merged.bgColor);

  if (ratio < 3) issues.push("Foreground and background colors have very low contrast.");
  else if (ratio < 4.5) issues.push("Contrast is a little low — consider darker foreground or lighter background.");

  if (merged.margin < 2) issues.push("Quiet zone (margin) is too small; some scanners may fail to detect the code.");

  if (style.logoDataUrl) {
    const logoPct = merged.logoSizePct;
    if (logoPct > 30) issues.push("Your logo may reduce QR readability. Consider reducing logo size below 25%.");
    if (merged.errorCorrection !== "H" && merged.errorCorrection !== "Q") {
      issues.push("H provides higher recovery tolerance and is recommended when using a logo.");
    }
  }

  let score: ReadabilityReport["score"] = "Excellent";
  if (issues.length === 1) score = "Good";
  if (issues.length >= 2) score = "Needs Attention";

  return {
    score,
    issues,
    contrastRatio: Math.round(ratio * 100) / 100,
    recommendedErrorCorrection: style.logoDataUrl ? "H" : merged.errorCorrection,
  };
}

/**
 * Generates a fully custom-styled, scannable QR code as an SVG string.
 * Renders directly from the raw QR module matrix (not a canned template) so
 * every style control below actually changes the output pixels.
 */
export function generateQrSvg(data: string, style: QrStyleConfig = {}): string {
  const cfg = { ...DEFAULTS, ...style };
  const qr = QRCode.create(data, { errorCorrectionLevel: cfg.errorCorrection });
  const modules = qr.modules;
  const count = modules.size;
  const quiet = cfg.margin;
  const totalModules = count + quiet * 2;
  const cellSize = cfg.size / totalModules;

  const isDark = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= count || y >= count) return false;
    return !!modules.get(x, y);
  };

  // Detect finder-pattern (eye) regions: three 7x7 blocks in the corners.
  const isEyeRegion = (x: number, y: number): boolean => {
    const inTL = x < 7 && y < 7;
    const inTR = x >= count - 7 && y < 7;
    const inBL = x < 7 && y >= count - 7;
    return inTL || inTR || inBL;
  };

  let dotsSvg = "";

  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (!isDark(x, y) || isEyeRegion(x, y)) continue;
      const px = (x + quiet) * cellSize;
      const py = (y + quiet) * cellSize;
      dotsSvg += renderModule(px, py, cellSize, cfg.dotStyle);
    }
  }

  // Render the 3 finder eyes with their own configurable style.
  const eyePositions: [number, number][] = [
    [0, 0],
    [count - 7, 0],
    [0, count - 7],
  ];
  let eyesSvg = "";
  for (const [ex, ey] of eyePositions) {
    eyesSvg += renderEye((ex + quiet) * cellSize, (ey + quiet) * cellSize, cellSize, cfg.eyeStyle, cfg.bgColor);
  }

  const fillId = "qrforge-fg";
  const fillDef = cfg.useGradient
    ? `<linearGradient id="${fillId}" x1="0%" y1="0%" x2="100%" y2="100%">
         <stop offset="0%" stop-color="${cfg.fgColor}" />
         <stop offset="100%" stop-color="${cfg.gradientTo || cfg.fgColor}" />
       </linearGradient>`
    : "";
  const fill = cfg.useGradient ? `url(#${fillId})` : cfg.fgColor;

  let logoSvg = "";
  if (cfg.logoDataUrl) {
    const logoSize = (cfg.size * cfg.logoSizePct) / 100;
    const logoX = (cfg.size - logoSize) / 2;
    const logoY = (cfg.size - logoSize) / 2;
    const pad = logoSize * 0.12;
    logoSvg = `
      <rect x="${logoX - pad}" y="${logoY - pad}" width="${logoSize + pad * 2}" height="${logoSize + pad * 2}" rx="${logoSize * 0.18}" fill="${cfg.bgColor}" />
      <image href="${cfg.logoDataUrl}" x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid slice" clip-path="inset(0 round ${logoSize * 0.14})" />
    `;
  }

  const hasFrame = cfg.frame !== "none";
  const frameLabelHeight = hasFrame && cfg.label ? cfg.size * 0.16 : 0;
  const framePadding = hasFrame ? cfg.size * 0.06 : 0;
  const outerW = cfg.size + framePadding * 2;
  const outerH = cfg.size + framePadding * 2 + frameLabelHeight;
  const frameRadius = cfg.frame === "rounded" ? outerW * 0.06 : cfg.frame === "simple" ? 4 : outerW * 0.04;

  let frameSvg = "";
  if (hasFrame) {
    frameSvg += `<rect x="0" y="0" width="${outerW}" height="${outerH}" rx="${frameRadius}" fill="${cfg.frameColor || "#111827"}" />`;
    if (cfg.label) {
      const labelY = cfg.frame === "label-top" ? framePadding * 0.9 : outerH - frameLabelHeight / 2 + 6;
      frameSvg += `<text x="${outerW / 2}" y="${labelY}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="${cfg.size * 0.055}" fill="${cfg.labelColor || "#FFFFFF"}">${escapeXml(cfg.label)}</text>`;
    }
  }

  const qrOffsetX = hasFrame ? framePadding : 0;
  const qrOffsetY = hasFrame ? (cfg.frame === "label-top" ? framePadding + frameLabelHeight : framePadding) : 0;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${outerW} ${outerH}" width="${outerW}" height="${outerH}">
    <defs>${fillDef}</defs>
    ${frameSvg}
    <g transform="translate(${qrOffsetX}, ${qrOffsetY})">
      <rect x="0" y="0" width="${cfg.size}" height="${cfg.size}" fill="${cfg.bgColor}" ${hasFrame ? `rx="${frameRadius * 0.6}"` : ""} />
      <g fill="${fill}">${dotsSvg}${eyesSvg}</g>
      ${logoSvg}
    </g>
  </svg>`;
}

function renderModule(px: number, py: number, size: number, style: QrStyleConfig["dotStyle"]): string {
  const r = size / 2;
  switch (style) {
    case "dots":
      return `<circle cx="${px + r}" cy="${py + r}" r="${r * 0.85}" />`;
    case "rounded":
      return `<rect x="${px}" y="${py}" width="${size}" height="${size}" rx="${size * 0.35}" ry="${size * 0.35}" />`;
    case "classy":
      return `<path d="M${px} ${py} h${size} v${size * 0.7} a${size * 0.3} ${size * 0.3} 0 0 1 -${size * 0.3} ${size * 0.3} h-${size * 0.7} z" />`;
    case "classy-rounded":
      return `<rect x="${px}" y="${py}" width="${size}" height="${size}" rx="${size * 0.5}" ry="${size * 0.15}" />`;
    case "extra-rounded":
      return `<rect x="${px}" y="${py}" width="${size}" height="${size}" rx="${size * 0.5}" ry="${size * 0.5}" />`;
    case "square":
    default:
      return `<rect x="${px}" y="${py}" width="${size}" height="${size}" />`;
  }
}

/**
 * Renders one finder-pattern "eye" as a ring (outer frame) + solid inner
 * pupil, matching the standard QR finder pattern (7x7 outer, 3x3 inner,
 * separated by a 1-module light ring) so the code stays scannable. The ring
 * is drawn as an outer shape with a same-shape, slightly-inset "hole" shape
 * of the background color layered on top, avoiding SVG fill-rule tricks.
 */
function renderEye(px: number, py: number, cellSize: number, style: QrStyleConfig["eyeStyle"], bgColor: string): string {
  const outer = cellSize * 7;
  const ringW = cellSize;
  const innerSize = cellSize * 3;
  const innerOffset = cellSize * 2;

  if (style === "circle") {
    const cx = px + outer / 2;
    const cy = py + outer / 2;
    return `
      <circle cx="${cx}" cy="${cy}" r="${outer / 2}" />
      <circle cx="${cx}" cy="${cy}" r="${outer / 2 - ringW}" fill="${bgColor}" />
      <circle cx="${cx}" cy="${cy}" r="${innerSize / 2}" />
    `;
  }

  const rx = style === "rounded" ? outer * 0.28 : 0;
  const innerRx = style === "rounded" ? innerSize * 0.28 : 0;

  return `
    <rect x="${px}" y="${py}" width="${outer}" height="${outer}" rx="${rx}" />
    <rect x="${px + ringW}" y="${py + ringW}" width="${outer - ringW * 2}" height="${outer - ringW * 2}" rx="${rx * 0.6}" fill="${bgColor}" />
    <rect x="${px + innerOffset}" y="${py + innerOffset}" width="${innerSize}" height="${innerSize}" rx="${innerRx}" />
  `;
}

function escapeXml(str: string): string {
  return str.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return c;
    }
  });
}
