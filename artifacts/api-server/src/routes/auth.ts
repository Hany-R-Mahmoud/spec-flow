import type { AuthSession } from "../lib/google-auth.js";
import type { Request, Response } from "express";
import { sendError } from "./error-response.js";

export type WorkspaceType = "personal" | "organization";

export type WorkspaceAuthContext = {
  actorUserId: string;
  workspaceId: string;
  workspaceType: WorkspaceType;
  orgId: string | null;
  orgRole: string | null;
  canManageWorkspace: boolean;
};

export function getWorkspaceAuthContext(
  req: Request,
): WorkspaceAuthContext | null {
  const session = req.res?.locals.authSession as AuthSession | null | undefined;
  if (!session) return null;

  return {
    actorUserId: session.userId,
    workspaceId: `personal:${session.userId}`,
    workspaceType: "personal",
    orgId: null,
    orgRole: null,
    canManageWorkspace: true,
  };
}

export function requireAuthContext(
  req: Request,
  res: Response,
): WorkspaceAuthContext | null {
  const context = getWorkspaceAuthContext(req);

  if (!context) {
    sendError(res, 401, "Authentication required.");
    return null;
  }

  return context;
}

export function requireMutableWorkspaceContext(
  req: Request,
  res: Response,
): WorkspaceAuthContext | null {
  const context = requireAuthContext(req, res);
  if (!context) {
    return null;
  }

  if (!context.canManageWorkspace) {
    sendError(res, 403, "Forbidden.");
    return null;
  }

  return context;
}
