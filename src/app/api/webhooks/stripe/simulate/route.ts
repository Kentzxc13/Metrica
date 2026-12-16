import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { requireWorkspaceContext } from "@/lib/auth/context";
import { normalizeStripeToPayment } from "@/lib/stripe-webhook-helpers";
import { syncMetricRollupForDate } from "@/lib/metrics-rollup";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

/**
 * Authenticated, RLS-enforced Stripe sandbox simulator endpoint.
 * Strictly scopes simulated webhook inserts to companies owned by the caller's workspace.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireWorkspaceContext({ requireWrite: true });
    if (auth.errorResponse) return auth.errorResponse;
    const { supabase, ctx } = auth;

    let event: unknown;
    try {
      event = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    const normalized = normalizeStripeToPayment(event);
    if (!normalized) {
      return NextResponse.json(
        { success: false, error: "Could not normalize Stripe event object" },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const requestedCompanyId =
      searchParams.get("company_id") || normalized.metadata_company_id || null;

    if (!requestedCompanyId || !isUuid(requestedCompanyId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Select a portfolio company in your workspace before simulating an event.",
        },
        { status: 400 }
      );
    }

    const { data: targetCompany } = await supabase
      .from("companies")
      .select("id")
      .eq("id", requestedCompanyId)
      .eq("workspace_id", ctx.workspace.id)
      .maybeSingle();

    if (!targetCompany) {
      return NextResponse.json(
        { success: false, error: "Target company not found in your workspace." },
        { status: 404 }
      );
    }

    const verificationHash = createHash("sha256")
      .update(
        [
          normalized.payment_id,
          targetCompany.id,
          normalized.amount,
          normalized.currency,
          normalized.payment_timestamp,
        ].join("|")
      )
      .digest("hex");

    const persistedStatus = normalized.status === "FAILED" ? "FAILED" : "PROCESSED";
    const { data, error } = await supabase
      .from("payments")
      .insert({
        payment_id: normalized.payment_id,
        company_id: targetCompany.id,
        amount: normalized.amount,
        currency: normalized.currency,
        payment_timestamp: normalized.payment_timestamp,
        status: persistedStatus,
        customer: normalized.customer,
        product: normalized.product,
        raw_payload: normalized.raw_payload,
        verification_hash: verificationHash,
      })
      .select("id, payment_id, company_id, amount, currency, status, payment_timestamp")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { success: false, error: "Duplicate simulated event ID rejected." },
          { status: 409 }
        );
      }
      console.error("[Stripe Simulator] Insert error:", error.code);
      return NextResponse.json(
        { success: false, error: "Failed to persist simulated event." },
        { status: 500 }
      );
    }

    await syncMetricRollupForDate(supabase, targetCompany.id, normalized.payment_timestamp);

    return NextResponse.json({
      success: true,
      message: "Simulated Stripe webhook processed in your workspace.",
      company_id: targetCompany.id,
      payment: data,
      verified: true,
    });
  } catch (err) {
    console.error("[Stripe Simulator] Server error:", err);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
