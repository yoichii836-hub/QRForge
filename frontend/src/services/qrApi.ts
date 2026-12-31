import { api, API_BASE } from "@/lib/apiClient";
import { QrCode, QrStyleConfig, ReadabilityReport } from "@/types";

export interface QrListParams {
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

function buildQuery(params: Record<string, any>) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const qrApi = {
  list: (params: QrListParams = {}) =>
    api.get<{ items: QrCode[]; total: number; page: number; pageSize: number; totalPages: number }>(
      `/qr${buildQuery(params)}`
    ),

  get: (id: string) => api.get<{ qr: QrCode }>(`/qr/${id}`),

  create: (input: { name: string; type: string; mode: string; content: any; style: QrStyleConfig; folderId?: string | null; campaignId?: string | null }) =>
    api.post<{ qr: QrCode }>("/qr", input),

  update: (id: string, input: Partial<{ name: string; content: any; style: QrStyleConfig; folderId: string | null; campaignId: string | null; status: string }>) =>
    api.put<{ qr: QrCode }>(`/qr/${id}`, input),

  remove: (id: string) => api.delete(`/qr/${id}`),

  duplicate: (id: string) => api.post<{ qr: QrCode }>(`/qr/${id}/duplicate`),

  previewDraft: (type: string, content: any, style: QrStyleConfig) =>
    api.post<{ svg: string; readability: ReadabilityReport; payload: string }>("/qr/preview", { type, content, style }),

  getSvg: (id: string) => api.get<{ svg: string; readability: ReadabilityReport }>(`/qr/${id}/svg`),

  exportUrl: (id: string, format: string, size = 1024) =>
    `${API_BASE}/qr/${id}/export/${format}?size=${size}`,

  updateDestination: (id: string, url: string, note?: string) =>
    api.post<{ qr: QrCode }>(`/qr/${id}/destination`, { url, note }),

  listVersions: (id: string) => api.get<{ versions: any[] }>(`/qr/${id}/versions`),

  restoreVersion: (id: string, versionId: string) => api.post<{ qr: QrCode }>(`/qr/${id}/versions/${versionId}/restore`),

  history: (id: string) => api.get<{ events: any[] }>(`/qr/${id}/history`),

  analytics: (id: string, range = 30) => api.get(`/qr/${id}/analytics?range=${range}`),

  share: (id: string) => api.post(`/qr/${id}/share`),

  uploadLogo: (file: File) => {
    const form = new FormData();
    form.append("logo", file);
    return api.post<{ filename: string; url: string; dataUrl: string }>("/qr/upload-logo", form);
  },
};
