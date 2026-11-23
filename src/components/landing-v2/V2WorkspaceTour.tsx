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
    "rounded-2xl border border-white/15 bg-white p-5 text-gray-900 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.75)] ring-1 ring-white/10";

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
                    className={`px-3 py-3 font-mono font-semibold tabular-nums ${
                      row.highChurn ? "text-rose-600" : "text-gray-700"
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
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    deal.highChurn
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      deal.highChurn ? "bg-rose-500" : "bg-emerald-500"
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
                    className={`mt-0.5 block font-mono text-xs font-bold tabular-nums ${
                      deal.highChurn ? "text-rose-600" : "text-gray-900"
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
                  className={`px-3 py-3 font-mono font-bold tabular-nums ${
                    row.positive ? "text-emerald-600" : "text-rose-600"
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
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isScrubActive, setIsScrubActive] = useState<boolean>(false);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const triggerEl = trackRef.current;
        if (!triggerEl) return;

        let cancelled = false;
        setIsScrubActive(true);

        const panels = TOUR_STEPS.map((_, i) => `.v2-tour-panel-${i}`);
        gsap.set(panels[0], { autoAlpha: 1, y: 0 });
        gsap.set(panels.slice(1), { autoAlpha: 0, y: 18 });

        // Native CSS sticky handles locking with zero browser-thread snap/jump;
        // GSAP ScrollTrigger scrubs the 4 workspace panels across the sticky runway.
        const tl = gsap.timeline({
          scrollTrigger: {
            id: "v2-workspace-tour",
            trigger: triggerEl,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const nextIdx = p < 0.24 ? 0 : p < 0.53 ? 1 : p < 0.81 ? 2 : 3;
              setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
            },
          },
        });

        tl.addLabel("tour-1", 0)
          .fromTo(
            ".v2-tour-rail-fill",
            { scaleY: 0.25, transformOrigin: "top center" },
            { scaleY: 1, ease: "none", duration: 4.0 },
            0
          )
          .to(panels[0], { autoAlpha: 0, y: -14, duration: 0.3, ease: "power2.inOut" }, 0.8)
          .to(panels[1], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.inOut" }, 0.85)
          .addLabel("tour-2", 1.15)
          .to(panels[1], { autoAlpha: 0, y: -14, duration: 0.3, ease: "power2.inOut" }, 1.95)
          .to(panels[2], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.inOut" }, 2.0)
          .addLabel("tour-3", 2.3)
          .to(panels[2], { autoAlpha: 0, y: -14, duration: 0.3, ease: "power2.inOut" }, 3.1)
          .to(panels[3], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.inOut" }, 3.15)
          .addLabel("tour-4", 3.45)
          .to({}, { duration: 0.55 }, 3.45);

        if (typeof document !== "undefined" && document.fonts?.ready) {
          document.fonts.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        }

        return () => {
          cancelled = true;
          setIsScrubActive(false);
        };
      });

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: reduce)", () => {
        setIsScrubActive(false);
      });
    },
    { scope: sectionRef }
  );

  useGSAP(
    () => {
      if (!isScrubActive) {
        gsap.set(".v2-tour-rail-fill", {
          scaleY: (activeIndex + 1) / TOUR_STEPS.length,
          transformOrigin: "top center",
        });
      }
    },
    { scope: sectionRef, dependencies: [activeIndex, isScrubActive] }
  );

  const handleSelectStep = contextSafe((step: TourStep, index: number) => {
    const st = ScrollTrigger.getById("v2-workspace-tour");
    if (isScrubActive && st) {
      const targetY = st.labelToScroll(step.label);
      if (typeof targetY === "number" && !Number.isNaN(targetY)) {
        window.scrollTo({ top: targetY, behavior: "smooth" });
        return;
      }
    }
    setActiveIndex(index);
  });

  return (
    <section
      id="workspaces"
      ref={sectionRef}
      className="relative scroll-mt-16 bg-[#09090B] text-[#FAFAFA]"
    >
      {/* Desktop Sticky Scroll Runway (zero-jump native CSS sticky + GSAP scrub) */}
      <div
        ref={trackRef}
        className="hidden lg:block motion-safe:lg:h-[320vh] motion-reduce:lg:py-20"
      >
        <div className="relative flex flex-col justify-center motion-safe:sticky motion-safe:top-0 motion-safe:h-screen">
          {/* Subtle Architectural Matrix Dots + Restrained Emerald Ambient Wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255, 255, 255, 0.055) 1px, transparent 1px), radial-gradient(ellipse 52% 46% at 68% 52%, rgba(5, 150, 105, 0.16), transparent 72%)",
              backgroundSize: "24px 24px, 100% 100%",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA]">
                Four institutional workspaces. One verified ledger.
              </h2>
              <p className="mt-2 text-sm text-[#A1A1AA]">
                Every table uses the exact schema and risk tiers inside your Metrica dashboard.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-12 items-center gap-8">
              {/* Left Column: Tabs with Integrated Vertical Scrub Progress Rail */}
              <div className="relative col-span-4 pl-5">
                <div
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-white/15"
                >
                  <div className="v2-tour-rail-fill h-full w-full origin-top rounded-full bg-[#10B981] will-change-transform" />
                </div>

                <div className="space-y-2">
                  {TOUR_STEPS.map((step, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => handleSelectStep(step, index)}
                        aria-current={isActive ? "step" : undefined}
                        className={`group w-full cursor-pointer rounded-xl border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981] ${
                          isActive
                            ? "border-white/15 bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                            : "border-transparent bg-transparent hover:bg-white/[0.03]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`font-mono text-[11px] font-semibold tabular-nums ${
                              isActive ? "text-[#10B981]" : "text-[#9CA3AF]"
                            }`}
                          >
                            0{index + 1}
                          </span>
                          <h3
                            className={`text-sm font-semibold tracking-[-0.015em] ${
                              isActive
                                ? "text-[#FAFAFA]"
                                : "text-[#D4D4D8] group-hover:text-[#FAFAFA]"
                            }`}
                          >
                            {step.title}
                          </h3>
                        </div>
                        <p
                          className={`mt-1.5 text-xs leading-relaxed ${
                            isActive ? "text-[#D4D4D8]" : "text-[#9CA3AF]"
                          }`}
                        >
                          {step.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Standalone Single-Layer Authentic Dashboard Cards Floating on Obsidian */}
              <div className="col-span-8">
                <div className="grid items-center">
                  {TOUR_STEPS.map((step, index) => {
                    const isVisibleFallback = !isScrubActive && index === activeIndex;
                    return (
                      <div
                        key={step.id}
                        className={`v2-tour-panel-${index} [grid-area:1/1] will-change-transform ${
                          isScrubActive
                            ? ""
                            : isVisibleFallback
                              ? "opacity-100 visible"
                              : "pointer-events-none invisible opacity-0"
                        }`}
                      >
                        <WorkspacePanel step={step} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Unpinned Vertical Stack */}
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:hidden">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#FAFAFA]">
          Four institutional workspaces. One verified ledger.
        </h2>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          Every table uses the exact schema and risk tiers inside your Metrica dashboard.
        </p>
        <div className="mt-8 space-y-8">
          {TOUR_STEPS.map((step, index) => (
            <div key={step.id} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#10B981]">
                  0{index + 1}
                </span>
                <h3 className="text-base font-semibold text-[#FAFAFA]">{step.title}</h3>
              </div>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">{step.description}</p>
              <WorkspacePanel step={step} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
