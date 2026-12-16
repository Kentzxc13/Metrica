export type WorkspaceRole = "owner" | "editor" | "viewer";

export interface WorkspaceAccessCheck {
  ok: boolean;
  status?: 401 | 403;
  error?: string;
}

export function evaluateWorkspaceAccess(
  user: { id: string } | null,
  membership: { workspaceId: string; role: WorkspaceRole } | null,
  requireWrite = false
): WorkspaceAccessCheck {
  if (!user) {
    return { ok: false, status: 401, error: "Authentication required" };
  }
  if (!membership || !membership.workspaceId) {
    return { ok: false, status: 403, error: "Workspace access required" };
  }
  if (requireWrite && membership.role === "viewer") {
    return {
      ok: false,
      status: 403,
      error: "Insufficient workspace permissions",
    };
  }
  return { ok: true };
}

export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/comparison",
  "/ai-screening",
  "/ledger",
  "/transactions",
  "/captable",
  "/governance",
  "/integrations",
  "/settings",
  "/help",
  "/onboarding",
] as const;

export const AUTH_ROUTE_PATHS = ["/login", "/signup"] as const;

export type RouteAccessDecision =
  | { action: "allow" }
  | { action: "redirect-login" }
  | { action: "redirect-dashboard" };

export function classifyRouteAccess(
  pathname: string,
  isAuthenticated: boolean
): RouteAccessDecision {
  const isProtected = PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isProtected && !isAuthenticated) {
    return { action: "redirect-login" };
  }

  const isAuthPage = AUTH_ROUTE_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  if (isAuthPage && isAuthenticated) {
    return { action: "redirect-dashboard" };
  }

  return { action: "allow" };
}
