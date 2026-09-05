export type QrType =
  | "URL"
  | "TEXT"
  | "EMAIL"
  | "PHONE"
  | "SMS"
  | "WIFI"
  | "VCARD"
  | "MECARD"
  | "EVENT"
  | "SOCIAL"
  | "MAPS"
  | "PAYMENT"
  | "MENU"
  | "PDF"
  | "IMAGE"
  | "VIDEO"
  | "LANDING"
  | "PRODUCT"
  | "BUSINESS";

export type QrMode = "STATIC" | "DYNAMIC";
export type QrStatus = "ACTIVE" | "PAUSED";
export type DotStyle = "square" | "rounded" | "dots" | "classy" | "classy-rounded" | "extra-rounded";
export type EyeStyle = "square" | "rounded" | "circle";
export type FrameStyle = "none" | "simple" | "rounded" | "label-bottom" | "label-top";
export type ErrorCorrection = "L" | "M" | "Q" | "H";

export interface QrStyleConfig {
  size?: number;
  fgColor?: string;
  bgColor?: string;
  useGradient?: boolean;
  gradientTo?: string;
  dotStyle?: DotStyle;
  cornerStyle?: string;
  eyeStyle?: EyeStyle;
  errorCorrection?: ErrorCorrection;
  margin?: number;
  logoDataUrl?: string | null;
  logoSizePct?: number;
  frame?: FrameStyle;
  label?: string;
  labelColor?: string;
  frameColor?: string;
}

export interface QrCode {
  id: string;
  name: string;
  type: QrType;
  mode: QrMode;
  status: QrStatus;
  content: Record<string, any>;
  style: QrStyleConfig;
  userId: string;
  folderId?: string | null;
  campaignId?: string | null;
  createdAt: string;
  updatedAt: string;
  scanCount?: number;
}

export interface ReadabilityReport {
  score: "Excellent" | "Good" | "Needs Attention";
  issues: string[];
  contrastRatio: number;
  recommendedErrorCorrection: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  website?: string | null;
  industry?: string | null;
  userType?: string | null;
  logoUrl?: string | null;
  onboardingComplete: boolean;
  createdAt: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId?: string | null;
  qrCount: number;
}

export interface Campaign {
  id: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  targetAudience?: string | null;
  qrCount: number;
  totalScans: number;
  createdAt: string;
}

export interface Template {
  id: string;
  name: string;
  category: string;
  qrType: string;
  config: Record<string, any>;
  createdAt: string;
}

export interface BrandKit {
  id: string;
  name: string;
  logoUrl?: string | null;
  primaryColor: string;
  secondaryColor: string;
  defaultStyle?: QrStyleConfig | null;
  defaultCta?: string | null;
  defaultFrame?: string | null;
  isDefault: boolean;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: "FREE" | "PRO" | "BUSINESS";
  role: "OWNER" | "ADMIN" | "EDITOR" | "VIEWER";
  memberCount: number;
  qrCount: number;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AnalyticsData {
  totalScans: number;
  uniqueVisitors: number;
  avgDailyScans: number;
  peakDay: string | null;
  daily: { date: string; count: number }[];
  deviceBreakdown: { label: string; count: number }[];
  browserBreakdown: { label: string; count: number }[];
  osBreakdown: { label: string; count: number }[];
  countryBreakdown: { label: string; count: number }[];
}

export interface DashboardStats {
  totalQrCodes: number;
  activeQrCodes: number;
  totalScans: number;
  uniqueScans: number;
  activeCampaigns: number;
}

export interface BulkJob {
  id: string;
  totalCount: number;
  processedCount: number;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  resultZipPath?: string | null;
  errorLog?: string | null;
}
