import { Response, NextFunction } from "express";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/AppError";
import { AuthedRequest } from "./auth";

const ROLE_RANK: Record<string, number> = { VIEWER: 1, EDITOR: 2, ADMIN: 3, OWNER: 4 };

export interface WorkspaceRequest extends AuthedRequest {
  membership?: { role: string; workspaceId: string };
}

/**
 * Loads the caller's membership for :workspaceId and rejects the request if
 * they are not a member, or if their role is below minRole. This is the
 * real authorization check behind every team-scoped endpoint — role
 * permissions are enforced here, not just described in the UI.
 */
export function requireWorkspaceRole(minRole: keyof typeof ROLE_RANK) {
  return async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const workspaceId = req.params.workspaceId || req.body.workspaceId;
    if (!workspaceId) return next(AppError.badRequest("workspaceId is required."));

    const membership = await prisma.workspaceMember.findFirst({
      where: { workspaceId, userId: req.user!.userId },
    });

    if (!membership) return next(AppError.forbidden("You are not a member of this workspace."));

    if (ROLE_RANK[membership.role] < ROLE_RANK[minRole]) {
      return next(AppError.forbidden(`This action requires ${minRole} permissions or higher.`));
    }

    req.membership = { role: membership.role, workspaceId };
    next();
  };
}
