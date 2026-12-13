import React from "react";
import Link from "next/link";
import {
  AcquiredFlowLogo,
  CloudNestLogo,
  MetricaLogo,
} from "@/components/brand/BrandMarks";

interface AuthSplitShellProps {
  mode: "login" | "signup";
  children: React.ReactNode;
}

const SHOWCASE_MONTHS = [
  { label: "Apr", bars: [0, 1, 1] },
  { label: "May", bars: [0, 1, 1, 2] },
  { label: "Jun", bars: [1, 1, 2, 2] },
  { label: "Jul", bars: [1, 2, 2, 3, 3] },
  { label: "Aug", bars: [1, 2, 2, 3, 3] },
  { label: "Sep", bars: [2, 3, 3, 3, 3, 3] },
] as const;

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
                ? "Protected workspace sign-in"
                : "Your own private fund workspace"}
            </span>
            <span>Metrica</span>
          </footer>
        </div>

        {/* Right: Clean Product Showcase */}
        <aside className="hidden flex-col justify-between bg-[#09090B] px-10 py-10 text-[#FAFAFA] lg:col-span-6 lg:flex xl:px-14">
          <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
            <span className="text-xs font-medium text-[#A1A1AA]">
              Metrica workspace preview
            </span>
            <span className="text-xs font-medium text-[#10B981]">
              Live portfolio view
            </span>
          </div>

          <div className="my-8 space-y-7">
            <div>
              <h2 className="max-w-md text-[26px] font-semibold leading-[32px] tracking-[-0.03em] text-white">
                {isLogin
                  ? "Every company in your portfolio, in one clear view."
                  : "Track every company you back, without the spreadsheets."}
              </h2>
              <p className="mt-2.5 max-w-md text-sm leading-6 text-[#A1A1AA]">
                {isLogin
                  ? "Follow monthly revenue, spot rising churn early, and keep your ownership stakes up to date in real time."
                  : "Create your private workspace, add your portfolio companies, and see clean revenue trends as payments arrive."}
              </p>
            </div>

            {/* Product Showcase Card */}
            <div className="rounded-xl border border-[#27272A] bg-[#121215] p-5">
              {/* Top Metric Summary */}
              <div className="flex items-end justify-between gap-4 border-b border-[#27272A] pb-4">
                <div>
                  <p className="text-xs text-[#A1A1AA]">
                    Monthly recurring revenue
                  </p>
                  <p className="mt-1 font-mono text-[26px] font-semibold leading-8 tracking-[-0.03em] text-white tabular-nums">
                    $184,250
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded bg-[#059669]/15 px-2 py-0.5 font-mono text-xs font-medium text-[#34D399] tabular-nums">
                    +14.2% vs last month
                  </span>
                  <p className="mt-1 text-xs text-[#71717A]">
                    3 active companies
                  </p>
                </div>
              </div>

              {/* Clean Revenue Growth Visual */}
              <div className="mt-5 grid grid-cols-6 items-end gap-2.5">
                {SHOWCASE_MONTHS.map((month) => (
                  <div key={month.label} className="space-y-2">
                    <div className="flex flex-col-reverse gap-1">
                      {month.bars.map((level, idx) => {
                        const toneClass =
                          level === 3
                            ? "bg-[#10B981]"
                            : level === 2
                            ? "bg-[#52525B]"
                            : level === 1
                            ? "bg-[#3F3F46]"
                            : "bg-[#27272A]";
                        return (
                          <div
                            key={idx}
                            className={`h-2 rounded-[2px] ${toneClass}`}
                          />
                        );
                      })}
                    </div>
                    <p className="text-center font-mono text-[11px] text-[#71717A]">
                      {month.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Portfolio Companies Preview List */}
              <div className="mt-5 divide-y divide-[#27272A] border-t border-[#27272A]">
                <div className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <CloudNestLogo className="h-8 w-8 shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-white">
                        CloudNest Inc.
                      </p>
                      <p className="truncate text-xs text-[#71717A]">
                        Enterprise SaaS
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-xs font-medium text-white">$54,798/mo</p>
                    <p className="text-[11px] text-[#34D399]">+18.4%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <AcquiredFlowLogo className="h-8 w-8 shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-white">
                        AcquiredFlow
                      </p>
                      <p className="truncate text-xs text-[#71717A]">
                        Fintech &amp; Treasury
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-xs font-medium text-white">$78,420/mo</p>
                    <p className="text-[11px] text-[#34D399]">+12.6%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C21] font-mono text-xs font-semibold text-white">
                      QB
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-white">
                        QuickBill
                      </p>
                      <p className="truncate text-xs text-[#71717A]">
                        Billing &amp; Invoicing
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-xs font-medium text-white">$51,032/mo</p>
                    <p className="text-[11px] text-[#FB7185]">Churn watch</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Plain-language highlight strip on signup */}
            {!isLogin && (
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg border border-[#27272A] bg-[#121215] p-3">
                  <p className="font-medium text-white">Quick setup</p>
                  <p className="mt-1 leading-4 text-[#A1A1AA]">
                    Add your first company in seconds.
                  </p>
                </div>
                <div className="rounded-lg border border-[#27272A] bg-[#121215] p-3">
                  <p className="font-medium text-white">Live numbers</p>
                  <p className="mt-1 leading-4 text-[#A1A1AA]">
                    Revenue and churn stay up to date.
                  </p>
                </div>
                <div className="rounded-lg border border-[#27272A] bg-[#121215] p-3">
                  <p className="font-medium text-white">Private space</p>
                  <p className="mt-1 leading-4 text-[#A1A1AA]">
                    Only your fund can see your data.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#27272A] pt-4 text-xs text-[#71717A]">
            <span>Metrica</span>
            <span>Real-time portfolio intelligence</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
