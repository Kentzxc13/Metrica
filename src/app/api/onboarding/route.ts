import { NextRequest, NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth/context";
import { OnboardingSchema, deriveUserInitials } from "@/lib/auth/security";
import { parseCreateCompanyInput } from "@/app/api/companies/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireWorkspaceContext({ requireWrite: true });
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

    const parsed = OnboardingSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid onboarding data.",
        },
        { status: 400 }
      );
    }

    const { fullName, roleTitle, workspaceName, company } = parsed.data;
    const initials = deriveUserInitials(fullName);

    // 1. Validate optional first company BEFORE mutating profile/onboarding status (atomic safety)
    let validatedCompanyData = null;
    if (company && company.name.trim().length >= 2) {
      const validatedCompany = parseCreateCompanyInput({
        name: company.name,
        sector: company.sector,
        stage: company.stage || "Seed",
        websiteDomain: company.websiteDomain,
        logoUrl: company.logoUrl,
        logoTone: company.logoTone,
        initials: company.initials,
        logoMode: "auto",
      });
      if (!validatedCompany.success) {
        return NextResponse.json(
          { success: false, error: validatedCompany.error },
          { status: 400 }
        );
      }
      validatedCompanyData = validatedCompany.data;
    }

    // 2. Rename caller's owned workspace (RLS enforces owner role)
    if (ctx.role === "owner") {
      const { error: wsError } = await supabase
        .from("workspaces")
        .update({
          name: workspaceName,
          updated_at: new Date().toISOString(),
        })
        .eq("id", ctx.workspace.id);

      if (wsError) {
        console.error("[Onboarding POST] Workspace update error:", wsError.message);
        return NextResponse.json(
          { success: false, error: "Failed to update workspace name." },
          { status: 500 }
        );
      }
    }

    // 3. Optionally insert first portfolio company before completing onboarding
    let createdCompanyId: string | null = null;
    if (validatedCompanyData) {
      const v = validatedCompanyData;
      const { data: compRow, error: compErr } = await supabase
        .from("companies")
        .insert({
          workspace_id: ctx.workspace.id,
          name: v.name,
          type: v.type,
          stage: v.stage,
          initial: v.initial,
          website_domain: v.websiteDomain,
          logo_url: v.logoUrl,
          logo_tone: v.logoTone,
          ai_tier: "Moderate",
          ai_rationale: `${v.name} registered during workspace onboarding.`,
          high_churn_warning: false,
        })
        .select("id")
        .single();

      if (compErr) {
        console.error("[Onboarding POST] First company insert error:", compErr.message);
        return NextResponse.json(
          { success: false, error: "Failed to register your first company." },
          { status: 500 }
        );
      }
      createdCompanyId = compRow?.id ?? null;
    }

    // 4. Mark onboarding completed only after workspace & optional company succeed
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        role_title: roleTitle,
        avatar_initials: initials,
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", ctx.user.id);

    if (profileError) {
      console.error("[Onboarding POST] Profile update error:", profileError.message);
      return NextResponse.json(
        { success: false, error: "Failed to save profile settings." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      workspaceId: ctx.workspace.id,
      createdCompanyId,
    });
  } catch (error) {
    console.error("[Onboarding POST] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
