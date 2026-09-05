import { prisma } from "../config/prisma";

interface NotificationInput {
  type: string;
  title: string;
  message: string;
}

export const notificationService = {
  async create(userId: string, input: NotificationInput) {
    return prisma.notification.create({
      data: { userId, ...input },
    });
  },

  async list(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  },

  async unreadCount(userId: string) {
    return prisma.notification.count({ where: { userId, read: false } });
  },

  async markRead(userId: string, id: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });
  },

  async markAllRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  },
};
