import { NextRequest, NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth/context";
import { ProfileUpdateSchema, deriveUserInitials } from "@/lib/auth/security";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireWorkspaceContext();
    if (auth.errorResponse) return auth.errorResponse;
    const { supabase, ctx } = auth;

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsed = ProfileUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid profile update.",
        },
        { status: 400 }
      );
    }

    const { fullName, roleTitle, workspaceName } = parsed.data;
    const profilePatch: Record<string, string> = {
      updated_at: new Date().toISOString(),
    };
    if (fullName) {
      profilePatch.full_name = fullName;
      profilePatch.avatar_initials = deriveUserInitials(fullName);
    }
    if (roleTitle) {
      profilePatch.role_title = roleTitle;
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update(profilePatch)
      .eq("id", ctx.user.id);

    if (profileError) {
      console.error("[Profile PATCH] Update error:", profileError.message);
      return NextResponse.json(
        { success: false, error: "Failed to save profile." },
        { status: 500 }
      );
    }

    if (workspaceName && ctx.role === "owner") {
      const { error: wsError } = await supabase
        .from("workspaces")
        .update({
          name: workspaceName,
          updated_at: new Date().toISOString(),
        })
        .eq("id", ctx.workspace.id);

      if (wsError) {
        console.error("[Profile PATCH] Workspace rename error:", wsError.message);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Profile PATCH] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
