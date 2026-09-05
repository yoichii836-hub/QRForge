import { prisma } from "../config/prisma";

export const auditService = {
  async log(userId: string, action: string, detail?: string, workspaceId?: string) {
    return prisma.auditLog.create({
      data: { userId, action, detail, workspaceId },
    });
  },

  async list(userId: string, workspaceId?: string) {
    return prisma.auditLog.findMany({
      where: workspaceId ? { workspaceId } : { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  },
};
