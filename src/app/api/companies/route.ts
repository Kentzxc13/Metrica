import { NextRequest, NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth/context";
import { parseCreateCompanyInput } from "@/app/api/companies/validation";
import {
  loadWorkspaceCompanies,
  mapDbCompanyToDto,
} from "@/lib/companies-server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const auth = await requireWorkspaceContext();
    if (auth.errorResponse) return auth.errorResponse;
    const { supabase, ctx } = auth;

    const { companies: liveCompanies, error: compError } =
      await loadWorkspaceCompanies(supabase, ctx.workspace.id);

    if (compError) {
      console.error("[Companies GET] Query error:", compError);
      return NextResponse.json(
        { success: false, error: "Failed to load portfolio companies." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      count: liveCompanies.length,
      companies: liveCompanies,
    });
  } catch (error) {
    console.error("[Companies GET] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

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

    const validated = parseCreateCompanyInput(rawBody);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error },
        { status: 400 }
      );
    }

    const v = validated.data;

    const { data: inserted, error: insertError } = await supabase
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
        ai_rationale: `${v.name} registered in ${ctx.workspace.name}. Awaiting initial billing telemetry.`,
        high_churn_warning: false,
      })
      .select(
        "id, name, type, initial, stage, website_domain, logo_url, logo_tone, ai_tier, ai_rationale, high_churn_warning"
      )
      .single();

    if (insertError || !inserted) {
      console.error("[Companies POST] Insert error:", insertError?.message);
      return NextResponse.json(
        { success: false, error: "Failed to add portfolio company." },
        { status: 500 }
      );
    }

    // Optionally seed initial cap_table_holdings entry if user supplied shareholder position
    if (
      (v.capitalInvested !== null && v.capitalInvested > 0) ||
      (v.ownershipPercent !== null && v.ownershipPercent > 0)
    ) {
      const invested = v.capitalInvested ?? 0;
      const equity = v.ownershipPercent ?? 0;
      const postMoney =
        invested > 0 && equity > 0 ? Math.round((invested / equity) * 100) : invested;

      const { error: capErr } = await supabase.from("cap_table_holdings").insert({
        company_id: inserted.id,
        stage: v.stage,
        share_class: v.stage === "Growth / Public" ? "Common Stock" : "Series Preferred",
        initial_invest_date: new Date().toISOString().slice(0, 10),
        capital_invested: invested,
        equity_percent: equity,
        post_money_valuation: postMoney,
        current_fair_value: invested,
        moic: 1.0,
        irr: 0,
        board_role: "Shareholder",
        pro_rata_rights: true,
        latest_funding_note: `Initial position recorded in ${ctx.workspace.name}.`,
      });
      if (capErr) {
        console.warn("[Companies POST] Optional cap table seed skipped:", capErr.message);
      }
    }

    return NextResponse.json(
      {
        success: true,
        company: mapDbCompanyToDto(inserted),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Companies POST] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
