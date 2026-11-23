"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import { HERO_KPIS, HERO_NEEDLE_BARS, HERO_TICKER_ROWS } from "./landingData";

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const previewScrollRef = useRef<HTMLDivElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { duration: 0.65, ease: "power3.out" },
        });

        tl.addLabel("badge")
          .from(".hero-badge", { y: 14, autoAlpha: 0, duration: 0.45 }, "badge")
          .addLabel("headline", "badge+=0.06")
          .from(".hero-headline", { y: 18, autoAlpha: 0, duration: 0.55 }, "headline")
          .from(".hero-sub", { y: 14, autoAlpha: 0, duration: 0.5 }, "headline+=0.1")
          .addLabel("cta", "headline+=0.14")
          .from(".hero-cta", { y: 12, autoAlpha: 0, stagger: 0.06, duration: 0.45 }, "cta")
          .addLabel("preview", "badge+=0.12")
          .from(".hero-preview", { y: 20, autoAlpha: 0, duration: 0.65 }, "preview")
          .from(
            ".hero-needle-bar",
            {
              scaleY: 0.15,
              transformOrigin: "bottom center",
              stagger: 0.025,
              duration: 0.5,
              ease: "power2.out",
            },
            "preview+=0.15"
          );
      });

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const container = containerRef.current;
        const card = previewCardRef.current;
        const scrollWrap = previewScrollRef.current;
        if (!container || !card || !scrollWrap) return;

        const xTo = gsap.quickTo(card, "x", { duration: 0.45, ease: "power3.out" });
        const yTo = gsap.quickTo(card, "y", { duration: 0.45, ease: "power3.out" });

        const handleMouseMove = (event: MouseEvent) => {
          const rect = container.getBoundingClientRect();
          const normX = (event.clientX - rect.left) / rect.width - 0.5;
          const normY = (event.clientY - rect.top) / rect.height - 0.5;
          xTo(gsap.utils.clamp(-6, 6, normX * 12));
          yTo(gsap.utils.clamp(-6, 6, normY * 12));
        };

        const handleMouseLeave = () => {
          xTo(0);
          yTo(0);
        };

        container.addEventListener("mousemove", handleMouseMove);
        container.addEventListener("mouseleave", handleMouseLeave);

        gsap.to(scrollWrap, {
          y: -24,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        return () => {
          container.removeEventListener("mousemove", handleMouseMove);
          container.removeEventListener("mouseleave", handleMouseLeave);
        };
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      className="relative overflow-x-clip bg-[#FAFAFA] pt-14 pb-16 md:pt-20 md:pb-24"
    >
      {/* Subtle Architectural 1px Hairline Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E4E4E7 1px, transparent 1px), linear-gradient(to bottom, #E4E4E7 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 25%, #000 50%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 25%, #000 50%, transparent 100%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Editorial Thesis */}
          <div className="lg:col-span-6 lg:pt-4">
            <div className="hero-badge inline-flex items-center gap-2 rounded border border-[#E4E4E7] bg-white px-2.5 py-1">
              <span
                className="h-[5px] w-[5px] rounded-full bg-[#059669]"
                aria-hidden="true"
              />
              <span className="label-caps text-[#52525B]">
                Institutional Portfolio Intelligence
              </span>
            </div>

            <h1
              className="hero-headline mt-6 font-semibold tracking-[-0.03em] text-[#09090B]"
              style={{
                fontSize: "clamp(2.25rem, 4.5vw, 3.75rem)",
                lineHeight: 1.06,
              }}
            >
              Financial precision for modern venture portfolios.
            </h1>

            <p className="hero-sub mt-5 max-w-xl text-base leading-relaxed text-[#52525B] md:text-[17px]">
              Real-time SaaS telemetry, AI deal screening, cap table modeling, and
              immutable ledger governance in a single executive workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="hero-cta inline-flex h-10 items-center gap-2 rounded bg-[#09090B] px-4 text-sm font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                <span>Launch Live Dashboard</span>
                <span aria-hidden="true">→</span>
              </Link>
              <a
                href="#telemetry"
                className="hero-cta inline-flex h-10 items-center gap-2 rounded border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                <span>Inspect Telemetry</span>
                <span aria-hidden="true">↓</span>
              </a>
            </div>

            <div className="hero-cta mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E4E4E7] pt-5 font-mono text-[11px] text-[#52525B]">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#09090B]" aria-hidden="true" />
                Live Stripe webhook parity
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
                Deterministic event replay
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#71717A]" aria-hidden="true" />
                Zero spreadsheet drift
              </span>
            </div>
          </div>

          {/* Right Column: Executive Cockpit Preview */}
          <div ref={previewScrollRef} className="lg:col-span-6 will-change-transform">
            <div className="hero-preview will-change-transform">
              <div
                ref={previewCardRef}
                className="card-shadow rounded-lg border border-[#E4E4E7] bg-white will-change-transform"
              >
              {/* Cockpit Top Bar */}
              <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-[#F4F4F5]/70 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="label-caps text-[#52525B]">
                    PORTFOLIO OVERVIEW · Q4 2026
                  </span>
                </div>
                <span className="badge-sm inline-flex items-center gap-1.5 rounded border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[#059669]">
                  <span className="h-[5px] w-[5px] rounded-full bg-[#059669]" aria-hidden="true" />
                  SYNCED
                </span>
              </div>

              {/* 3 KPI Cells */}
              <div className="grid grid-cols-1 divide-y divide-[#F4F4F5] border-b border-[#E4E4E7] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {HERO_KPIS.map((kpi) => (
                  <div key={kpi.label} className="p-4">
                    <div className="label-caps text-[#71717A]">{kpi.label}</div>
                    <div className="mt-2 flex items-baseline justify-between gap-2 sm:flex-col sm:items-start">
                      <span className="font-mono text-2xl font-semibold tracking-[-0.03em] text-[#09090B] tabular-nums">
                        {kpi.value}
                      </span>
                      <span className="badge-sm inline-flex items-center rounded border border-[#A7F3D0] bg-[#ECFDF5] px-1.5 py-0.5 text-[#059669] tabular-nums">
                        {kpi.delta}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* 12-Bar Revenue Needle Chart */}
              <div className="border-b border-[#E4E4E7] p-4">
                <div className="flex items-center justify-between">
                  <span className="label-caps text-[#71717A]">
                    MONTHLY NET NEW ARR TRAJECTORY
                  </span>
                  <span className="metric-tabular text-[#52525B] tabular-nums">
                    $3.8M → $4.9M / mo
                  </span>
                </div>
                <div
                  className="mt-4 grid h-32 grid-cols-12 items-end gap-2 border-b border-[#F4F4F5] pb-2"
                  role="img"
                  aria-label="Twelve month rising ARR needle chart from January through December"
                >
                  {HERO_NEEDLE_BARS.map((bar) => (
                    <div
                      key={bar.month}
                      className="flex h-full flex-col items-center justify-end gap-1.5"
                    >
                      <div className="flex h-full w-full items-end justify-center">
                        <div
                          className={`hero-needle-bar w-full max-w-[18px] rounded-t-[2px] will-change-transform ${
                            bar.highlight ? "bg-[#059669]" : "bg-[#09090B]"
                          }`}
                          style={{ height: `${bar.heightPct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-1.5 grid grid-cols-12 gap-2 text-center font-mono text-[10px] text-[#71717A]">
                  {HERO_NEEDLE_BARS.map((bar) => (
                    <span key={bar.month}>{bar.month.slice(0, 1)}</span>
                  ))}
                </div>
              </div>

              {/* Portfolio Ticker Strip */}
              <div className="divide-y divide-[#F4F4F5]">
                <div className="grid grid-cols-12 bg-[#F4F4F5]/60 px-4 py-2">
                  <span className="label-caps col-span-6 text-[#52525B] sm:col-span-5">ENTITY</span>
                  <span className="label-caps col-span-3 text-right text-[#52525B]">ARR</span>
                  <span className="label-caps hidden sm:block sm:col-span-2 text-right text-[#52525B]">NDR</span>
                  <span className="label-caps col-span-3 text-right text-[#52525B] sm:col-span-2">STATE</span>
                </div>
                {HERO_TICKER_ROWS.map((row) => (
                  <div
                    key={row.company}
                    className="grid grid-cols-12 items-center px-4 py-2.5 text-xs"
                  >
                    <div className="col-span-6 flex flex-col sm:col-span-5">
                      <span className="font-medium text-[#09090B]">{row.company}</span>
                      <span className="font-mono text-[10px] text-[#71717A]">
                        {row.sector}
                        <span className="sm:hidden"> · NDR {row.ndr}</span>
                      </span>
                    </div>
                    <span className="metric-tabular col-span-3 text-right text-[#09090B] tabular-nums">
                      {row.arr}
                    </span>
                    <span className="metric-tabular hidden sm:block sm:col-span-2 text-right text-[#52525B] tabular-nums">
                      {row.ndr}
                    </span>
                    <div className="col-span-3 flex justify-end sm:col-span-2">
                      <span
                        className={`badge-sm inline-flex items-center gap-1 rounded border px-1.5 py-0.5 ${
                          row.status === "Healthy"
                            ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]"
                            : "border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]"
                        }`}
                      >
                        <span
                          className={`h-[5px] w-[5px] rounded-full ${
                            row.status === "Healthy" ? "bg-[#059669]" : "bg-[#D97706]"
                          }`}
                          aria-hidden="true"
                        />
                        {row.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
