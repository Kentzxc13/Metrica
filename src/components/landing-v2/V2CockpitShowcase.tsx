"use client";

import React, { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MetricaLogo } from "@/components/brand/BrandMarks";
import {
  COCKPIT_KPI_CARDS,
  COCKPIT_MATRIX_SERIES,
  COCKPIT_NEEDLE_BARS,
  type CockpitTimeframe,
} from "./v2Data";

const TIMEFRAMES: ReadonlyArray<CockpitTimeframe> = ["Weekly", "Monthly", "Yearly"];
const MATRIX_ROWS = 14;

export function V2CockpitShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [timeframe, setTimeframe] = useState<CockpitTimeframe>("Monthly");
  const activeSeries = COCKPIT_MATRIX_SERIES[timeframe];

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Gentle depth-settle transition bridging Hero -> Cockpit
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

  return (
    <section
      id="cockpit"
      ref={sectionRef}
      className="scroll-mt-16 bg-gradient-to-b from-white via-[#F5F6F8] to-[#F5F6F8] pt-10 pb-20 md:pt-14 md:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        {/* Centered Editorial Heading (zero redundant button) */}
        <div className="v2-cockpit-heading mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-[-0.03em] text-[#09090B] md:text-4xl">
            The live executive cockpit, straight from the event stream.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] md:text-base">
            Inspect revenue velocity with dense matrix cell blocks and dual-segment MRR
            needles—identical to what your partners see inside Metrica.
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

          {/* Row 1: Exact 4 Dashboard KPI Cards */}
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
                      <span className="font-mono text-2xl font-bold tracking-tight text-gray-900 tabular-nums">
                        {card.value}
                      </span>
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

          {/* Row 2: Balanced 8/4 Dashboard Charts Split (compact micro-cell density + grounded needles) */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left 8 Columns: Dense 36x14 Sales Trend Matrix Cell-Block Chart */}
            <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-card lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Sales Trend
                    </span>
                    <div className="mt-1 font-mono text-2xl font-bold tracking-tight text-gray-900 tabular-nums">
                      {activeSeries.headline}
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
                      <strong className="font-semibold">{activeSeries.existingTotal}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-gray-600">
                      <span className="h-2 w-2 rounded-full bg-[#cbd5e1]" aria-hidden="true" />
                      <span>New User</span>
                      <strong className="font-semibold text-gray-900">
                        {activeSeries.newTotal}
                      </strong>
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-500">36-interval matrix</span>
                </div>
              </div>

              {/* Dense 36-col x 14-row Micro-Cell Matrix (exact /dashboard proportions) */}
              <div className="mt-4">
                <div
                  className="grid gap-[2.5px]"
                  style={{ gridTemplateColumns: "repeat(36, minmax(0, 1fr))" }}
                  role="img"
                  aria-label={`Sales Trend matrix cell block chart for ${timeframe} view`}
                >
                  {activeSeries.cols.map((col, colIdx) => (
                    <div key={colIdx} className="flex flex-col gap-[2.5px]">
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
                            className="aspect-square w-full rounded-[1.5px] border border-gray-100/80 bg-[#f8fafc]"
                          >
                            {isFilled && (
                              <div
                                className={`v2-matrix-filled h-full w-full rounded-[1.5px] will-change-transform ${
                                  isActive ? "bg-black" : "bg-[#cbd5e1]"
                                }`}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div className="mt-2.5 flex w-full border-t border-dashed border-gray-200/90 pt-1.5">
                  {activeSeries.monthLabels.map((lbl, idx) => (
                    <span
                      key={`${lbl}-${idx}`}
                      className="flex-1 text-center font-mono text-[10px] font-semibold uppercase tracking-wider text-gray-500"
                    >
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 4 Columns: Grounded 11-Bar Dual-Segment Needle Chart */}
            <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-card lg:col-span-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Revenue Breakdown
                  </span>
                  <span className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-[10px] font-medium text-gray-600">
                    Last 30 Days
                  </span>
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tracking-tight text-gray-900 tabular-nums">
                  $228.4k
                </div>
                <div className="mt-3 flex items-center gap-4 border-t border-gray-100 pt-2.5 font-mono text-[11px] tabular-nums">
                  <span className="inline-flex items-center gap-1.5 text-gray-900">
                    <span className="h-2 w-2 rounded-full bg-black" aria-hidden="true" />
                    Base MRR <span className="text-gray-500">(65%)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-gray-600">
                    <span className="h-2 w-2 rounded-full bg-[#cbd5e1]" aria-hidden="true" />
                    Expansion <span className="text-gray-500">(35%)</span>
                  </span>
                </div>
              </div>

              {/* Fixed-height grounded needle canvas matching left matrix height */}
              <div className="mt-4 flex flex-col justify-end">
                <div className="relative h-[206px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex flex-col justify-between"
                  >
                    {[0, 1, 2, 3, 4].map((g) => (
                      <div key={g} className="flex w-full items-center">
                        <span className="mr-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-300 opacity-75" />
                        <div className="flex-1 border-b border-dashed border-gray-200/80" />
                      </div>
                    ))}
                  </div>

                  <div
                    className="relative z-10 flex h-full items-end justify-between px-3 pb-[2px]"
                    role="img"
                    aria-label="Eleven dual-segment revenue breakdown needle bars"
                  >
                    {COCKPIT_NEEDLE_BARS.map((bar) => (
                      <div
                        key={bar.id}
                        title={`${bar.date}: ${bar.total}`}
                        className="flex flex-col items-center gap-[2px]"
                      >
                        <div
                          style={{ height: `${bar.expansionPx}px` }}
                          className="v2-needle-seg w-1.5 rounded-t-sm bg-[#cbd5e1] will-change-transform"
                        />
                        <div
                          style={{ height: `${bar.basePx}px` }}
                          className="v2-needle-seg w-1.5 rounded-b-sm bg-black will-change-transform"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between pt-1.5 font-mono text-[10px] text-gray-500 tabular-nums">
                  <span className="shrink-0">1 JAN</span>
                  <div className="mx-3 flex-1 border-b border-dotted border-gray-300" />
                  <span className="shrink-0">30 JAN 2025</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
