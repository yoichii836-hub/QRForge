import { z } from "zod";

export const QR_TYPES = [
  "URL",
  "TEXT",
  "EMAIL",
  "PHONE",
  "SMS",
  "WIFI",
  "VCARD",
  "MECARD",
  "EVENT",
  "SOCIAL",
  "MAPS",
  "PAYMENT",
  "MENU",
  "PDF",
  "IMAGE",
  "VIDEO",
  "LANDING",
  "PRODUCT",
  "BUSINESS",
] as const;

const styleSchema = z.object({
  size: z.number().min(128).max(2048).optional(),
  fgColor: z.string().optional(),
  bgColor: z.string().optional(),
  useGradient: z.boolean().optional(),
  gradientTo: z.string().optional(),
  dotStyle: z.enum(["square", "rounded", "dots", "classy", "classy-rounded", "extra-rounded"]).optional(),
  cornerStyle: z.enum(["square", "rounded", "extra-rounded"]).optional(),
  eyeStyle: z.enum(["square", "rounded", "circle"]).optional(),
  errorCorrection: z.enum(["L", "M", "Q", "H"]).optional(),
  margin: z.number().min(0).max(10).optional(),
  logoDataUrl: z.string().optional().nullable(),
  logoSizePct: z.number().min(5).max(35).optional(),
  frame: z.enum(["none", "simple", "rounded", "label-bottom", "label-top"]).optional(),
  label: z.string().max(40).optional(),
  labelColor: z.string().optional(),
  frameColor: z.string().optional(),
});

export const createQrSchema = z.object({
  name: z.string().min(1, "Name is required").max(150),
  type: z.enum(QR_TYPES),
  mode: z.enum(["STATIC", "DYNAMIC"]).default("STATIC"),
  content: z.record(z.any()),
  style: styleSchema.default({}),
  folderId: z.string().optional().nullable(),
  campaignId: z.string().optional().nullable(),
});

export const updateQrSchema = z.object({
  name: z.string().min(1).max(150).optional(),
  content: z.record(z.any()).optional(),
  style: styleSchema.optional(),
  folderId: z.string().optional().nullable(),
  campaignId: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "PAUSED"]).optional(),
});

export const updateDestinationSchema = z.object({
  url: z.string().url("Enter a valid destination URL"),
  note: z.string().max(200).optional(),
});

export const bulkGenerateSchema = z.object({
  rows: z
    .array(
      z.object({
        name: z.string().min(1),
        url: z.string().min(1),
      })
    )
    .min(1)
    .max(2000),
  style: styleSchema.default({}),
});
