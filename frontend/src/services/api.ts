import { api, API_BASE } from "@/lib/apiClient";
import { BrandKit, BulkJob, Campaign, Folder, Notification, Template, Workspace } from "@/types";

export const folderApi = {
  list: () => api.get<{ folders: Folder[] }>("/folders"),
  create: (name: string, parentId?: string | null) => api.post<{ folder: Folder }>("/folders", { name, parentId }),
  rename: (id: string, name: string) => api.put<{ folder: Folder }>(`/folders/${id}`, { name }),
  remove: (id: string) => api.delete(`/folders/${id}`),
  bulkMove: (qrIds: string[], folderId: string | null) => api.post("/folders/bulk-move", { qrIds, folderId }),
};

export const campaignApi = {
  list: () => api.get<{ campaigns: Campaign[] }>("/campaigns"),
  get: (id: string) => api.get<{ campaign: Campaign & { qrCodes: any[] } }>(`/campaigns/${id}`),
  create: (input: Partial<Campaign>) => api.post<{ campaign: Campaign }>("/campaigns", input),
  update: (id: string, input: Partial<Campaign>) => api.put<{ campaign: Campaign }>(`/campaigns/${id}`, input),
  remove: (id: string) => api.delete(`/campaigns/${id}`),
};

export const templateApi = {
  list: () => api.get<{ templates: Template[] }>("/templates"),
  create: (input: { name: string; category: string; qrType: string; config: any }) =>
    api.post<{ template: Template }>("/templates", input),
  update: (id: string, input: Partial<{ name: string; category: string; qrType: string; config: any }>) =>
    api.put<{ template: Template }>(`/templates/${id}`, input),
  remove: (id: string) => api.delete(`/templates/${id}`),
  duplicate: (id: string) => api.post<{ template: Template }>(`/templates/${id}/duplicate`),
};

export const brandKitApi = {
  list: () => api.get<{ brandKits: BrandKit[] }>("/brand-kits"),
  create: (input: Partial<BrandKit>) => api.post<{ brandKit: BrandKit }>("/brand-kits", input),
  update: (id: string, input: Partial<BrandKit>) => api.put<{ brandKit: BrandKit }>(`/brand-kits/${id}`, input),
  remove: (id: string) => api.delete(`/brand-kits/${id}`),
};

export const notificationApi = {
  list: () => api.get<{ notifications: Notification[]; unreadCount: number }>("/notifications"),
  markRead: (id: string) => api.post(`/notifications/${id}/read`),
  markAllRead: () => api.post("/notifications/read-all"),
};

export const bulkApi = {
  parseCsv: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<{ rows: { name: string; url: string }[]; count: number }>("/bulk/parse-csv", form);
  },
  generate: (rows: { name: string; url: string }[], style: any, folderId?: string | null) =>
    api.post<{ job: BulkJob }>("/bulk/generate", { rows, style, folderId }),
  getJob: (id: string) => api.get<{ job: BulkJob }>(`/bulk/${id}`),
  downloadUrl: (id: string) => `${API_BASE}/bulk/${id}/download`,
};

export const exportApi = {
  exportSelectedUrl: () => `${API_BASE}/export/selected`,
};

export const workspaceApi = {
  list: () => api.get<{ workspaces: Workspace[] }>("/workspaces"),
  create: (name: string) => api.post<{ workspace: Workspace }>("/workspaces", { name }),
  members: (workspaceId: string) => api.get<{ members: any[] }>(`/workspaces/${workspaceId}/members`),
  invite: (workspaceId: string, email: string, role: string) =>
    api.post(`/workspaces/${workspaceId}/invite`, { email, role, workspaceId }),
  updateRole: (workspaceId: string, memberId: string, role: string) =>
    api.put(`/workspaces/${workspaceId}/members/${memberId}`, { role, workspaceId }),
  removeMember: (workspaceId: string, memberId: string) =>
    api.delete(`/workspaces/${workspaceId}/members/${memberId}?workspaceId=${workspaceId}`),
  auditLog: (workspaceId: string) => api.get(`/workspaces/${workspaceId}/audit-log?workspaceId=${workspaceId}`),
};

export const aiApi = {
  chat: (messages: { role: "user" | "assistant"; content: string }[]) =>
    api.post<{ reply: string; live: boolean }>("/ai/chat", { messages }),
  status: () => api.get<{ live: boolean }>("/ai/status"),
};

export const billingApi = {
  plans: () => api.get("/billing/plans"),
  subscription: (workspaceId: string) => api.get(`/billing/${workspaceId}/subscription?workspaceId=${workspaceId}`),
  changePlan: (workspaceId: string, plan: string) =>
    api.post(`/billing/${workspaceId}/change-plan`, { plan, workspaceId }),
};

export const dashboardApi = {
  summary: () => api.get("/dashboard/summary"),
};
