"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  CHAPTER_VISUAL_DATA,
  TELEMETRY_CHAPTERS,
  type TelemetryChapter,
  type TelemetryVisualKind,
} from "./landingData";

function ChapterVisual({ kind }: { kind: TelemetryVisualKind }) {
  if (kind === "telemetry") {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] pb-4">
          <div>
            <div className="label-caps text-[#A1A1AA]">NET NEW ARR WATERFALL</div>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-semibold tracking-[-0.03em] text-[#FAFAFA] tabular-nums">
                $48.2M
              </span>
              <span className="badge-sm rounded border border-[#065F46] bg-[#064E3B]/50 px-1.5 py-0.5 text-[#10B981] tabular-nums">
                +28.4% YoY ↑
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="label-caps text-[#A1A1AA]">RUNWAY MEDIAN</div>
            <div className="mt-1 font-mono text-sm font-medium text-[#FAFAFA] tabular-nums">
              26.4 months
            </div>
          </div>
        </div>

        {/* 12-Bar Dark Needle Trajectory */}
        <div
          className="grid h-36 grid-cols-12 items-end gap-2 border-b border-[#27272A] pb-3"
          role="img"
          aria-label="Dark mode telemetry ARR bar series"
        >
          {CHAPTER_VISUAL_DATA.telemetryBars.map((heightPct, idx) => (
            <div key={idx} className="flex h-full items-end justify-center">
              <div
                className={`w-full max-w-[20px] rounded-t-[2px] ${
                  idx >= 9 ? "bg-[#10B981]" : "bg-[#3F3F46]"
                }`}
                style={{ height: `${heightPct}%` }}
              />
            </div>
          ))}
        </div>

        {/* Cohort Retention Matrix */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="label-caps text-[#A1A1AA]">COHORT RETENTION MATRIX (M1–M6)</span>
            <span className="font-mono text-[11px] text-[#10B981] tabular-nums">
              94.8% median logo retention
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {CHAPTER_VISUAL_DATA.cohortGrid.map((val, i) => (
              <div
                key={i}
                className={`flex h-7 items-center justify-center rounded-[3px] border border-[#27272A] font-mono text-[11px] tabular-nums ${
                  val >= 97
                    ? "bg-[#10B981]/25 text-[#6EE7B7]"
                    : val >= 94
                      ? "bg-[#10B981]/15 text-[#A7F3D0]"
                      : "bg-[#18181B] text-[#A1A1AA]"
                }`}
              >
                {val}%
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === "screening") {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] pb-4">
          <div>
            <div className="label-caps text-[#A1A1AA]">AUTOMATED THESIS FIT SCORE</div>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-mono text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA] tabular-nums">
                {CHAPTER_VISUAL_DATA.screeningScore}
                <span className="text-base font-normal text-[#A1A1AA]"> / 100</span>
              </span>
              <span className="badge-sm rounded border border-[#065F46] bg-[#064E3B]/50 px-1.5 py-0.5 text-[#10B981]">
                {CHAPTER_VISUAL_DATA.screeningVerdict}
              </span>
            </div>
          </div>
          <span className="badge-sm rounded border border-[#27272A] bg-[#18181B] px-2 py-1 text-[#A1A1AA]">
            SERIES B · B2B INFRA
          </span>
        </div>

        {/* Confidence Meters */}
        <div className="space-y-3.5">
          {CHAPTER_VISUAL_DATA.screeningMetrics.map((metric) => (
            <div key={metric.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#FAFAFA]">{metric.label}</span>
                <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
                  <span className="text-[#A1A1AA]">{metric.note}</span>
                  <span className="text-[#10B981]">{metric.score}%</span>
                </div>
              </div>
              <div className="h-2 w-full rounded-[2px] bg-[#18181B]">
                <div
                  className="h-full rounded-[2px] bg-[#10B981]"
                  style={{ width: `${metric.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Extracted Caution Flag */}
        <div className="rounded border border-[#78350F] bg-[#451A03]/35 p-3.5">
          <div className="flex items-center gap-2">
            <span className="h-[5px] w-[5px] rounded-full bg-[#D97706]" aria-hidden="true" />
            <span className="label-caps text-[#FBBF24]">EXTRACTED DILIGENCE PROBE</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#E4E4E7]">
            {CHAPTER_VISUAL_DATA.screeningFlag}
          </p>
        </div>
      </div>
    );
  }

  if (kind === "captable") {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] pb-4">
          <div>
            <div className="label-caps text-[#A1A1AA]">FULLY DILUTED OWNERSHIP</div>
            <div className="mt-1 font-mono text-2xl font-semibold tracking-[-0.03em] text-[#FAFAFA] tabular-nums">
              14,250,000{" "}
              <span className="text-xs font-normal text-[#A1A1AA]">shares</span>
            </div>
          </div>
          <span className="badge-sm rounded border border-[#78350F] bg-[#451A03]/40 px-2 py-1 text-[#FBBF24] tabular-nums">
            {CHAPTER_VISUAL_DATA.capTableRoundDelta}
          </span>
        </div>

        {/* Stacked Equity Bar */}
        <div>
          <div className="flex h-5 w-full gap-0.5 rounded-[3px] bg-[#18181B] p-0.5">
            {CHAPTER_VISUAL_DATA.capTableSlices.map((slice) => (
              <div
                key={slice.holder}
                className={`h-full rounded-[2px] ${slice.toneClass}`}
                style={{ width: `${slice.pct}%` }}
                title={`${slice.holder}: ${slice.pct}%`}
              />
            ))}
          </div>
        </div>

        {/* Ownership Table */}
        <div className="divide-y divide-[#27272A] rounded border border-[#27272A]">
          <div className="grid grid-cols-12 bg-[#18181B] px-3 py-2">
            <span className="label-caps col-span-6 text-[#A1A1AA]">STAKEHOLDER CLASS</span>
            <span className="label-caps col-span-3 text-right text-[#A1A1AA]">CURRENT</span>
            <span className="label-caps col-span-3 text-right text-[#A1A1AA]">POST-B</span>
          </div>
          {CHAPTER_VISUAL_DATA.capTableSlices.map((slice) => (
            <div key={slice.holder} className="grid grid-cols-12 items-center px-3 py-2.5 text-xs">
              <div className="col-span-6 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-[2px] ${slice.toneClass}`} aria-hidden="true" />
                <span className="font-medium text-[#FAFAFA]">{slice.holder}</span>
              </div>
              <span className="metric-tabular col-span-3 text-right text-[#FAFAFA] tabular-nums">
                {slice.pct.toFixed(1)}%
              </span>
              <span className="metric-tabular col-span-3 text-right text-[#A1A1AA] tabular-nums">
                {slice.postSeriesBPct.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] pb-4">
        <div>
          <div className="label-caps text-[#A1A1AA]">IMMUTABLE EVENT STREAM</div>
          <div className="mt-1 font-mono text-sm font-medium text-[#FAFAFA] tabular-nums">
            100% Stripe Webhook & Board Commitment Parity
          </div>
        </div>
        <span className="badge-sm inline-flex items-center gap-1.5 rounded border border-[#065F46] bg-[#064E3B]/50 px-2 py-0.5 text-[#10B981]">
          <span className="h-[5px] w-[5px] rounded-full bg-[#10B981]" aria-hidden="true" />
          SHA-256 VERIFIED
        </span>
      </div>

      <div className="divide-y divide-[#27272A] rounded border border-[#27272A]">
        {CHAPTER_VISUAL_DATA.ledgerEvents.map((ev) => (
          <div
            key={ev.id}
            className="flex flex-col gap-1.5 px-3 py-3 font-mono text-xs tabular-nums sm:grid sm:grid-cols-12 sm:items-center sm:gap-2"
          >
            <div className="flex items-center justify-between sm:contents">
              <span className="text-[#A1A1AA] sm:col-span-2">{ev.id}</span>
              <span className="text-[#10B981] sm:order-3 sm:col-span-3 sm:text-right">
                {ev.amount}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 sm:contents">
              <span className="truncate text-[#FAFAFA] sm:order-2 sm:col-span-4">
                {ev.eventType}
              </span>
              <div className="flex justify-end sm:order-4 sm:col-span-3">
                <span
                  className={`badge-sm rounded border px-1.5 py-0.5 ${
                    ev.status === "VERIFIED"
                      ? "border-[#065F46] bg-[#064E3B]/50 text-[#10B981]"
                      : "border-[#27272A] bg-[#18181B] text-[#E4E4E7]"
                  }`}
                >
                  {ev.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] text-[#A1A1AA] tabular-nums">
        <span>Deterministic replay window: 38ms avg</span>
        <span>0 orphaned invoices</span>
      </div>
    </div>
  );
}

export function PinnedTelemetryStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPinnedActive, setIsPinnedActive] = useState<boolean>(false);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const triggerEl = pinContainerRef.current;
        if (!triggerEl) return;

        setIsPinnedActive(true);

        const panels = TELEMETRY_CHAPTERS.map((_, i) => `.stage-panel-${i}`);
        gsap.set(panels[0], { autoAlpha: 1, y: 0 });
        gsap.set(panels.slice(1), { autoAlpha: 0, y: 16 });
        gsap.set(".stage-progress-fill", { scaleX: 0, transformOrigin: "left center" });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: "pinned-telemetry-stage",
            trigger: triggerEl,
            pin: true,
            start: "top top",
            end: "+=260%",
            scrub: 0.6,
            anticipatePin: 1,
            onUpdate: (self) => {
              const nextIndex = Math.min(
                TELEMETRY_CHAPTERS.length - 1,
                Math.floor(self.progress * TELEMETRY_CHAPTERS.length)
              );
              setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
            },
          },
        });

        tl.addLabel("chapter-1", 0)
          .to(panels[0], { autoAlpha: 0, y: -14, duration: 0.3, ease: "power2.inOut" }, 0.8)
          .to(panels[1], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.inOut" }, 0.85)
          .addLabel("chapter-2", 1.15)
          .to(panels[1], { autoAlpha: 0, y: -14, duration: 0.3, ease: "power2.inOut" }, 1.95)
          .to(panels[2], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.inOut" }, 2.0)
          .addLabel("chapter-3", 2.3)
          .to(panels[2], { autoAlpha: 0, y: -14, duration: 0.3, ease: "power2.inOut" }, 3.1)
          .to(panels[3], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.inOut" }, 3.15)
          .addLabel("chapter-4", 3.45)
          .to({}, { duration: 0.55 }, 3.45)
          .to(".stage-progress-fill", { scaleX: 1, ease: "none", duration: 4.0 }, 0);

        return () => {
          setIsPinnedActive(false);
        };
      });

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: reduce)", () => {
        setIsPinnedActive(false);
      });
    },
    { scope: sectionRef }
  );

  const handleSelectChapter = contextSafe((chapter: TelemetryChapter, index: number) => {
    const scrollTrigger = ScrollTrigger.getById("pinned-telemetry-stage");
    if (isPinnedActive && scrollTrigger) {
      const targetY = scrollTrigger.labelToScroll(chapter.label);
      if (typeof targetY === "number" && !Number.isNaN(targetY)) {
        window.scrollTo({ top: targetY + 4, behavior: "smooth" });
        return;
      }
    }
    setActiveIndex(index);
  });

  const activeChapter = TELEMETRY_CHAPTERS[activeIndex] ?? TELEMETRY_CHAPTERS[0];

  return (
    <section
      id="telemetry"
      ref={sectionRef}
      className="bg-[#09090B] text-[#FAFAFA] scroll-mt-14"
    >
      {/* Desktop Pinned Stage (lg+) */}
      <div
        ref={pinContainerRef}
        className="hidden lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:pt-20 lg:pb-10"
      >
        <div className="mx-auto w-full max-w-7xl px-8">
          {/* Header Row */}
          <div className="flex items-end justify-between border-b border-[#27272A] pb-6">
            <div>
              <span className="label-caps text-[#10B981]">01 — CORE TELEMETRY</span>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA]">
                Four engines. Zero spreadsheet drift.
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-[2px] w-32 bg-[#27272A]">
                <div
                  className="stage-progress-fill h-full bg-[#10B981] will-change-transform"
                  style={
                    isPinnedActive
                      ? undefined
                      : {
                          transform: `scaleX(${(activeIndex + 1) / TELEMETRY_CHAPTERS.length})`,
                          transformOrigin: "left center",
                        }
                  }
                />
              </div>
              <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                {activeChapter.index} / 0{TELEMETRY_CHAPTERS.length}
              </span>
            </div>
          </div>

          {/* 40/60 Split Stage */}
          <div className="mt-8 grid grid-cols-12 items-start gap-8">
            {/* Left Column: Narrative Chapters */}
            <div className="col-span-5 space-y-2.5">
              {TELEMETRY_CHAPTERS.map((chapter, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => handleSelectChapter(chapter, index)}
                    aria-current={isActive ? "step" : undefined}
                    className={`w-full rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981] ${
                      isActive
                        ? "border-[#3F3F46] bg-[#111113]"
                        : "border-[#18181B] bg-transparent hover:border-[#27272A] hover:bg-[#111113]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[11px] font-semibold tracking-[0.06em] tabular-nums ${
                          isActive ? "text-[#10B981]" : "text-[#A1A1AA]"
                        }`}
                      >
                        {chapter.index}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]">
                        {chapter.href}
                      </span>
                    </div>
                    <h3
                      className={`mt-1.5 text-base font-semibold tracking-[-0.015em] ${
                        isActive ? "text-[#FAFAFA]" : "text-[#D4D4D8]"
                      }`}
                    >
                      {chapter.title}
                    </h3>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        isActive ? "text-[#E4E4E7]" : "text-[#A1A1AA]"
                      }`}
                    >
                      {chapter.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Anchored Terminal Frame */}
            <div className="col-span-7">
              <div className="rounded-lg border border-[#27272A] bg-[#111113]">
                {/* Terminal Chrome Bar */}
                <div className="flex items-center justify-between border-b border-[#27272A] bg-[#18181B]/70 px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-[6px] w-[6px] rounded-full bg-[#10B981]"
                      aria-hidden="true"
                    />
                    <span className="label-caps text-[#E4E4E7]">{activeChapter.code}</span>
                  </div>
                  <Link
                    href={activeChapter.href}
                    className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-[#FAFAFA] transition-colors hover:border-[#3F3F46] hover:bg-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
                  >
                    <span>Open module</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>

                {/* Cross-Faded Panel Viewport (CSS Grid stack auto-sizes to tallest panel) */}
                <div className="grid p-6">
                  {TELEMETRY_CHAPTERS.map((chapter, index) => {
                    const isVisibleFallback = !isPinnedActive && index === activeIndex;
                    return (
                      <div
                        key={chapter.id}
                        className={`stage-panel-${index} [grid-area:1/1] will-change-transform ${
                          isPinnedActive
                            ? ""
                            : isVisibleFallback
                              ? "opacity-100 visible"
                              : "pointer-events-none invisible opacity-0"
                        }`}
                      >
                        <ChapterVisual kind={chapter.visualKind} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Unpinned Vertical Stack (< 1024px) */}
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:hidden">
        <div className="border-b border-[#27272A] pb-5">
          <span className="label-caps text-[#10B981]">01 — CORE TELEMETRY</span>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#FAFAFA]">
            Four engines. Zero spreadsheet drift.
          </h2>
        </div>

        <div className="mt-8 space-y-6">
          {TELEMETRY_CHAPTERS.map((chapter) => (
            <article
              key={chapter.id}
              className="rounded-lg border border-[#27272A] bg-[#111113]"
            >
              <div className="flex items-center justify-between border-b border-[#27272A] bg-[#18181B]/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#10B981] tabular-nums">
                    {chapter.index}
                  </span>
                  <span className="label-caps text-[#E4E4E7]">{chapter.code}</span>
                </div>
                <Link
                  href={chapter.href}
                  className="inline-flex items-center gap-1 rounded border border-[#27272A] bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
                >
                  <span>Open</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="p-4 md:p-5">
                <h3 className="text-base font-semibold text-[#FAFAFA]">{chapter.title}</h3>
                <p className="mt-1 mb-5 text-xs leading-relaxed text-[#A1A1AA]">
                  {chapter.description}
                </p>
                <ChapterVisual kind={chapter.visualKind} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
