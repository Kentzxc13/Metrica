import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { evaluateWorkspaceAccess, type WorkspaceRole } from "@/lib/auth/policy";
import { deriveUserInitials, sanitizeGoogleAvatarUrl } from "@/lib/auth/security";

export interface AuthUserContext {
  user: {
    id: string;
    email: string;
  };
  profile: {
    fullName: string;
    roleTitle: string;
    avatarUrl: string | null;
    avatarSeed: string;
    avatarInitials: string;
    onboardingCompleted: boolean;
  };
  workspace: {
    id: string;
    name: string;
    slug: string;
  };
  role: WorkspaceRole;
}

export async function getAuthContext(): Promise<AuthUserContext | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const [{ data: profileRow }, { data: memberRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "full_name, role_title, email, avatar_url, avatar_seed, avatar_initials, onboarding_completed"
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("workspace_members")
      .select("workspace_id, role, workspaces ( id, name, slug )")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1),
  ]);

  const membership = memberRows?.[0] as
    | {
        workspace_id: string;
        role: WorkspaceRole;
        workspaces:
          | { id: string; name: string; slug: string }
          | { id: string; name: string; slug: string }[]
          | null;
      }
    | undefined;

  const wsObj = Array.isArray(membership?.workspaces)
    ? membership?.workspaces[0]
    : membership?.workspaces;

  if (!membership || !wsObj) {
    return null;
  }

  const fallbackName =
    (typeof user.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name.trim()) ||
    (typeof user.user_metadata?.name === "string" &&
      user.user_metadata.name.trim()) ||
    (user.email ? user.email.split("@")[0] : "Partner");

  const fullName = profileRow?.full_name?.trim() || fallbackName;
  const avatarUrl = sanitizeGoogleAvatarUrl(
    profileRow?.avatar_url ??
      (typeof user.user_metadata?.avatar_url === "string"
        ? user.user_metadata.avatar_url
        : null)
  );

  return {
    user: {
      id: user.id,
      email: profileRow?.email || user.email || "",
    },
    profile: {
      fullName,
      roleTitle: profileRow?.role_title?.trim() || "Managing Partner",
      avatarUrl,
      avatarSeed: profileRow?.avatar_seed?.trim() || user.id,
      avatarInitials:
        profileRow?.avatar_initials?.trim() || deriveUserInitials(fullName),
      onboardingCompleted: Boolean(profileRow?.onboarding_completed),
    },
    workspace: {
      id: wsObj.id,
      name: wsObj.name,
      slug: wsObj.slug,
    },
    role: membership.role,
  };
}

export type WorkspaceContextResult =
  | {
      supabase: SupabaseClient;
      ctx: AuthUserContext;
      errorResponse?: undefined;
    }
  | {
      supabase?: undefined;
      ctx?: undefined;
      errorResponse: NextResponse;
    };

export async function requireWorkspaceContext(options?: {
  requireWrite?: boolean;
}): Promise<WorkspaceContextResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  const ctx = await getAuthContext();
  const access = evaluateWorkspaceAccess(
    { id: user.id },
    ctx ? { workspaceId: ctx.workspace.id, role: ctx.role } : null,
    Boolean(options?.requireWrite)
  );

  if (!access.ok || !ctx) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: access.error || "Forbidden" },
        { status: access.status || 403 }
      ),
    };
  }

  return { supabase, ctx };
}
