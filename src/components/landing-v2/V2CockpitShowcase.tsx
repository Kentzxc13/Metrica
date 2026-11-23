"use client";

import React, { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MetricaLogo } from "@/components/brand/BrandMarks";
import { RollingNumber } from "./RollingNumber";
import {
  COCKPIT_BREAKDOWN_SERIES,
  COCKPIT_KPI_CARDS,
  COCKPIT_MATRIX_SERIES,
  type BreakdownPeriod,
  type CockpitTimeframe,
} from "./v2Data";

const TIMEFRAMES: ReadonlyArray<CockpitTimeframe> = ["Weekly", "Monthly", "Yearly"];
const BREAKDOWN_PERIODS: ReadonlyArray<BreakdownPeriod> = ["30D", "90D", "YTD"];
const MATRIX_ROWS = 14;

export function V2CockpitShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [timeframe, setTimeframe] = useState<CockpitTimeframe>("Monthly");
  const [breakdownPeriod, setBreakdownPeriod] = useState<BreakdownPeriod>("30D");
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [hoveredNeedle, setHoveredNeedle] = useState<number | null>(null);

  const activeSeries = COCKPIT_MATRIX_SERIES[timeframe];
  const activeBreakdown = COCKPIT_BREAKDOWN_SERIES[breakdownPeriod];

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".v2-cockpit-depth", {
          y: 32,
          scale: 0.97,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 92%",
            end: "top 30%",
            scrub: 0.6,
          },
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
          defaults: { ease: "power3.out" },
        });

        tl.from(".v2-cockpit-heading", { y: 18, autoAlpha: 0, duration: 0.55 })
          .from(
            ".v2-kpi-card",
            { y: 14, autoAlpha: 0, stagger: 0.06, duration: 0.45 },
            "-=0.25"
          )
          .from(
            ".v2-matrix-filled",
            {
              scale: 0.35,
              autoAlpha: 0,
              stagger: { amount: 0.45, from: "start" },
              duration: 0.32,
              ease: "power2.out",
            },
            "-=0.25"
          )
          .from(
            ".v2-needle-seg",
            {
              scaleY: 0,
              transformOrigin: "bottom center",
              stagger: { amount: 0.35, from: "center" },
              duration: 0.55,
              ease: "power3.out",
            },
            "<0.08"
          );
      });
    },
    { scope: sectionRef }
  );

  const handleSelectTimeframe = contextSafe((next: CockpitTimeframe) => {
    if (next === timeframe) return;
    setHoveredCol(null);
    setTimeframe(next);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    requestAnimationFrame(() => {
      gsap.fromTo(
        ".v2-matrix-filled",
        { scale: 0.45, autoAlpha: 0.25 },
        {
          scale: 1,
          autoAlpha: 1,
          stagger: { amount: 0.32, from: "start" },
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
        }
      );
    });
  });

  const handleSelectBreakdown = contextSafe((next: BreakdownPeriod) => {
    if (next === breakdownPeriod) return;
    setHoveredNeedle(null);
    setBreakdownPeriod(next);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    requestAnimationFrame(() => {
      gsap.fromTo(
        ".v2-needle-seg",
        { scaleY: 0.2, transformOrigin: "bottom center" },
        {
          scaleY: 1,
          stagger: { amount: 0.26, from: "center" },
          duration: 0.42,
          ease: "power3.out",
          overwrite: "auto",
        }
      );
    });
  });

  const colsPerLabel = activeSeries.cols.length / activeSeries.monthLabels.length;

  return (
    <section
      id="cockpit"
      ref={sectionRef}
      className="scroll-mt-16 bg-gradient-to-b from-white via-[#F5F6F8] to-[#F5F6F8] pt-10 pb-20 md:pt-14 md:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        {/* Centered Editorial Heading */}
        <div className="v2-cockpit-heading mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-[-0.03em] text-[#09090B] md:text-4xl">
            The live executive cockpit, straight from the event stream.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] md:text-base">
            Hover any matrix column or revenue needle, or switch timeframes—every readout
            behaves identically to your live Metrica dashboard.
          </p>
        </div>

        {/* Authentic Metrica Dashboard Shell Preview */}
        <div className="v2-cockpit-depth mt-10 rounded-3xl border border-[#E4E4E7] bg-[#f3f4f7] p-4 shadow-[0_24px_60px_-24px_rgba(9,9,11,0.12)] will-change-transform md:p-6">
          {/* Minimal Workspace Chrome Strip */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2.5">
              <MetricaLogo className="h-6 w-6" />
              <span className="text-xs font-semibold text-gray-900">CloudNest Inc.</span>
              <span className="text-xs text-gray-400">/</span>
              <span className="text-xs text-gray-500">Executive Overview</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gray-200/80 bg-white px-3 py-1 text-[11px] font-medium text-gray-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
              <span>Stripe Realtime Connected</span>
            </div>
          </div>

          {/* Row 1: Exact 4 Dashboard KPI Cards with Odometer Rolling Digits */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COCKPIT_KPI_CARDS.map((card) => (
              <div
                key={card.id}
                className="v2-kpi-card flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-4 shadow-card will-change-transform"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      {card.label}
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <RollingNumber
                        value={card.value}
                        animateOnScroll
                        className="font-mono text-2xl font-bold tracking-tight text-gray-900"
                      />
                      {card.unit && (
                        <span className="text-xs font-normal text-gray-500">{card.unit}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex h-8 items-end gap-1 pt-1" aria-hidden="true">
                    {card.sparkHeights.map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}px` }}
                        className={`w-1 rounded-full ${
                          i === card.peakIndex
                            ? "bg-gray-900"
                            : i === card.peakIndex - 1
                              ? "bg-gray-400"
                              : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-emerald-600">
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.2"
                      />
                    </svg>
                    <span className="tabular-nums">{card.growth}</span>
                  </div>
                  <span className="font-mono text-[10px] text-gray-400">LIVE</span>
                </div>
              </div>
            ))}
          </div>

          {/* Row 2: Balanced 8/4 Dashboard Charts Split with Interactive Hover Tooltips */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left 8 Columns: Interactive 36x14 Sales Trend Matrix Cell-Block Chart */}
            <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-card lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Sales Trend
                    </span>
                    <div className="mt-1">
                      <RollingNumber
                        value={activeSeries.headline}
                        animateOnScroll
                        className="font-mono text-2xl font-bold tracking-tight text-gray-900"
                      />
                    </div>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Sales Trend granularity"
                    className="inline-flex items-center rounded-xl bg-gray-100 p-1 text-xs"
                  >
                    {TIMEFRAMES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        role="tab"
                        aria-selected={timeframe === t}
                        onClick={() => handleSelectTimeframe(t)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#09090B] ${
                          timeframe === t
                            ? "bg-white font-semibold text-black shadow-xs"
                            : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2.5 font-mono text-[11px] tabular-nums">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 text-gray-900">
                      <span className="h-2 w-2 rounded-full bg-black" aria-hidden="true" />
                      <span>Existing User</span>
                      <RollingNumber
                        value={activeSeries.existingTotal}
                        className="font-semibold text-gray-900"
                      />
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-gray-600">
                      <span className="h-2 w-2 rounded-full bg-[#cbd5e1]" aria-hidden="true" />
                      <span>New User</span>
                      <RollingNumber
                        value={activeSeries.newTotal}
                        className="font-semibold text-gray-900"
                      />
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-500">Hover cells to inspect</span>
                </div>
              </div>

              {/* Dense 36-col x 14-row Interactive Matrix — 100% faithful to /dashboard */}
              <div
                onMouseLeave={() => setHoveredCol(null)}
                className="relative mt-4 select-none border-t border-dashed border-gray-100 pt-4 pb-1"
              >
                {/* Background Scale Ticks & Horizontal Dashed Gridlines matching /dashboard */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-4 bottom-8 flex flex-col justify-between font-mono text-[10px] text-gray-300"
                >
                  {activeSeries.ticks.map((tick, idx) => (
                    <div
                      key={`${tick}-${idx}`}
                      className="flex w-full items-center border-b border-dashed border-gray-100/80 pb-0.5"
                    >
                      <span className="w-7 pr-2 text-right font-mono text-gray-400">{tick}</span>
                      <div className="flex-1 border-b border-dashed border-gray-100/80" />
                    </div>
                  ))}
                </div>

                <div
                  className="relative grid w-full items-end gap-[2.5px] pt-2 pr-2 pl-9"
                  style={{ gridTemplateColumns: "repeat(36, minmax(0, 1fr))" }}
                  role="img"
                  aria-label={`Interactive Sales Trend matrix cell block chart for ${timeframe} view`}
                >
                  {activeSeries.cols.map((col) => {
                    const isHovered = hoveredCol === col.colIndex;
                    return (
                      <div
                        key={col.colIndex}
                        onMouseEnter={() => setHoveredCol(col.colIndex)}
                        className="group relative flex cursor-pointer flex-col items-center py-0.5"
                      >
                        {/* Exact /dashboard Dashed Vertical Guideline */}
                        {isHovered && (
                          <div className="pointer-events-none absolute -top-3 bottom-0 z-10 w-px border-l border-dashed border-gray-400" />
                        )}

                        {/* Exact /dashboard Focal Tracking Dot at Active/New Boundary */}
                        {isHovered && (
                          <div
                            style={{
                              bottom: `calc((${col.activeCells} / ${MATRIX_ROWS}) * 100% - 4px)`,
                            }}
                            className="pointer-events-none absolute z-20 h-2.5 w-2.5 rounded-full bg-black ring-2 ring-white shadow-xs"
                          />
                        )}

                        {/* Exact /dashboard Floating Tooltip Callout */}
                        {isHovered && (
                          <div
                            className={`pointer-events-none absolute bottom-full z-30 mb-3.5 w-max min-w-[185px] select-none rounded-2xl border border-gray-200/90 bg-white/95 p-3.5 text-left shadow-floating backdrop-blur-md transition-all ${
                              col.colIndex <= 6
                                ? "left-0"
                                : col.colIndex >= 29
                                  ? "right-0"
                                  : "left-1/2 -translate-x-1/2"
                            }`}
                          >
                            <div className="mb-2.5 flex items-baseline justify-between gap-3 border-b border-gray-100 pb-2">
                              <div>
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                  Total Users
                                </span>
                                <span className="font-mono text-sm font-bold tracking-tight text-gray-900 tabular-nums">
                                  {col.totalUsersFormatted} Users
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                  Revenue
                                </span>
                                <span className="font-mono text-xs font-bold text-gray-800 tabular-nums">
                                  {col.revenueFormatted}
                                </span>
                              </div>
                            </div>
                            <div className="space-y-1.5 text-[11px]">
                              <div className="flex items-center justify-between gap-4 whitespace-nowrap text-gray-500">
                                <span className="inline-flex items-center gap-2">
                                  <span className="h-2 w-2 rounded-full border border-gray-400 bg-[#cbd5e1]" />
                                  <span className="font-medium text-gray-600">New User</span>
                                </span>
                                <span className="font-mono font-bold text-gray-900 tabular-nums">
                                  {col.newUserFormatted}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-4 whitespace-nowrap text-gray-500">
                                <span className="inline-flex items-center gap-2">
                                  <span className="h-2 w-2 rounded-full bg-black" />
                                  <span className="font-medium text-gray-600">Existing User</span>
                                </span>
                                <span className="font-mono font-bold text-gray-900 tabular-nums">
                                  {col.existingUserFormatted}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex w-full flex-col justify-end gap-[2.5px]">
                          {Array.from({ length: MATRIX_ROWS }).map((_, r) => {
                            const bottomIdx = MATRIX_ROWS - 1 - r;
                            const isActive = bottomIdx < col.activeCells;
                            const isNew =
                              bottomIdx >= col.activeCells &&
                              bottomIdx < col.activeCells + col.newCells;
                            const isFilled = isActive || isNew;

                            return (
                              <div
                                key={r}
                                className="relative aspect-square w-full overflow-hidden rounded-[1.5px] border border-gray-100/70 bg-[#f8fafc]"
                              >
                                {isFilled && (
                                  <div
                                    className={`v2-matrix-filled h-full w-full rounded-[1.5px] transition-colors will-change-transform ${
                                      isActive
                                        ? isHovered
                                          ? "bg-zinc-800"
                                          : "bg-black"
                                        : isHovered
                                          ? "bg-[#94a3b8]"
                                          : "bg-[#cbd5e1]"
                                    }`}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Dashed X-Axis Month Labels (active month underlines on hover like /dashboard) */}
                <div className="mt-2 flex w-full border-t border-dashed border-gray-100/90 pt-1 pr-2 pl-9">
                  {activeSeries.monthLabels.map((lbl, idx) => {
                    const isMonthActive =
                      hoveredCol !== null &&
                      Math.floor(hoveredCol / colsPerLabel) === idx;
                    return (
                      <span
                        key={`${lbl}-${idx}`}
                        className={`flex-1 text-center font-mono text-[10px] uppercase tracking-wider transition-all select-none ${
                          isMonthActive
                            ? "font-bold text-gray-900 underline decoration-2 underline-offset-4"
                            : "font-semibold text-gray-400"
                        }`}
                      >
                        {lbl}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 4 Columns: Interactive 11-Bar Revenue Breakdown Needle Chart */}
            <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-card lg:col-span-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Revenue Breakdown
                  </span>
                  <div
                    role="tablist"
                    aria-label="Revenue Breakdown period"
                    className="inline-flex items-center rounded-lg bg-gray-100 p-0.5 font-mono text-[10px]"
                  >
                    {BREAKDOWN_PERIODS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        role="tab"
                        aria-selected={breakdownPeriod === p}
                        onClick={() => handleSelectBreakdown(p)}
                        className={`cursor-pointer rounded-md px-2 py-0.5 transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#09090B] ${
                          breakdownPeriod === p
                            ? "bg-white font-semibold text-black shadow-xs"
                            : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-1">
                  <RollingNumber
                    value={activeBreakdown.total}
                    animateOnScroll
                    className="font-mono text-2xl font-bold tracking-tight text-gray-900"
                  />
                </div>

                {/* Exact /dashboard Hairline Metadata Strip */}
                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-gray-100 pt-2.5 font-mono text-[11px] tabular-nums">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-gray-900">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-black" aria-hidden="true" />
                    <span className="font-semibold text-gray-700">Base:</span>
                    <RollingNumber value={activeBreakdown.baseTotal} className="text-gray-900" />
                    <span className="text-[10px] text-gray-400">({activeBreakdown.baseShare})</span>
                  </span>
                  <span className="text-gray-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-gray-700">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full border border-gray-300 bg-[#cbd5e1]"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-gray-600">Exp:</span>
                    <RollingNumber value={activeBreakdown.expansionTotal} className="text-gray-800" />
                    <span className="text-[10px] text-gray-400">({activeBreakdown.expansionShare})</span>
                  </span>
                </div>
              </div>

              {/* Grounded Needle Canvas with Exact /dashboard Tip-Anchored Hover Tooltip */}
              <div className="mt-4 flex flex-col justify-end select-none">
                <div className="relative h-[206px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex flex-col justify-between"
                  >
                    {[0, 1, 2, 3, 4].map((g) => (
                      <div key={g} className="flex w-full items-center">
                        <span className="mr-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-300 opacity-70" />
                        <div className="flex-1 border-b border-dashed border-gray-200/70" />
                      </div>
                    ))}
                  </div>

                  <div
                    onMouseLeave={() => setHoveredNeedle(null)}
                    className="relative z-10 flex h-full items-end justify-between px-2 pb-[2px]"
                    role="img"
                    aria-label={`Interactive Revenue Breakdown needle bars for ${breakdownPeriod}`}
                  >
                    {activeBreakdown.bars.map((bar, idx) => {
                      const isHovered = hoveredNeedle === idx;
                      return (
                        <div
                          key={bar.id}
                          onMouseEnter={() => setHoveredNeedle(idx)}
                          className="group flex h-full w-4 cursor-pointer flex-col items-center justify-end py-0.5 select-none"
                        >
                          {/* Inner Needle Stack: anchors floating tooltip right above each bar's tip like /dashboard */}
                          <div className="relative flex flex-col items-center gap-1">
                            {isHovered && (
                              <div
                                className={`pointer-events-none absolute bottom-full z-30 mb-3 min-w-[138px] select-none rounded-2xl border border-gray-200/90 bg-white/95 p-3 text-left shadow-floating backdrop-blur-md transition-all duration-150 ${
                                  idx <= 2
                                    ? "left-0 -translate-x-1"
                                    : idx >= 8
                                      ? "right-0 translate-x-1"
                                      : "left-1/2 -translate-x-1/2"
                                }`}
                              >
                                <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-gray-100 pb-1.5">
                                  <span className="font-mono text-[11px] font-bold tracking-tight text-gray-900">
                                    {bar.date}
                                  </span>
                                  <span className="font-mono text-[10px] font-semibold uppercase text-gray-400">
                                    Telemetry
                                  </span>
                                </div>
                                <div className="space-y-1.5 text-[11px]">
                                  <div className="flex items-center justify-between gap-3 whitespace-nowrap text-gray-500">
                                    <span className="inline-flex items-center gap-1.5">
                                      <span className="h-2 w-2 rounded-full border border-gray-300 bg-[#cbd5e1]" />
                                      <span className="font-medium text-gray-600">Expansion</span>
                                    </span>
                                    <span className="font-mono font-bold text-gray-900 tabular-nums">
                                      {bar.expansion}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-3 whitespace-nowrap text-gray-500">
                                    <span className="inline-flex items-center gap-1.5">
                                      <span className="h-2 w-2 rounded-full bg-black" />
                                      <span className="font-medium text-gray-600">Base MRR</span>
                                    </span>
                                    <span className="font-mono font-bold text-gray-900 tabular-nums">
                                      {bar.base}
                                    </span>
                                  </div>
                                  <div className="mt-1 flex items-center justify-between border-t border-gray-100 pt-1.5 font-mono text-[11px] font-bold text-gray-900 tabular-nums">
                                    <span className="font-medium text-gray-600">Total:</span>
                                    <span className="text-gray-900">{bar.total}</span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Top Segment: Slate Expansion matching /dashboard hover */}
                            <div
                              style={{ height: `${bar.expansionPx}px` }}
                              className={`v2-needle-seg w-1.5 rounded-t-sm transition-colors will-change-transform ${
                                isHovered ? "bg-gray-400" : "bg-[#cbd5e1]"
                              }`}
                            />
                            {/* Bottom Segment: Black Base MRR matching /dashboard hover */}
                            <div
                              style={{ height: `${bar.basePx}px` }}
                              className={`v2-needle-seg w-1.5 rounded-b-sm transition-colors will-change-transform ${
                                isHovered ? "bg-zinc-800" : "bg-black"
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between pt-1.5 font-mono text-[10px] text-gray-400 tabular-nums">
                  <span className="shrink-0">{activeBreakdown.startDate}</span>
                  <div className="mx-3 flex-1 border-b border-dotted border-gray-200" />
                  <span className="shrink-0">{activeBreakdown.endDate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
