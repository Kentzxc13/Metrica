import React from "react";
import Link from "next/link";
import { MetricaLogo } from "@/components/brand/BrandMarks";

interface AuthSplitShellProps {
  mode: "login" | "signup";
  children: React.ReactNode;
}

export function AuthSplitShell({ mode, children }: AuthSplitShellProps) {
  const isLogin = mode === "login";

  return (
    <div className="min-h-screen w-full bg-[#FAFAFA] text-[#09090B] selection:bg-[#09090B] selection:text-white">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
        {/* Left: Quiet Form Surface */}
        <div className="flex flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:col-span-6 lg:border-r lg:border-[#E4E4E7]">
          <header className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              <MetricaLogo className="h-7 w-7 shrink-0" />
              <span className="text-sm font-semibold tracking-[-0.02em] text-[#09090B]">
                Metrica
              </span>
            </Link>
            <Link
              href="/"
              className="rounded text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              Back to home
            </Link>
          </header>

          <main className="mx-auto my-10 w-full max-w-[380px]">{children}</main>

          <footer className="flex items-center justify-between border-t border-[#F4F4F5] pt-4 text-xs text-[#71717A]">
            <span>
              {isLogin
                ? "Session verified via signed SSR cookies"
                : "Isolated workspace provisioned on signup"}
            </span>
            <span className="font-mono tabular-nums">
              {isLogin ? "RLS active" : "PKCE + RLS"}
            </span>
          </footer>
        </div>

        {/* Right: Obsidian Institutional Telemetry Specimen */}
        <aside className="hidden flex-col justify-between bg-[#09090B] px-10 py-10 text-[#FAFAFA] lg:col-span-6 lg:flex xl:px-14">
          <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
            <span className="text-xs font-medium text-[#A1A1AA]">
              {isLogin
                ? "Workspace telemetry specification"
                : "New workspace provisioning"}
            </span>
            <span className="font-mono text-xs text-[#10B981] tabular-nums">
              {isLogin ? "SHA-256 verified" : "Clean tenant"}
            </span>
          </div>

          <div className="my-10 space-y-6">
            <div>
              <h2 className="max-w-md text-[22px] font-medium leading-[28px] tracking-[-0.025em] text-white">
                {isLogin
                  ? "Deterministic billing truth, scoped strictly to your fund."
                  : "Your fund data stays isolated from the first event."}
              </h2>
              <p className="mt-2.5 max-w-md text-sm leading-6 text-[#A1A1AA]">
                {isLogin
                  ? "Every Stripe webhook event is deduplicated at ingestion and bound to your workspace by database-level Row-Level Security."
                  : "Signing up creates a private workspace owned solely by your account. No shared demo rows, no cross-fund exposure."}
              </p>
            </div>

            {isLogin ? (
              <div className="rounded-lg border border-[#27272A] bg-[#141417] p-5">
                <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
                  <div>
                    <p className="text-xs font-medium text-white">
                      Event ingestion parity
                    </p>
                    <p className="mt-0.5 text-xs text-[#71717A]">
                      Append-only billing stream
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-medium text-white tabular-nums">
                      0 duplicates
                    </p>
                    <p className="font-mono text-xs text-[#10B981] tabular-nums">
                      Idempotency locked
                    </p>
                  </div>
                </div>

                {/* Signature Matrix Cell-Block Telemetry Motif */}
                <div
                  className="mt-5 flex items-end gap-1.5"
                  aria-hidden="true"
                >
                  {[
                    [0, 1, 2],
                    [0, 1, 2, 3],
                    [1, 2, 3],
                    [4, 4, 5, 5, 5],
                    [0, 2, 3, 6],
                    [4, 5, 5, 5, 5, 5],
                    [1, 2, 3, 6],
                  ].map((col, colIdx) => (
                    <div key={colIdx} className="flex-1 space-y-1">
                      {col.map((tone, rowIdx) => {
                        const colorMap: Record<number, string> = {
                          0: "bg-[#27272A]",
                          1: "bg-[#3F3F46]",
                          2: "bg-[#52525B]",
                          3: "bg-[#71717A]",
                          4: "bg-[#059669]/50",
                          5: "bg-[#059669]",
                          6: "bg-[#A1A1AA]",
                        };
                        return (
                          <div
                            key={rowIdx}
                            className={`h-2 rounded-[2px] ${colorMap[tone]}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div className="mt-5 divide-y divide-[#27272A] border-t border-[#27272A] font-mono text-xs tabular-nums">
                  <div className="flex items-center justify-between py-2.5 text-[#D4D4D8]">
                    <span>auth.session.verified</span>
                    <span className="text-[#10B981]">Signed SSR cookie</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-[#D4D4D8]">
                    <span>rls.workspace.isolation</span>
                    <span className="text-[#A1A1AA]">PostgreSQL enforced</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-[#D4D4D8]">
                    <span>stripe.webhook.hmac</span>
                    <span className="text-[#A1A1AA]">Timing-safe SHA-256</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[#27272A] rounded-lg border border-[#27272A] bg-[#141417]">
                <div className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-xs font-medium text-white">
                      1. Dedicated workspace boundary
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#A1A1AA]">
                      Database trigger provisions your private workspace and owner
                      role atomically.
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[#10B981]">
                    Auto
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-xs font-medium text-white">
                      2. Fund identity setup
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#A1A1AA]">
                      Name your fund, set your partner title, and optionally
                      register your first portfolio company.
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[#A1A1AA]">
                    60 sec
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-xs font-medium text-white">
                      3. Live billing rail
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#A1A1AA]">
                      Connect Stripe webhooks or record events directly into your
                      immutable ledger.
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[#A1A1AA]">
                    Optional
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#27272A] pt-4 text-xs text-[#71717A]">
            <span>Metrica portfolio engine</span>
            <span className="font-mono">
              {isLogin ? "Tenant boundary enforced" : "Zero cross-tenant reads"}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
