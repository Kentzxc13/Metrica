"use client";

import React from "react";
import Link from "next/link";
import { useDashboard } from "@/context/DashboardContext";

export function EmptyWorkspaceDashboard() {
  const { auth, openAddCompanyModal, openWelcomeGuide } = useDashboard();

  return (
    <div className="space-y-6 pb-10">
      {/* Page Header */}
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5">
        <div>
          <h1 className="text-[24px] font-semibold leading-[30px] tracking-[-0.025em] text-[#09090B]">
            Portfolio overview
          </h1>
          <p className="mt-1 text-sm text-[#52525B]">
            {auth.workspace.name} is active and isolated. Add a portfolio
            company to start recording billing telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openWelcomeGuide}
            className="h-9 cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            Workspace guide
          </button>
          <button
            type="button"
            onClick={openAddCompanyModal}
            className="h-9 cursor-pointer rounded-md bg-[#09090B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            Add portfolio company
          </button>
        </div>
      </section>

      {/* Unlinked Baseline KPI Row (Quiet numbers, zero decorative mini-charts) */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Monthly revenue</p>
          <p className="mt-2 text-[26px] font-semibold leading-8 tracking-[-0.03em] text-[#09090B] tabular-nums">
            $0
          </p>
          <p className="mt-1.5 text-xs text-[#71717A]">
            No billing stream linked
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Active customers</p>
          <p className="mt-2 text-[26px] font-semibold leading-8 tracking-[-0.03em] text-[#09090B] tabular-nums">
            0
          </p>
          <p className="mt-1.5 text-xs text-[#71717A]">
            Awaiting first company
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Net churn</p>
          <p className="mt-2 text-[26px] font-semibold leading-8 tracking-[-0.03em] text-[#71717A] tabular-nums">
            —
          </p>
          <p className="mt-1.5 text-xs text-[#71717A]">
            Requires 30 days of events
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Verified ledger events</p>
          <p className="mt-2 text-[26px] font-semibold leading-8 tracking-[-0.03em] text-[#09090B] tabular-nums">
            0
          </p>
          <p className="mt-1.5 font-mono text-xs text-[#059669]">
            RLS tenant isolated
          </p>
        </div>
      </section>

      {/* Asymmetric Focal Grid: Workspace Readiness + Empty Event Ledger Shell */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[#F4F4F5] pb-4">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.015em] text-[#09090B]">
                Workspace readiness
              </h2>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Three steps to populate your fund dashboard with real telemetry
              </p>
            </div>
            <span className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 font-mono text-xs text-[#52525B] tabular-nums">
              0 / 3 complete
            </span>
          </div>

          <div className="mt-2 divide-y divide-[#F4F4F5]">
            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#09090B] font-mono text-xs font-medium text-[#09090B] tabular-nums">
                  1
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#09090B]">
                    Add your first portfolio company
                  </p>
                  <p className="mt-0.5 text-xs text-[#52525B]">
                    Auto-resolves official brand marks (PayPal, Stripe, Linear)
                    or generates a clean monogram for early-stage startups.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={openAddCompanyModal}
                className="h-8 shrink-0 cursor-pointer rounded-md bg-[#09090B] px-3 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                Add company
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D4D4D8] font-mono text-xs font-medium text-[#71717A] tabular-nums">
                  2
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#09090B]">
                    Connect Stripe webhook rail
                  </p>
                  <p className="mt-0.5 text-xs text-[#52525B]">
                    Stream live checkout and invoice events directly into your
                    verified ledger.
                  </p>
                </div>
              </div>
              <Link
                href="/integrations"
                className="flex h-8 shrink-0 items-center rounded-md border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                Open pipelines
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D4D4D8] font-mono text-xs font-medium text-[#71717A] tabular-nums">
                  3
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#09090B]">
                    Configure governance thresholds
                  </p>
                  <p className="mt-0.5 text-xs text-[#52525B]">
                    Set runway alerts, churn thresholds, and board quorum
                    defaults for your fund.
                  </p>
                </div>
              </div>
              <Link
                href="/settings"
                className="flex h-8 shrink-0 items-center rounded-md border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                System settings
              </Link>
            </div>
          </div>
        </div>

        {/* Secondary Card: Dormant Event Ledger Shell */}
        <div className="flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-[#F4F4F5] pb-4">
              <h2 className="text-base font-semibold tracking-[-0.015em] text-[#09090B]">
                Recent ledger events
              </h2>
              <span className="font-mono text-xs text-[#71717A]">Idle</span>
            </div>

            <div className="mt-6 rounded-md border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-5 text-center">
              <div
                className="mx-auto flex w-fit items-end gap-1.5 opacity-60"
                aria-hidden="true"
              >
                <div className="h-4 w-2.5 rounded-[2px] bg-[#E4E4E7]" />
                <div className="h-6 w-2.5 rounded-[2px] bg-[#E4E4E7]" />
                <div className="h-5 w-2.5 rounded-[2px] bg-[#E4E4E7]" />
                <div className="h-8 w-2.5 rounded-[2px] bg-[#D4D4D8]" />
                <div className="h-7 w-2.5 rounded-[2px] bg-[#E4E4E7]" />
                <div className="h-10 w-2.5 rounded-[2px] bg-[#A7F3D0]" />
              </div>
              <p className="mt-4 text-sm font-medium text-[#09090B]">
                No billing events recorded yet
              </p>
              <p className="mt-1 text-xs leading-5 text-[#52525B]">
                Once your first company receives a Stripe payment or manual test
                event, verified transactions appear here in real time.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#F4F4F5] pt-4 text-xs text-[#71717A]">
            <span>Workspace isolation</span>
            <span className="font-mono text-[#059669]">
              0 external rows visible
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
