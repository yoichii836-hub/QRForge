import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { requireWorkspaceRole, WorkspaceRequest } from "../middleware/workspaceAuth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { auditService } from "../services/auditService";
import { notificationService } from "../services/notificationService";

const router = Router();
router.use(requireAuth);

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Math.random().toString(36).slice(2, 7)
  );
}

router.get(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: req.user!.userId },
      include: { workspace: { include: { _count: { select: { members: true, qrCodes: true } } } } },
    });
    res.json({
      workspaces: memberships.map((m: any) => ({
        ...m.workspace,
        role: m.role,
        memberCount: m.workspace._count.members,
        qrCount: m.workspace._count.qrCodes,
      })),
    });
  })
);

router.post(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const { name } = z.object({ name: z.string().min(2).max(100) }).parse(req.body);
    const workspace = await prisma.workspace.create({
      data: {
        name,
        slug: slugify(name),
        members: { create: { userId: req.user!.userId, role: "OWNER", joinedAt: new Date() } },
        subscription: { create: { plan: "FREE", status: "ACTIVE" } },
      },
    });
    await auditService.log(req.user!.userId, "WORKSPACE_CREATED", name, workspace.id);
    res.status(201).json({ workspace: { ...workspace, role: "OWNER" } });
  })
);

router.get(
  "/:workspaceId/members",
  requireWorkspaceRole("VIEWER"),
  asyncHandler(async (req: WorkspaceRequest, res) => {
    const members = await prisma.workspaceMember.findMany({
      where: { workspaceId: req.params.workspaceId },
      include: { user: { select: { id: true, name: true, email: true, logoUrl: true } } },
      orderBy: { invitedAt: "asc" },
    });
    res.json({ members });
  })
);

router.post(
  "/:workspaceId/invite",
  requireWorkspaceRole("ADMIN"),
  asyncHandler(async (req: WorkspaceRequest, res) => {
    const { email, role } = z
      .object({ email: z.string().email(), role: z.enum(["ADMIN", "EDITOR", "VIEWER"]) })
      .parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      throw AppError.notFound("No QRForge account found with that email. Ask them to sign up first.");
    }

    const existing = await prisma.workspaceMember.findFirst({
      where: { workspaceId: req.params.workspaceId, userId: user.id },
    });
    if (existing) throw AppError.conflict("This user is already a member of the workspace.");

    const member = await prisma.workspaceMember.create({
      data: { workspaceId: req.params.workspaceId, userId: user.id, role, joinedAt: new Date() },
    });

    await notificationService.create(user.id, {
      type: "TEAM_INVITE",
      title: "Added to a workspace",
      message: `You've been added as ${role.toLowerCase()} to a QRForge workspace.`,
    });
    await auditService.log(req.user!.userId, "MEMBER_INVITED", `${email} as ${role}`, req.params.workspaceId);

    res.status(201).json({ member });
  })
);

router.put(
  "/:workspaceId/members/:memberId",
  requireWorkspaceRole("ADMIN"),
  asyncHandler(async (req: WorkspaceRequest, res) => {
    const { role } = z.object({ role: z.enum(["ADMIN", "EDITOR", "VIEWER"]) }).parse(req.body);
    const member = await prisma.workspaceMember.findFirst({
      where: { id: req.params.memberId, workspaceId: req.params.workspaceId },
    });
    if (!member) throw AppError.notFound("Member not found.");
    if (member.role === "OWNER") throw AppError.forbidden("Cannot change the owner's role.");

    const updated = await prisma.workspaceMember.update({ where: { id: member.id }, data: { role } });
    await auditService.log(req.user!.userId, "ROLE_CHANGED", `${member.userId} -> ${role}`, req.params.workspaceId);
    res.json({ member: updated });
  })
);

router.delete(
  "/:workspaceId/members/:memberId",
  requireWorkspaceRole("ADMIN"),
  asyncHandler(async (req: WorkspaceRequest, res) => {
    const member = await prisma.workspaceMember.findFirst({
      where: { id: req.params.memberId, workspaceId: req.params.workspaceId },
    });
    if (!member) throw AppError.notFound("Member not found.");
    if (member.role === "OWNER") throw AppError.forbidden("Cannot remove the workspace owner.");

    await prisma.workspaceMember.delete({ where: { id: member.id } });
    await auditService.log(req.user!.userId, "MEMBER_REMOVED", member.userId, req.params.workspaceId);
    res.json({ success: true });
  })
);

router.get(
  "/:workspaceId/audit-log",
  requireWorkspaceRole("ADMIN"),
  asyncHandler(async (req: WorkspaceRequest, res) => {
    const logs = await auditService.list(req.user!.userId, req.params.workspaceId);
    res.json({ logs });
  })
);

export default router;
