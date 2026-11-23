"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  ORBITAL_BADGES,
  ORBITAL_NAV_LINKS,
  ORBITAL_RINGS,
  ORBITAL_STACK_CARDS,
  ORBITAL_TRUST_LOGOS,
  type OrbitalBadge,
  type OrbitalStackCard,
  type VentureLogoId,
} from "./orbitalData";

function polarPosition(radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const x = Math.round((radius + radius * Math.cos(rad)) * 100) / 100;
  const y = Math.round((radius + radius * Math.sin(rad)) * 100) / 100;
  return { x, y };
}

function VentureLogoMark({ id }: { id: VentureLogoId }) {
  switch (id) {
    case "yc":
      return (
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <rect x="2" y="2" width="24" height="24" rx="4" fill="#F26522" />
          <path
            d="M9.4 8.2h2.3l2.3 5.2 2.3-5.2h2.3l-3.6 7.4v4.2h-2v-4.2l-3.6-7.4Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "stripe":
      return (
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <rect x="2" y="2" width="24" height="24" rx="6" fill="#635BFF" />
          <path
            d="M14.7 12.1c-1.5-.5-2.1-.9-2.1-1.6 0-.6.5-1 1.4-1 1.2 0 2.3.4 3.1.9l.5-2.3c-.8-.4-2-.8-3.5-.8-2.6 0-4.3 1.3-4.3 3.4 0 2.1 1.5 3.1 3.5 3.8 1.4.5 2 .9 2 1.7 0 .7-.6 1.1-1.7 1.1-1.3 0-2.6-.5-3.6-1.1l-.5 2.4c1 .6 2.4 1 4 1 2.8 0 4.6-1.4 4.6-3.6 0-2.1-1.4-3.1-3.4-3.9Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "sequoia":
      return (
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <path
            d="M14 3.5L7.5 11.2h3.4L6.2 17.5h4.2L5.5 22.8h17l-4.9-5.3h4.2l-4.7-6.3h3.4L14 3.5Z"
            fill="#006B54"
          />
          <rect x="12.7" y="21.5" width="2.6" height="3.2" rx="0.6" fill="#006B54" />
        </svg>
      );
    case "a16z":
      return (
        <span
          className="font-sans text-[11px] font-extrabold tracking-[-0.06em] text-[#09090B]"
          aria-hidden="true"
        >
          a16z
        </span>
      );
    case "carta":
      return (
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <circle cx="14" cy="14" r="9.5" fill="none" stroke="#09090B" strokeWidth="2.4" />
          <path
            d="M18.3 10.6a5.4 5.4 0 1 0 0 6.8"
            fill="none"
            stroke="#059669"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "mercury":
      return (
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <circle cx="14" cy="14" r="5" fill="#5B61F6" />
          <ellipse
            cx="14"
            cy="14"
            rx="11"
            ry="4.2"
            transform="rotate(-28 14 14)"
            fill="none"
            stroke="#09090B"
            strokeWidth="1.8"
          />
          <circle cx="22" cy="9.5" r="1.6" fill="#059669" />
        </svg>
      );
    case "openai":
      return (
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <g fill="none" stroke="#09090B" strokeWidth="1.75" strokeLinejoin="round">
            <polygon points="14,4.5 22.2,9.25 22.2,18.75 14,23.5 5.8,18.75 5.8,9.25" />
            <polygon points="14,8.6 18.7,11.3 18.7,16.7 14,19.4 9.3,16.7 9.3,11.3" />
            <path d="M14 4.5v4.1M22.2 9.25l-3.5 2.05M22.2 18.75l-3.5-2.05M14 23.5v-4.1M5.8 18.75l3.5-2.05M5.8 9.25l3.5 2.05" />
          </g>
        </svg>
      );
    case "notion":
      return (
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="20"
            height="20"
            rx="4"
            fill="#FFFFFF"
            stroke="#09090B"
            strokeWidth="2"
          />
          <path
            d="M9.6 19.2V8.8h2.2l4.8 6.8V8.8h2v10.4h-2.1l-4.9-6.9v6.9h-2Z"
            fill="#09090B"
          />
        </svg>
      );
  }
}

function CardCellVisual({ card }: { card: OrbitalStackCard }) {
  if (card.kind === "matrix" && card.matrixCols) {
    return (
      <div
        className="flex shrink-0 items-end gap-[2.5px] rounded-md border border-[#E4E4E7]/80 bg-[#FAFAFA] p-1.5"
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
                  className={`orbital-matrix-cell block h-[5.5px] w-[5.5px] rounded-[1.5px] ${
                    isActive
                      ? "bg-[#09090B]"
                      : isAdded
                        ? "bg-[#059669]"
                        : "border border-[#E4E4E7]/80 bg-[#f8fafc]"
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
              className={`block h-[9px] w-[5.5px] rounded-[1.5px] ${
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

function OrbitalBadgeNode({
  badge,
  radius,
  uprightClass,
}: {
  badge: OrbitalBadge;
  radius: number;
  uprightClass: string;
}) {
  const { x, y } = polarPosition(radius, badge.angleDeg);
  return (
    <div
      style={{ left: `${x}px`, top: `${y}px` }}
      className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
    >
      <div className="orbital-badge will-change-transform">
        <div
          className={`${uprightClass} group flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#E4E4E7] bg-white shadow-[0_8px_22px_-4px_rgba(9,9,11,0.09)] transition-transform duration-200 hover:scale-110 will-change-transform`}
          title={badge.name}
          aria-label={badge.name}
        >
          <VentureLogoMark id={badge.id} />
        </div>
      </div>
    </div>
  );
}

const SLOT_TRANSFORMS = [
  { y: 0, scale: 1, autoAlpha: 1, zIndex: 30 },
  { y: 56, scale: 0.94, autoAlpha: 0.9, zIndex: 20 },
  { y: 104, scale: 0.88, autoAlpha: 0.68, zIndex: 10 },
] as const;

export function OrbitalHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeCard, setActiveCard] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setActiveCard((prev) => (prev + 1) % ORBITAL_STACK_CARDS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [isPaused, prefersReducedMotion]);

  const innerBadges = ORBITAL_BADGES.filter((b) => b.ring === "inner");
  const outerBadges = ORBITAL_BADGES.filter((b) => b.ring === "outer");

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { duration: 0.6, ease: "power3.out" },
        });

        tl.addLabel("rings")
          .from(".orbital-stage-shell", { scale: 0.94, autoAlpha: 0, duration: 0.8 }, "rings")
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
          .from(".orbital-stack-wrap", { y: 18, autoAlpha: 0, duration: 0.6 }, "copy+=0.24")
          .from(".orbital-trust", { y: 10, autoAlpha: 0, duration: 0.45 }, "copy+=0.34");

        // Continuous counter-balanced orbital rotation:
        // Tracks rotate smoothly while logo medallions counter-rotate at the exact
        // inverse speed so every logo stays locked to the orbital line AND 100% upright.
        const innerDuration = 58;
        const outerDuration = 78;

        gsap.to(".orbit-track-inner", {
          rotation: 360,
          duration: innerDuration,
          repeat: -1,
          ease: "none",
        });
        gsap.to(".orbit-badge-upright-inner", {
          rotation: -360,
          duration: innerDuration,
          repeat: -1,
          ease: "none",
        });

        gsap.to(".orbit-track-outer", {
          rotation: -360,
          duration: outerDuration,
          repeat: -1,
          ease: "none",
        });
        gsap.to(".orbit-badge-upright-outer", {
          rotation: 360,
          duration: outerDuration,
          repeat: -1,
          ease: "none",
        });
      });
    },
    { scope: containerRef }
  );

  useGSAP(
    () => {
      const duration = prefersReducedMotion ? 0 : 0.55;
      ORBITAL_STACK_CARDS.forEach((card, index) => {
        const slot =
          (index - activeCard + ORBITAL_STACK_CARDS.length) % ORBITAL_STACK_CARDS.length;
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

  const innerDiameter = ORBITAL_RINGS.innerRadius * 2;
  const outerDiameter = ORBITAL_RINGS.outerRadius * 2;
  const guideInnerDiameter = ORBITAL_RINGS.guideInnerRadius * 2;
  const guideOuterDiameter = ORBITAL_RINGS.guideOuterRadius * 2;

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-white text-[#09090B]"
    >
      {/* True Geometric Concentric Orbital System (md+) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[680px] overflow-x-clip md:block"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, #000 15%, #000 82%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, #000 15%, #000 82%, transparent 100%)",
        }}
      >
        <div className="orbital-stage-shell relative mx-auto h-full w-full md:scale-[0.8] lg:scale-[0.95] xl:scale-100 will-change-transform">
          {/* Guide Ring 1 (Innermost Decorative) */}
          <div
            style={{ width: `${guideInnerDiameter}px`, height: `${guideInnerDiameter}px` }}
            className="absolute top-[330px] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E4E4E7]/85"
          />

          {/* Guide Ring 4 (Outermost Decorative) */}
          <div
            style={{ width: `${guideOuterDiameter}px`, height: `${guideOuterDiameter}px` }}
            className="absolute top-[330px] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E4E4E7]/60"
          />

          {/* Inner Rotating Orbit Track (R = 310px, clockwise) */}
          <div
            style={{ width: `${innerDiameter}px`, height: `${innerDiameter}px` }}
            className="absolute top-[330px] left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="orbit-track-inner relative h-full w-full rounded-full border border-[#D4D4D8]/90 will-change-transform">
              {/* Synchronized Emerald Accent Arcs on exact R = 310px circle */}
              <svg
                viewBox={`0 0 ${innerDiameter} ${innerDiameter}`}
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
              >
                <circle
                  cx={ORBITAL_RINGS.innerRadius}
                  cy={ORBITAL_RINGS.innerRadius}
                  r={ORBITAL_RINGS.innerRadius - 0.5}
                  stroke="#059669"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeDasharray="110 865 95 880"
                  strokeOpacity="0.72"
                />
              </svg>

              {innerBadges.map((badge) => (
                <OrbitalBadgeNode
                  key={badge.id}
                  badge={badge}
                  radius={ORBITAL_RINGS.innerRadius}
                  uprightClass="orbit-badge-upright-inner"
                />
              ))}
            </div>
          </div>

          {/* Outer Rotating Orbit Track (R = 435px, counter-clockwise) */}
          <div
            style={{ width: `${outerDiameter}px`, height: `${outerDiameter}px` }}
            className="absolute top-[330px] left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="orbit-track-outer relative h-full w-full rounded-full border border-[#D4D4D8]/80 will-change-transform">
              {/* Synchronized Emerald Accent Arcs on exact R = 435px circle */}
              <svg
                viewBox={`0 0 ${outerDiameter} ${outerDiameter}`}
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
              >
                <circle
                  cx={ORBITAL_RINGS.outerRadius}
                  cy={ORBITAL_RINGS.outerRadius}
                  r={ORBITAL_RINGS.outerRadius - 0.5}
                  stroke="#10B981"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="140 1230 120 1245"
                  strokeOpacity="0.6"
                />
              </svg>

              {outerBadges.map((badge) => (
                <OrbitalBadgeNode
                  key={badge.id}
                  badge={badge}
                  radius={ORBITAL_RINGS.outerRadius}
                  uprightClass="orbit-badge-upright-outer"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Pill Navbar */}
      <header className="relative z-30 px-4 pt-4 md:px-6">
        <div className="orbital-nav mx-auto flex h-14 max-w-5xl items-center justify-between rounded-2xl border border-[#E4E4E7] bg-white/95 px-3.5 shadow-[0_2px_12px_rgba(9,9,11,0.04)] backdrop-blur-sm md:px-5">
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
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#09090B]">
              Metrica
            </span>
          </Link>

          <nav aria-label="Metrica modules" className="hidden items-center gap-6 lg:flex">
            {ORBITAL_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1.5 rounded text-[13px] font-medium text-[#52525B] transition-colors hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="rounded border border-[#A7F3D0] bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#059669]">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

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
      <main className="relative z-20 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 pt-8 pb-6 text-center md:pt-10">
        {/* Soft Center Radial Veil so Headline Remains Immaculate Over Rotating Orbits */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-2 bottom-24 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 64% 62% at 50% 42%, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.84) 55%, rgba(255, 255, 255, 0) 100%)",
          }}
        />

        {/* Top Proof Strip */}
        <div className="orbital-proof flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#52525B]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2 w-2 rounded-full bg-[#059669]" aria-hidden="true" />
            <span className="font-mono font-semibold text-[#09090B] tabular-nums">99.98%</span>
            <span>Webhook Parity</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <svg
              className="h-3.5 w-3.5 text-[#059669]"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.447a1 1 0 00-1.176 0l-3.368 2.447c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
            </svg>
            <span className="font-mono font-semibold text-[#09090B] tabular-nums">4.9</span>
            <span>Partner Rating</span>
          </span>
        </div>

        {/* Display Headline */}
        <h1
          className="orbital-headline mt-4 max-w-2xl font-semibold tracking-[-0.03em] text-[#09090B]"
          style={{
            fontSize: "clamp(2.35rem, 4.9vw, 3.85rem)",
            lineHeight: 1.07,
          }}
        >
          Portfolio intelligence
          <br />
          that stays in sync.
        </h1>

        {/* Subheadline */}
        <p className="orbital-sub mt-4 max-w-lg text-sm leading-relaxed text-[#52525B]">
          From real-time Stripe ARR to AI deal screening and cap table dilution, track
          every venture metric in one verified workspace.
        </p>

        {/* Dual Pill CTAs */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="orbital-cta inline-flex h-11 items-center gap-2 rounded-full bg-[#09090B] px-6 text-sm font-medium text-white shadow-[0_6px_18px_-4px_rgba(9,9,11,0.28)] transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <span>Launch Live Dashboard</span>
          </Link>
          <Link
            href="/ai-screening"
            className="orbital-cta inline-flex h-11 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-6 text-sm font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <span>Explore AI Screening</span>
          </Link>
        </div>

        {/* 3-Card Floating Metrica Matrix Telemetry Cascade */}
        <div
          className="orbital-stack-wrap relative mt-8 w-full max-w-[468px] pb-4"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Soft Emerald Radial Aura behind the card stack */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-12 -top-6 -bottom-6 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse 68% 60% at 50% 56%, rgba(5, 150, 105, 0.14) 0%, rgba(5, 150, 105, 0.05) 48%, rgba(255, 255, 255, 0) 76%)",
            }}
          />

          {/* Stacked Cards Container */}
          <div className="relative mx-auto h-[78px] w-full">
            {ORBITAL_STACK_CARDS.map((card, index) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleAdvanceCard()}
                aria-label={`${card.entity} ${card.actionText} ${card.highlight}. Click to view next live event.`}
                className={`orbital-card-${index} absolute inset-x-0 top-0 flex h-[78px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-white px-4 text-left shadow-[0_12px_28px_-6px_rgba(9,9,11,0.09)] transition-colors will-change-transform hover:border-[#D4D4D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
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
                    <div className="flex items-center gap-1.5 text-[13px] leading-none">
                      <span className="truncate font-semibold text-[#09090B]">
                        {card.entity}
                      </span>
                      <span className="hidden shrink-0 text-[#52525B] sm:inline">
                        {card.actionText}
                      </span>
                      <span className="shrink-0 rounded border border-[#A7F3D0] bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#059669] tabular-nums">
                        {card.highlight}
                      </span>
                    </div>
                    <div className="mt-1.5 truncate font-mono text-[11px] text-[#52525B] tabular-nums">
                      {card.meta}
                    </div>
                  </div>
                </div>

                <CardCellVisual card={card} />
              </button>
            ))}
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

      {/* Bottom Monochrome Venture Ecosystem Trust Bar */}
      <footer className="orbital-trust relative z-20 mx-auto w-full max-w-6xl px-4 pt-2 pb-7 text-center md:px-6">
        <p className="text-xs font-medium text-[#52525B]">
          Built for modern venture firms &amp; high-growth finance teams
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 md:gap-x-10">
          {ORBITAL_TRUST_LOGOS.map((brand) => (
            <span
              key={brand.name}
              className={`select-none text-[#71717A] transition-colors hover:text-[#09090B] ${brand.styleClass}`}
            >
              {brand.name}
            </span>
          ))}
        </div>
      </footer>
    </div>
  );
}
