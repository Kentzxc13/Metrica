"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  AUDIT_LEDGER_ROWS,
  BENCHMARK_ROWS,
  CAPTABLE_ROWS,
  SCREENING_DEALS,
} from "./v2Data";

interface TourStep {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly cta: string;
}

const TOUR_STEPS: ReadonlyArray<TourStep> = [
  {
    id: "comparison",
    label: "tour-1",
    title: "Benchmark Matrix",
    description:
      "Compare MRR, churn risk, customer LTV, and LTV:CAC side-by-side with automated AI tier pills.",
    href: "/comparison",
    cta: "Open Comparison",
  },
  {
    id: "ai-screening",
    label: "tour-2",
    title: "AI Investment Screening",
    description:
      "Screen inbound deals with verified ARR strips, churn threshold alerts, and AI diligence memos.",
    href: "/ai-screening",
    cta: "Open AI Screening",
  },
  {
    id: "captable",
    label: "tour-3",
    title: "Cap Table Matrix",
    description:
      "Track share classes, ownership percentages, post-money valuations, and unrealized MOIC.",
    href: "/captable",
    cta: "Open Cap Table",
  },
  {
    id: "ledger",
    label: "tour-4",
    title: "Immutable Audit Stream",
    description:
      "Trace every dollar to its UTC timestamp, event code, customer workspace, and deterministic status.",
    href: "/ledger",
    cta: "Open Event Ledger",
  },
];

function WorkspacePanel({ step }: { step: TourStep }) {
  const cardFrame =
    "rounded-2xl border border-[#E4E4E7] bg-white p-5 text-gray-900 shadow-[0_12px_36px_-14px_rgba(9,9,11,0.1)]";

  if (step.id === "comparison") {
    return (
      <div className={cardFrame}>
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-gray-900">Benchmark Matrix</h3>
          <Link
            href={step.href}
            className="text-xs font-medium text-[#059669] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            {step.cta} →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200/80 bg-gray-50/70 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                <th className="px-3 py-2.5">Company</th>
                <th className="px-3 py-2.5">MRR (Revenue)</th>
                <th className="px-3 py-2.5">Churn Rate</th>
                <th className="px-3 py-2.5">Customer LTV</th>
                <th className="px-3 py-2.5">LTV : CAC</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {BENCHMARK_ROWS.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/70">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black font-mono text-[11px] font-bold text-white">
                        {row.initial}
                      </span>
                      <div>
                        <div className="font-semibold text-gray-900">{row.name}</div>
                        <div className="text-[11px] text-gray-500">{row.sector}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono tabular-nums">
                    <div className="font-bold text-gray-900">{row.mrr}</div>
                    <div className="text-[10px] text-gray-500">{row.mrrGrowth}</div>
                  </td>
                  <td
                    className={`px-3 py-3 font-mono font-semibold tabular-nums ${row.highChurn ? "text-rose-600" : "text-gray-700"
                      }`}
                  >
                    {row.churnRate}
                  </td>
                  <td className="px-3 py-3 font-mono text-gray-900 tabular-nums">{row.ltv}</td>
                  <td className="px-3 py-3 font-mono font-medium text-gray-900 tabular-nums">
                    {row.ltvCac}
                  </td>
                  <td className="px-3 py-3">
                    {row.status === "At Risk" ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        At Risk
                      </span>
                    ) : row.status === "Moderate" ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Moderate
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Outperforming
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (step.id === "ai-screening") {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SCREENING_DEALS.map((deal) => (
          <div
            key={deal.id}
            className={`flex flex-col justify-between ${cardFrame}`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{deal.name}</h3>
                  <p className="text-[11px] text-gray-500">{deal.sector}</p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${deal.highChurn
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                    }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${deal.highChurn ? "bg-rose-500" : "bg-emerald-500"
                      }`}
                  />
                  {deal.tier}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl border border-gray-100 bg-gray-50/70 p-2.5">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    ARR
                  </span>
                  <span className="mt-0.5 block font-mono text-xs font-bold text-gray-900 tabular-nums">
                    {deal.arr}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    YoY
                  </span>
                  <span className="mt-0.5 block font-mono text-xs font-bold text-emerald-600 tabular-nums">
                    {deal.yoyGrowth}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Churn
                  </span>
                  <span
                    className={`mt-0.5 block font-mono text-xs font-bold tabular-nums ${deal.highChurn ? "text-rose-600" : "text-gray-900"
                      }`}
                  >
                    {deal.churnRate}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Val
                  </span>
                  <span className="mt-0.5 block font-mono text-xs font-bold text-gray-900 tabular-nums">
                    {deal.valuation}
                  </span>
                </div>
              </div>

              {deal.highChurn && (
                <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-800">
                  <svg
                    className="h-3.5 w-3.5 shrink-0 text-rose-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
                    />
                  </svg>
                  <span>High churn rate exceeds safe threshold (10%)</span>
                </div>
              )}

              <div className="mt-3.5 rounded-xl border border-gray-100 bg-gray-50 p-3">
                <div className="mb-1.5 flex items-center gap-1.5">
                  <svg
                    className="h-3.5 w-3.5 text-gray-700"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-600">
                    AI Screening Memo
                  </span>
                  <span className="ml-auto font-mono text-[10px] text-gray-500">
                    {deal.verificationDetail}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-gray-700 italic">
                  &ldquo;{deal.thesis}&rdquo;
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (step.id === "captable") {
    return (
      <div className={cardFrame}>
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Venture Equity Allocation &amp; Cap Table Matrix
          </h3>
          <Link
            href={step.href}
            className="text-xs font-medium text-[#059669] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            {step.cta} →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200/80 bg-gray-50/70 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                <th className="px-3 py-2.5">Venture &amp; Sector</th>
                <th className="px-3 py-2.5">Stage &amp; Share Class</th>
                <th className="px-3 py-2.5 text-right">Capital Invested</th>
                <th className="px-3 py-2.5 text-right">Ownership %</th>
                <th className="px-3 py-2.5 text-right">Post-Money Val</th>
                <th className="px-3 py-2.5 text-center">Unrealized MOIC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {CAPTABLE_ROWS.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/70">
                  <td className="px-3 py-3">
                    <div className="font-semibold text-gray-900">{row.venture}</div>
                    <div className="text-[11px] text-gray-500">{row.sector}</div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-block whitespace-nowrap rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-[11px] text-gray-700">
                      {row.stageClass}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-gray-900 tabular-nums">
                    {row.capitalInvested}
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-bold text-gray-900 tabular-nums">
                    {row.ownershipPct}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-gray-700 tabular-nums">
                    {row.postMoneyVal}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="inline-flex whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 tabular-nums">
                      {row.moic}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className={cardFrame}>
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">
          Immutable Financial Audit Stream
        </h3>
        <Link
          href={step.href}
          className="text-xs font-medium text-[#059669] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
        >
          {step.cta} →
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200/80 bg-gray-50/70 text-[10px] font-bold uppercase tracking-wider text-gray-500">
              <th className="px-3 py-2.5">Timestamp (UTC)</th>
              <th className="px-3 py-2.5">Event Code &amp; Name</th>
              <th className="px-3 py-2.5">Customer &amp; Workspace</th>
              <th className="px-3 py-2.5">MRR Movement</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {AUDIT_LEDGER_ROWS.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50/70">
                <td className="px-3 py-3 font-mono text-[11px] text-gray-500 tabular-nums">
                  {row.timestampUtc}
                </td>
                <td className="px-3 py-3 font-mono">
                  <div className="font-semibold text-gray-900">{row.eventCode}</div>
                  <div className="text-[11px] text-gray-500">{row.eventName}</div>
                </td>
                <td className="px-3 py-3">
                  <div className="font-semibold text-gray-900">{row.customer}</div>
                  <div className="text-[11px] text-gray-500">{row.workspace}</div>
                </td>
                <td
                  className={`px-3 py-3 font-mono font-bold tabular-nums ${row.positive ? "text-emerald-600" : "text-rose-600"
                    }`}
                >
                  {row.mrrMovement}
                </td>
                <td className="px-3 py-3">
                  <span className="inline-flex whitespace-nowrap rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-gray-700">
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function V2WorkspaceTour() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prevIndexRef = useRef<number>(0);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollLockTimerRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const triggerEl = trackRef.current;
        if (!triggerEl) return;

        let cancelled = false;

        // Native CSS sticky handles locking with zero browser-thread jump;
        // ScrollTrigger cleanly maps the 4 equal quarters of the sticky runway to activeIndex (0..3).
        const st = ScrollTrigger.create({
          id: "v2-workspace-tour",
          trigger: triggerEl,
          start: "top top",
          end: "bottom bottom",
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (isProgrammaticScrollRef.current) return;
            const nextIdx = Math.min(
              TOUR_STEPS.length - 1,
              Math.floor(self.progress * TOUR_STEPS.length)
            );
            setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
          },
        });

        if (typeof document !== "undefined" && document.fonts?.ready) {
          document.fonts.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        }

        return () => {
          cancelled = true;
          st.kill();
          if (scrollLockTimerRef.current !== null) {
            window.clearTimeout(scrollLockTimerRef.current);
            scrollLockTimerRef.current = null;
          }
          isProgrammaticScrollRef.current = false;
        };
      });
    },
    { scope: sectionRef }
  );

  // Single source of truth: drives discrete top-down rail progress (1/4 -> 2/4 -> 3/4 -> 4/4)
  // and smooth directional workspace card transitions on both scroll and tab click.
  useGSAP(
    () => {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      const prevIdx = prevIndexRef.current;
      const isInitial = prevIdx === activeIndex;
      const direction = activeIndex >= prevIdx ? 1 : -1;

      const fromScale = (prevIdx + 1) / TOUR_STEPS.length;
      const toScale = (activeIndex + 1) / TOUR_STEPS.length;

      if (isInitial || prefersReduced) {
        gsap.set(".v2-tour-rail-fill", {
          scaleY: toScale,
          transformOrigin: "top center",
        });
      } else {
        gsap.fromTo(
          ".v2-tour-rail-fill",
          { scaleY: fromScale, transformOrigin: "top center" },
          {
            scaleY: toScale,
            transformOrigin: "top center",
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto",
          }
        );
      }

      TOUR_STEPS.forEach((_, idx) => {
        const selector = `.v2-tour-panel-${idx}`;
        if (idx === activeIndex) {
          if (isInitial || prefersReduced) {
            gsap.set(selector, {
              autoAlpha: 1,
              y: 0,
              pointerEvents: "auto",
              zIndex: 10,
            });
          } else {
            gsap.fromTo(
              selector,
              {
                autoAlpha: 0,
                y: direction > 0 ? 16 : -16,
                pointerEvents: "auto",
                zIndex: 10,
              },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.42,
                ease: "power3.out",
                overwrite: "auto",
              }
            );
          }
        } else if (!isInitial && !prefersReduced && idx === prevIdx) {
          gsap.fromTo(
            selector,
            { autoAlpha: 1, y: 0, pointerEvents: "none", zIndex: 5 },
            {
              autoAlpha: 0,
              y: direction > 0 ? -12 : 12,
              duration: 0.24,
              ease: "power2.inOut",
              overwrite: "auto",
            }
          );
        } else {
          gsap.set(selector, {
            autoAlpha: 0,
            y: 0,
            pointerEvents: "none",
            zIndex: 0,
          });
        }
      });

      prevIndexRef.current = activeIndex;
    },
    { scope: sectionRef, dependencies: [activeIndex] }
  );

  const handleSelectStep = (index: number) => {
    setActiveIndex(index);

    const st = ScrollTrigger.getById("v2-workspace-tour");
    if (st && st.end > st.start) {
      const targetProgress =
        index === 0
          ? 0.02
          : index === TOUR_STEPS.length - 1
            ? 0.98
            : (index + 0.5) / TOUR_STEPS.length;
      const targetY = st.start + targetProgress * (st.end - st.start);

      isProgrammaticScrollRef.current = true;
      if (scrollLockTimerRef.current !== null) {
        window.clearTimeout(scrollLockTimerRef.current);
      }
      scrollLockTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
        scrollLockTimerRef.current = null;
      }, 650);

      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return (
    <section
      id="workspaces"
      ref={sectionRef}
      className="scroll-mt-16 bg-white text-[#09090B]"
    >
      {/* Desktop Sticky Scroll Runway (zero-jump native CSS sticky + GSAP scrub) */}
      <div
        ref={trackRef}
        className="hidden lg:block motion-safe:lg:h-[320vh] motion-reduce:lg:py-20"
      >
        <div className="flex flex-col justify-center motion-safe:sticky motion-safe:top-0 motion-safe:h-screen">
          <div className="mx-auto w-full max-w-7xl px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
                Four institutional workspaces. One verified ledger.
              </h2>
              <p className="mt-2 text-sm text-[#52525B]">
                Every table uses the exact schema and risk tiers inside your Metrica dashboard.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-12 items-center gap-8">
              {/* Left Column: Tabs with Integrated Vertical Scrub Progress Rail */}
              <div className="relative col-span-4 pl-5">
                <div
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-[#E4E4E7]"
                >
                  <div className="v2-tour-rail-fill h-full w-full origin-top rounded-full bg-[#059669] will-change-transform" />
                </div>

                <div className="space-y-2">
                  {TOUR_STEPS.map((step, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => handleSelectStep(index)}
                        aria-current={isActive ? "step" : undefined}
                        className={`group w-full cursor-pointer rounded-xl border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] ${
                          isActive
                            ? "border-[#E4E4E7] bg-[#F5F6F8]"
                            : "border-transparent bg-transparent hover:bg-[#FAFAFA]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`font-mono text-[11px] font-semibold tabular-nums ${
                              isActive ? "text-[#059669]" : "text-[#71717A]"
                            }`}
                          >
                            0{index + 1}
                          </span>
                          <h3
                            className={`text-sm font-semibold tracking-[-0.015em] ${
                              isActive
                                ? "text-[#09090B]"
                                : "text-[#52525B] group-hover:text-[#09090B]"
                            }`}
                          >
                            {step.title}
                          </h3>
                        </div>
                        <p
                          className={`mt-1.5 text-xs leading-relaxed ${
                            isActive ? "text-[#52525B]" : "text-[#71717A]"
                          }`}
                        >
                          {step.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Standalone Single-Layer Authentic Dashboard Cards */}
              <div className="col-span-8">
                <div className="grid items-center">
                  {TOUR_STEPS.map((step, index) => (
                    <div
                      key={step.id}
                      className={`v2-tour-panel-${index} [grid-area:1/1] will-change-transform`}
                    >
                      <WorkspacePanel step={step} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Unpinned Vertical Stack */}
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:hidden">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
          Four institutional workspaces. One verified ledger.
        </h2>
        <p className="mt-2 text-sm text-[#52525B]">
          Every table uses the exact schema and risk tiers inside your Metrica dashboard.
        </p>
        <div className="mt-8 space-y-8">
          {TOUR_STEPS.map((step, index) => (
            <div key={step.id} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#059669]">
                  0{index + 1}
                </span>
                <h3 className="text-base font-semibold text-[#09090B]">{step.title}</h3>
              </div>
              <p className="text-xs leading-relaxed text-[#52525B]">{step.description}</p>
              <WorkspacePanel step={step} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
