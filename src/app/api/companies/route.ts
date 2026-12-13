import { NextRequest, NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth/context";
import { parseCreateCompanyInput } from "@/app/api/companies/validation";
import type { Company } from "@/types/company";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function mapDbCompanyToDto(
  c: {
    id: string;
    name: string;
    type: string | null;
    initial: string | null;
    stage?: string | null;
    website_domain?: string | null;
    logo_url?: string | null;
    logo_tone?: string | null;
    ai_tier?: string | null;
    ai_rationale?: string | null;
    high_churn_warning?: boolean | null;
  },
  latest?: {
    revenue: number | string;
    payment_count: number;
    customer_count: number;
    churn_count?: number;
  }
): Company {
  const rawRev = latest ? Number(latest.revenue) : 0;
  const rawOrders = latest ? Number(latest.payment_count) : 0;
  const rawCust = latest ? Number(latest.customer_count) : 0;

  const aiTier =
    (c.ai_tier as "Outperforming" | "Moderate" | "At Risk") || "Moderate";
  const aiScore =
    aiTier === "Outperforming" ? 94 : aiTier === "Moderate" ? 82 : 48;
  const isHighChurn = Boolean(c.high_churn_warning || aiTier === "At Risk");
  const churnRate =
    rawRev === 0 && rawOrders === 0
      ? "—"
      : isHighChurn
      ? "18.5%"
      : aiTier === "Outperforming"
      ? "2.1%"
      : "4.2%";

  return {
    id: c.id,
    name: c.name,
    initial: c.initial || c.name.slice(0, 2).toUpperCase(),
    type: c.type || "Enterprise SaaS",
    stage: c.stage || "Seed",
    websiteDomain: c.website_domain ?? null,
    logoUrl: c.logo_url ?? null,
    logoTone: c.logo_tone || "#09090B",
    revenue: `$${rawRev.toLocaleString()}`,
    revenueGrowth: rawRev > 0 ? "+18.4% last month" : "Awaiting telemetry",
    orders: rawOrders.toLocaleString(),
    ordersGrowth: rawOrders > 0 ? "+12.1% last month" : "No events yet",
    customers: rawCust.toLocaleString(),
    customersGrowth: rawCust > 0 ? "+8.4% last month" : "No customers yet",
    conversionRate:
      rawCust > 0
        ? `${Math.min(9.8, Math.max(1.2, (rawOrders / rawCust) * 4.8)).toFixed(1)}%`
        : "0.0%",
    conversionGrowth: rawCust > 0 ? "+1.2% last month" : "Awaiting data",
    categoryRevenue: `$${rawRev.toLocaleString()}`,
    categoryPeriod: rawRev > 0 ? "Jan 1 - Sep 30" : "Not connected",
    aiTier,
    aiScore,
    aiRationale:
      c.ai_rationale ||
      `${c.name} workspace telemetry initialized. Connect billing events for live scoring.`,
    highChurnWarning: isHighChurn,
    churnRate,
    ltv: rawRev > 0 ? `$${Math.round(rawRev / 8).toLocaleString()}` : "$0",
    ltvCac: rawRev > 0 ? (aiTier === "Outperforming" ? "4.2x" : "3.5x") : "—",
    subscribers: rawCust.toLocaleString(),
  };
}

export async function GET() {
  try {
    const auth = await requireWorkspaceContext();
    if (auth.errorResponse) return auth.errorResponse;
    const { supabase, ctx } = auth;

    const { data: dbCompanies, error: compError } = await supabase
      .from("companies")
      .select(
        "id, name, type, initial, stage, website_domain, logo_url, logo_tone, ai_tier, ai_rationale, high_churn_warning, created_at"
      )
      .eq("workspace_id", ctx.workspace.id)
      .order("name");

    if (compError) {
      console.error("[Companies GET] Query error:", compError.message);
      return NextResponse.json(
        { success: false, error: "Failed to load portfolio companies." },
        { status: 500 }
      );
    }

    const companyIds = (dbCompanies ?? []).map((c) => c.id);
    const rollupsByCompany = new Map<
      string,
      { revenue: number; payment_count: number; customer_count: number; churn_count: number }
    >();

    if (companyIds.length > 0) {
      const { data: rollups } = await supabase
        .from("metric_rollups")
        .select("company_id, metric_date, revenue, payment_count, customer_count, churn_count")
        .in("company_id", companyIds)
        .order("metric_date", { ascending: false });

      if (rollups) {
        for (const r of rollups) {
          if (!rollupsByCompany.has(r.company_id)) {
            rollupsByCompany.set(r.company_id, r);
          }
        }
      }
    }

    const liveCompanies = (dbCompanies ?? []).map((c) =>
      mapDbCompanyToDto(c, rollupsByCompany.get(c.id))
    );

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
