import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

import authRoutes from "./routes/authRoutes";
import qrRoutes from "./routes/qrRoutes";
import folderRoutes from "./routes/folderRoutes";
import campaignRoutes from "./routes/campaignRoutes";
import templateRoutes from "./routes/templateRoutes";
import brandKitRoutes from "./routes/brandKitRoutes";
import notificationRoutes from "./routes/notificationRoutes";
import bulkRoutes from "./routes/bulkRoutes";
import exportRoutes from "./routes/exportRoutes";
import workspaceRoutes from "./routes/workspaceRoutes";
import aiRoutes from "./routes/aiRoutes";
import billingRoutes from "./routes/billingRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import redirectRoutes from "./routes/redirectRoutes";

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false, // relaxed for local dev; configure per-deployment in production
  })
);
app.use(
  cors({
    origin: env.APP_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(morgan(env.isProd ? "combined" : "dev"));

// General API rate limit (auth routes have their own stricter limit).
app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Static file serving for uploaded logos.
app.use("/uploads", express.static(env.UPLOAD_DIR));

app.get("/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

// Public dynamic-QR redirect endpoint — intentionally outside /api and
// outside auth middleware since QR scans come from anonymous phone cameras.
app.use("/q", redirectRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/qr", qrRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/brand-kits", brandKitRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/bulk", bulkRoutes);
app.use("/api/export", exportRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
