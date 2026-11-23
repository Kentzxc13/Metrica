"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  ORBITAL_BADGES,
  ORBITAL_NAV_LINKS,
  ORBITAL_STACK_CARDS,
  ORBITAL_TRUST_LOGOS,
  type IntegrationIconId,
  type OrbitalStackCard,
} from "./orbitalData";

function IntegrationGlyph({ id }: { id: IntegrationIconId }) {
  switch (id) {
    case "stripe":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            d="M13.6 9.2c-1.8-.6-2.5-1.1-2.5-1.9 0-.7.6-1.2 1.7-1.2 1.4 0 2.7.5 3.6 1l.6-2.7c-.9-.5-2.3-.9-4.1-.9-3 0-5 1.6-5 4 0 2.5 1.8 3.6 4.1 4.4 1.7.6 2.3 1.1 2.3 2 0 .8-.7 1.3-2 1.3-1.5 0-3.1-.6-4.2-1.3l-.6 2.8c1.1.7 2.8 1.2 4.7 1.2 3.3 0 5.4-1.6 5.4-4.2 0-2.4-1.6-3.6-4-4.5Z"
            fill="#635BFF"
          />
        </svg>
      );
    case "carta":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" fill="none" stroke="#09090B" strokeWidth="2.4" />
          <path d="M15.8 9.2a4.4 4.4 0 1 0 0 5.6" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "quickbooks":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#059669" />
          <path
            d="M9.4 9.2a2.8 2.8 0 1 0 0 5.6h.8V8.5h1.5v7.8m2.9-7.1a2.8 2.8 0 1 1 0 5.6h-.8v2.2h-1.5V9.2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "netsuite":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect x="4.5" y="5.5" width="4.5" height="13" rx="1" fill="#09090B" />
          <rect x="15" y="5.5" width="4.5" height="13" rx="1" fill="#09090B" />
          <path d="M7.5 6.5L16.5 17.5" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "plaid":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <g fill="none" stroke="#09090B" strokeWidth="1.75" strokeLinejoin="round">
            <rect x="5" y="5" width="5.5" height="5.5" rx="1" />
            <rect x="13.5" y="5" width="5.5" height="5.5" rx="1" stroke="#059669" />
            <rect x="5" y="13.5" width="5.5" height="5.5" rx="1" stroke="#059669" />
            <rect x="13.5" y="13.5" width="5.5" height="5.5" rx="1" />
          </g>
        </svg>
      );
    case "snowflake":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <g stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round">
            <path d="M12 4v16M4 12h16M6.4 6.4l11.2 11.2M17.6 6.4L6.4 17.6" />
          </g>
          <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="1.6" />
        </svg>
      );
    case "linear":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="#18181B" />
          <path d="M6.5 14.5l3 3M7.5 10.5l6 6M10.5 7.5l6 6" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "slack":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect x="10" y="4.5" width="2.6" height="6.2" rx="1.3" fill="#059669" />
          <rect x="13.4" y="10" width="6.2" height="2.6" rx="1.3" fill="#D97706" />
          <rect x="11.4" y="13.3" width="2.6" height="6.2" rx="1.3" fill="#E11D48" />
          <rect x="4.5" y="11.4" width="6.2" height="2.6" rx="1.3" fill="#0EA5E9" />
        </svg>
      );
  }
}

function CardCellVisual({ card }: { card: OrbitalStackCard }) {
  if (card.kind === "matrix" && card.matrixCols) {
    return (
      <div
        className="flex shrink-0 items-end gap-[2.5px] rounded-md border border-[#F4F4F5] bg-[#FAFAFA] p-1.5"
        aria-label="Miniature Metrica Sales Trend matrix cell block chart"
      >
        {card.matrixCols.map((col, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-[2px]">
            {Array.from({ length: 5 }).map((_, rowIdx) => {
              const bottomIdx = 4 - rowIdx;
              const isActive = bottomIdx < col.active;
              const isAdded =
                bottomIdx >= col.active && bottomIdx < col.active + col.added;
              const isFilled = isActive || isAdded;
              return (
                <span
                  key={rowIdx}
                  className={`orbital-matrix-cell block h-[6px] w-[6px] rounded-[1.5px] ${
                    isActive
                      ? "bg-[#09090B]"
                      : isAdded
                        ? "bg-[#059669]"
                        : "bg-[#f8fafc] border border-[#E4E4E7]/80"
                  }`}
                  data-filled={isFilled ? "true" : "false"}
                />
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  if (card.kind === "screening") {
    const filledCount = card.convictionCells ?? 9;
    return (
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="font-mono text-[10px] font-semibold text-[#059669] tabular-nums">
          STRONG FIT
        </span>
        <div className="flex items-center gap-[2.5px]">
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className={`block h-[10px] w-[6px] rounded-[1.5px] ${
                i < filledCount
                  ? i >= 7
                    ? "bg-[#059669]"
                    : "bg-[#09090B]"
                  : "border border-[#E4E4E7] bg-[#f8fafc]"
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <span className="font-mono text-[10px] font-medium text-[#52525B] tabular-nums">
        {card.parityHash}
      </span>
      <div className="flex items-center gap-[2.5px]">
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className="block h-[8px] w-[8px] rounded-[1.5px] bg-[#059669]"
            style={{ opacity: 0.4 + i * 0.12 }}
          />
        ))}
      </div>
    </div>
  );
}

const SLOT_TRANSFORMS = [
  { y: 0, scale: 1, autoAlpha: 1, zIndex: 30 },
  { y: 50, scale: 0.94, autoAlpha: 0.92, zIndex: 20 },
  { y: 94, scale: 0.88, autoAlpha: 0.72, zIndex: 10 },
] as const;

export function OrbitalHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeCard, setActiveCard] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Respect prefers-reduced-motion for auto-cycling timer
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Auto-cycle the 3-card telemetry cascade unless hovered or reduced-motion
  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setActiveCard((prev) => (prev + 1) % ORBITAL_STACK_CARDS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [isPaused, prefersReducedMotion]);

  // Entrance timeline, rotating emerald arcs, and dual-depth quickTo badge parallax
  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { duration: 0.6, ease: "power3.out" },
        });

        tl.addLabel("rings")
          .from(
            ".orbital-rings-svg",
            { scale: 0.93, autoAlpha: 0, duration: 0.85, transformOrigin: "50% 50%" },
            "rings"
          )
          .from(".orbital-nav", { y: -12, autoAlpha: 0, duration: 0.5 }, "rings+=0.04")
          .addLabel("copy", "rings+=0.08")
          .from(".orbital-proof", { y: 12, autoAlpha: 0, duration: 0.45 }, "copy")
          .from(".orbital-headline", { y: 18, autoAlpha: 0, duration: 0.55 }, "copy+=0.06")
          .from(".orbital-sub", { y: 14, autoAlpha: 0, duration: 0.5 }, "copy+=0.14")
          .from(
            ".orbital-cta",
            { y: 12, autoAlpha: 0, stagger: 0.07, duration: 0.45 },
            "copy+=0.2"
          )
          .from(
            ".orbital-badge",
            {
              scale: 0.72,
              autoAlpha: 0,
              stagger: { amount: 0.35, from: "edges" },
              duration: 0.55,
              ease: "back.out(1.4)",
            },
            "copy+=0.12"
          )
          .from(".orbital-stack-wrap", { y: 20, autoAlpha: 0, duration: 0.6 }, "copy+=0.24")
          .from(".orbital-trust", { y: 10, autoAlpha: 0, duration: 0.45 }, "copy+=0.36");

        // Continuous emerald orbital arcs rotating smoothly around center
        gsap.to(".orbital-arc-1", {
          rotation: 360,
          svgOrigin: "600 340",
          duration: 34,
          repeat: -1,
          ease: "none",
        });
        gsap.to(".orbital-arc-2", {
          rotation: -360,
          svgOrigin: "600 340",
          duration: 46,
          repeat: -1,
          ease: "none",
        });
        gsap.to(".orbital-arc-3", {
          rotation: 360,
          svgOrigin: "600 340",
          duration: 58,
          repeat: -1,
          ease: "none",
        });
      });

      // Desktop-only dual-depth quickTo pointer parallax on orbital icon nodes
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const root = containerRef.current;
        if (!root) return;

        const outerX = gsap.quickTo(".orbital-badge-outer", "x", {
          duration: 0.55,
          ease: "power3.out",
        });
        const outerY = gsap.quickTo(".orbital-badge-outer", "y", {
          duration: 0.55,
          ease: "power3.out",
        });
        const innerX = gsap.quickTo(".orbital-badge-inner", "x", {
          duration: 0.65,
          ease: "power3.out",
        });
        const innerY = gsap.quickTo(".orbital-badge-inner", "y", {
          duration: 0.65,
          ease: "power3.out",
        });

        const handleMouseMove = (event: MouseEvent) => {
          const rect = root.getBoundingClientRect();
          const normX = (event.clientX - rect.left) / rect.width - 0.5;
          const normY = (event.clientY - rect.top) / rect.height - 0.5;
          outerX(gsap.utils.clamp(-10, 10, normX * 20));
          outerY(gsap.utils.clamp(-10, 10, normY * 20));
          innerX(gsap.utils.clamp(-5, 5, normX * 10));
          innerY(gsap.utils.clamp(-5, 5, normY * 10));
        };

        const handleMouseLeave = () => {
          outerX(0);
          outerY(0);
          innerX(0);
          innerY(0);
        };

        root.addEventListener("mousemove", handleMouseMove);
        root.addEventListener("mouseleave", handleMouseLeave);

        return () => {
          root.removeEventListener("mousemove", handleMouseMove);
          root.removeEventListener("mouseleave", handleMouseLeave);
        };
      });
    },
    { scope: containerRef }
  );

  // Animate 3-card cascade slot transitions when activeCard updates
  useGSAP(
    () => {
      const duration = prefersReducedMotion ? 0 : 0.55;
      ORBITAL_STACK_CARDS.forEach((card, index) => {
        const slot = (index - activeCard + ORBITAL_STACK_CARDS.length) % ORBITAL_STACK_CARDS.length;
        const target = SLOT_TRANSFORMS[slot];
        gsap.to(`.orbital-card-${index}`, {
          y: target.y,
          scale: target.scale,
          autoAlpha: target.autoAlpha,
          zIndex: target.zIndex,
          duration,
          ease: "power3.out",
          overwrite: "auto",
        });
      });

      if (!prefersReducedMotion && activeCard === 0) {
        gsap.fromTo(
          ".orbital-matrix-cell[data-filled='true']",
          { scale: 0.45, opacity: 0.35 },
          {
            scale: 1,
            opacity: 1,
            stagger: 0.014,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto",
          }
        );
      }
    },
    { scope: containerRef, dependencies: [activeCard, prefersReducedMotion] }
  );

  const handleAdvanceCard = contextSafe((nextIndex?: number) => {
    setActiveCard((prev) =>
      typeof nextIndex === "number"
        ? nextIndex
        : (prev + 1) % ORBITAL_STACK_CARDS.length
    );
  });

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-white text-[#09090B]"
    >
      {/* Concentric Orbital Rings Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[720px] max-w-[1360px]"
      >
        <svg
          viewBox="0 0 1200 720"
          fill="none"
          className="orbital-rings-svg h-full w-full will-change-transform"
          preserveAspectRatio="xMidYMin slice"
        >
          <defs>
            <radialGradient id="orbitalMaskGrad" cx="50%" cy="46%" r="52%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="72%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
            <mask id="orbitalFadeMask">
              <rect width="1200" height="720" fill="url(#orbitalMaskGrad)" />
            </mask>
          </defs>

          <g mask="url(#orbitalFadeMask)">
            {/* Base Hairline Concentric Circles */}
            <circle cx="600" cy="340" r="220" stroke="#E4E4E7" strokeWidth="1" />
            <circle cx="600" cy="340" r="305" stroke="#E4E4E7" strokeWidth="1" />
            <circle cx="600" cy="340" r="395" stroke="#E4E4E7" strokeWidth="1" />
            <circle cx="600" cy="340" r="485" stroke="#E4E4E7" strokeWidth="1" />
            <circle cx="600" cy="340" r="575" stroke="#F4F4F5" strokeWidth="1" />

            {/* Traveling Emerald Accent Arcs */}
            <g className="orbital-arc-1">
              <circle
                cx="600"
                cy="340"
                r="305"
                stroke="#059669"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="110 1820"
                strokeOpacity="0.7"
              />
            </g>
            <g className="orbital-arc-2">
              <circle
                cx="600"
                cy="340"
                r="395"
                stroke="#10B981"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="140 2350"
                strokeOpacity="0.6"
              />
            </g>
            <g className="orbital-arc-3">
              <circle
                cx="600"
                cy="340"
                r="485"
                stroke="#059669"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeDasharray="95 2960"
                strokeOpacity="0.45"
              />
            </g>
          </g>
        </svg>

        {/* 8 Floating Circular Integration Icon Nodes (md+) */}
        <div className="hidden md:block">
          {ORBITAL_BADGES.map((badge) => (
            <div
              key={badge.id}
              style={{
                top: `${badge.topPct}%`,
                [badge.side]: `${badge.offsetPct}%`,
              }}
              className={`orbital-badge absolute flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#E4E4E7]/90 bg-white shadow-[0_8px_24px_rgba(9,9,11,0.06)] will-change-transform ${
                badge.ring === "outer" ? "orbital-badge-outer" : "orbital-badge-inner"
              }`}
              title={badge.name}
            >
              <IntegrationGlyph id={badge.id} />
            </div>
          ))}
        </div>
      </div>

      {/* Floating Pill Navbar */}
      <header className="relative z-30 px-4 pt-5 md:px-6">
        <div className="orbital-nav mx-auto flex h-14 max-w-5xl items-center justify-between rounded-2xl border border-[#E4E4E7] bg-white/95 px-3.5 shadow-[0_2px_12px_rgba(9,9,11,0.04)] backdrop-blur-sm md:px-5">
          {/* Brand Lockup */}
          <Link
            href="/v2"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#09090B] font-mono text-xs font-bold text-white"
              aria-hidden="true"
            >
              M
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#09090B]">
              Metrica
            </span>
          </Link>

          {/* Center Module Links */}
          <nav aria-label="Metrica modules" className="hidden items-center gap-6 lg:flex">
            {ORBITAL_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1.5 rounded text-[13px] font-medium text-[#52525B] transition-colors hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="rounded border border-[#A7F3D0] bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.06em] text-[#059669]">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Right Pill Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/integrations"
              className="hidden h-9 items-center rounded-full border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] sm:inline-flex"
            >
              Integrations
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              <span>Open Dashboard</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Centered Hero Editorial Core + 3-Card Matrix Cascade */}
      <main className="relative z-20 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center px-4 pt-12 pb-10 text-center md:pt-16">
        {/* Top Proof Row */}
        <div className="orbital-proof flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#52525B]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2 w-2 rounded-full bg-[#059669]" aria-hidden="true" />
            <span className="font-mono font-semibold text-[#09090B] tabular-nums">99.98%</span>
            <span>Webhook Parity</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <svg className="h-3.5 w-3.5 text-[#059669]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.447a1 1 0 00-1.176 0l-3.368 2.447c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
            </svg>
            <span className="font-mono font-semibold text-[#09090B] tabular-nums">4.9</span>
            <span>Partner Rating</span>
          </span>
        </div>

        {/* Display Headline */}
        <h1
          className="orbital-headline mt-5 max-w-2xl font-semibold tracking-[-0.035em] text-[#09090B]"
          style={{
            fontSize: "clamp(2.4rem, 5.2vw, 4rem)",
            lineHeight: 1.07,
          }}
        >
          Portfolio intelligence
          <br />
          that stays in sync.
        </h1>

        {/* Subheadline */}
        <p className="orbital-sub mt-5 max-w-lg text-sm leading-relaxed text-[#52525B] md:text-[15px]">
          From real-time Stripe ARR to AI deal screening and cap table dilution, track
          every venture metric in one verified workspace.
        </p>

        {/* Dual Pill CTAs */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="orbital-cta inline-flex h-11 items-center gap-2 rounded-full bg-[#09090B] px-6 text-sm font-medium text-white shadow-[0_6px_20px_rgba(9,9,11,0.16)] transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <span>Launch Live Dashboard</span>
          </Link>
          <Link
            href="/ai-screening"
            className="orbital-cta inline-flex h-11 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-6 text-sm font-medium text-[#09090B] shadow-[0_2px_8px_rgba(9,9,11,0.04)] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <span>Explore AI Screening</span>
          </Link>
        </div>

        {/* 3-Card Floating Metrica Matrix Telemetry Cascade */}
        <div
          className="orbital-stack-wrap relative mt-10 w-full max-w-[440px] pb-28 sm:pb-28"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Soft Emerald Radial Aura behind the card stack */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-12 -top-6 -bottom-10 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse 68% 60% at 50% 56%, rgba(16, 185, 129, 0.17) 0%, rgba(5, 150, 105, 0.06) 46%, rgba(255, 255, 255, 0) 76%)",
            }}
          />

          {/* Stacked Cards Container */}
          <div className="relative mx-auto h-[92px] w-full">
            {ORBITAL_STACK_CARDS.map((card, index) => {
              const initialSlot =
                (index - activeCard + ORBITAL_STACK_CARDS.length) % ORBITAL_STACK_CARDS.length;
              const isFront = initialSlot === 0;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleAdvanceCard()}
                  aria-label={`${card.entity} ${card.actionText} ${card.highlight}. Click to view next live event.`}
                  className={`orbital-card-${index} absolute inset-x-0 top-0 flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-white px-4 py-3.5 text-left shadow-[0_12px_32px_rgba(9,9,11,0.07)] transition-colors will-change-transform hover:border-[#D4D4D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] ${
                    isFront ? "cursor-pointer" : "cursor-pointer"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                        card.avatarTone === "emerald"
                          ? "border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]"
                          : card.avatarTone === "slate"
                            ? "border border-[#E4E4E7] bg-[#F4F4F5] text-[#09090B]"
                            : "bg-[#09090B] text-white"
                      }`}
                    >
                      {card.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-1.5 text-[13px] leading-snug text-[#52525B]">
                        <span className="font-semibold text-[#09090B]">{card.entity}</span>
                        <span>{card.actionText}</span>
                        <span className="font-mono text-xs font-semibold text-[#059669] tabular-nums">
                          {card.highlight}
                        </span>
                      </div>
                      <div className="mt-1 truncate font-mono text-[11px] text-[#71717A] tabular-nums">
                        {card.meta}
                      </div>
                    </div>
                  </div>

                  <CardCellVisual card={card} />
                </button>
              );
            })}
          </div>

          {/* Interactive Cycle Dots */}
          <div
            className="relative z-30 mt-[124px] flex items-center justify-center gap-2"
            role="tablist"
            aria-label="Select live portfolio event card"
          >
            {ORBITAL_STACK_CARDS.map((card, index) => (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={activeCard === index}
                aria-label={`Show ${card.entity} telemetry card`}
                onClick={() => handleAdvanceCard(index)}
                className={`h-1.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] ${
                  activeCard === index
                    ? "w-5 bg-[#09090B]"
                    : "w-1.5 bg-[#D4D4D8] hover:bg-[#A1A1AA]"
                }`}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Bottom Monochrome Venture Stack Trust Bar */}
      <footer className="orbital-trust relative z-20 mx-auto w-full max-w-6xl px-4 pt-2 pb-10 text-center md:px-6">
        <p className="text-xs font-medium text-[#71717A]">
          Unifying telemetry across the modern venture stack
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 md:gap-x-11">
          {ORBITAL_TRUST_LOGOS.map((brand) => (
            <span
              key={brand}
              className="select-none text-[15px] font-semibold tracking-[-0.02em] text-[#71717A]/80 transition-colors hover:text-[#09090B]"
            >
              {brand}
            </span>
          ))}
        </div>
      </footer>
    </div>
  );
}
