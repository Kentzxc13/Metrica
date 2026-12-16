import { NextRequest, NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth/context";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

/**
 * Workspace-scoped reconciliation endpoint.
 * Marks pending Delayed / Estimated historical metric_rollups as Live after recalculation.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireWorkspaceContext({ requireWrite: true });
    if (auth.errorResponse) return auth.errorResponse;
    const { supabase, ctx } = auth;

    const body = await request.json().catch(() => ({}));
    const companyId =
      typeof body?.company_id === "string" ? body.company_id.trim() : "";

    if (!companyId || !isUuid(companyId)) {
      return NextResponse.json(
        { success: false, error: "Valid company_id is required" },
        { status: 400 }
      );
    }

    const { data: ownedCompany } = await supabase
      .from("companies")
      .select("id")
      .eq("id", companyId)
      .eq("workspace_id", ctx.workspace.id)
      .maybeSingle();

    if (!ownedCompany) {
      return NextResponse.json(
        { success: false, error: "Company not found in workspace" },
        { status: 404 }
      );
    }

    const { data: updatedRows, error } = await supabase
      .from("metric_rollups")
      .update({
        status: "Live",
        updated_at: new Date().toISOString(),
      })
      .eq("company_id", ownedCompany.id)
      .in("status", ["Delayed", "Estimated"])
      .select("id, metric_date, status");

    if (error) {
      console.error("[Reconcile POST] Update error:", error.code);
      return NextResponse.json(
        { success: false, error: "Failed to reconcile delayed metrics" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      reconciledCount: updatedRows?.length ?? 0,
      reconciledDates: (updatedRows ?? []).map((r) => r.metric_date),
      status: "Live",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
