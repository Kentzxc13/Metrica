"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  AcquiredFlowLogo,
  CloudNestLogo,
  MetricaLogo,
} from "@/components/brand/BrandMarks";
import {
  ORBITAL_BADGES,
  ORBITAL_NAV_LINKS,
  ORBITAL_RINGS,
  ORBITAL_STACK_CARDS,
  ORBITAL_TRUST_LOGOS,
  type MockupCompanyLogoKind,
  type OrbitalBadge,
  type OrbitalStackCard,
} from "./orbitalData";

function polarPosition(radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const x = Math.round((radius + radius * Math.cos(rad)) * 100) / 100;
  const y = Math.round((radius + radius * Math.sin(rad)) * 100) / 100;
  return { x, y };
}

function MockupCompanyAvatar({ kind }: { kind: MockupCompanyLogoKind }) {
  if (kind === "cloudnest") {
    return <CloudNestLogo className="h-9 w-9 shrink-0" />;
  }
  if (kind === "acquiredflow") {
    return <AcquiredFlowLogo className="h-9 w-9 shrink-0" />;
  }
  return <MetricaLogo className="h-9 w-9 shrink-0 rounded-full" />;
}

function CardCellVisual({ card }: { card: OrbitalStackCard }) {
  if (card.kind === "matrix" && card.matrixCols) {
    return (
      <div
        className="flex shrink-0 items-end gap-[3px]"
        aria-label="Miniature Metrica Sales Trend matrix cell block"
      >
        {card.matrixCols.map((col, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-[2.5px]">
            {Array.from({ length: 4 }).map((_, rowIdx) => {
              const bottomIdx = 3 - rowIdx;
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
                        : "bg-[#F4F4F5]"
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
    const filledCount = card.convictionCells ?? 4;
    return (
      <div className="flex shrink-0 items-center gap-[3px]" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={`block h-[14px] w-[6px] rounded-[1.5px] ${
              i < filledCount
                ? i === filledCount - 1
                  ? "bg-[#059669]"
                  : "bg-[#09090B]"
                : "bg-[#F4F4F5]"
            }`}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <span
          key={i}
          className="block h-[8px] w-[8px] rounded-[1.5px] bg-[#059669]"
          style={{ opacity: 0.45 + i * 0.18 }}
        />
      ))}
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
  const isOuter = badge.ring === "outer";
  return (
    <div
      style={{ left: `${x}px`, top: `${y}px` }}
      className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
    >
      <div className="orbital-badge will-change-transform">
        <div
          className={`${uprightClass} flex items-center justify-center rounded-full border border-[#E4E4E7] bg-white shadow-[0_10px_28px_-6px_rgba(9,9,11,0.1)] transition-transform duration-200 hover:scale-110 will-change-transform ${
            isOuter ? "h-[66px] w-[66px]" : "h-[62px] w-[62px]"
          }`}
          title={badge.name}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={badge.logoSrc}
            alt={badge.name}
            className={`${badge.sizeClass ?? "h-7 w-7"} object-contain select-none`}
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}

const SLOT_TRANSFORMS = [
  { y: 0, scale: 1, autoAlpha: 1, zIndex: 30 },
  { y: 66, scale: 0.94, autoAlpha: 0.88, zIndex: 20 },
  { y: 124, scale: 0.88, autoAlpha: 0.62, zIndex: 10 },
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

        const innerDuration = 60;
        const outerDuration = 82;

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
          transformOrigin: "50% 0%",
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
            stagger: 0.018,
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

  const WAVE_CLIP_HIDDEN = "polygon(0% 0%, 0% 0%, -18% 100%, 0% 100%)";
  const WAVE_CLIP_VISIBLE = "polygon(0% 0%, 118% 0%, 100% 100%, 0% 100%)";

  const handleLogoEnter = contextSafe((index: number) => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    gsap.to(`.trust-logo-color-${index}`, {
      clipPath: WAVE_CLIP_VISIBLE,
      duration: reduced ? 0 : 0.46,
      ease: "power2.out",
      overwrite: "auto",
    });

    if (!reduced) {
      gsap.to(`.trust-logo-item-${index}`, {
        scale: 1.18,
        y: -2,
        duration: 0.32,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  });

  const handleLogoLeave = contextSafe((index: number) => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    gsap.to(`.trust-logo-color-${index}`, {
      clipPath: WAVE_CLIP_HIDDEN,
      duration: reduced ? 0 : 0.32,
      ease: "power2.inOut",
      overwrite: "auto",
    });

    gsap.to(`.trust-logo-item-${index}`, {
      scale: 1,
      y: 0,
      duration: reduced ? 0 : 0.28,
      ease: "power2.out",
      overwrite: "auto",
    });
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
        className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[720px] overflow-x-clip md:block"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, #000 14%, #000 80%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, #000 14%, #000 80%, transparent 100%)",
        }}
      >
        <div className="orbital-stage-shell relative mx-auto h-full w-full md:scale-[0.76] lg:scale-[0.92] xl:scale-100 will-change-transform">
          {/* Guide Ring 1 (Innermost Decorative) */}
          <div
            style={{ width: `${guideInnerDiameter}px`, height: `${guideInnerDiameter}px` }}
            className="absolute top-[345px] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E4E4E7]/80"
          />

          {/* Guide Ring 4 (Outermost Decorative) */}
          <div
            style={{ width: `${guideOuterDiameter}px`, height: `${guideOuterDiameter}px` }}
            className="absolute top-[345px] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E4E4E7]/55"
          />

          {/* Inner Rotating Orbit Track (R = 345px, clockwise) */}
          <div
            style={{ width: `${innerDiameter}px`, height: `${innerDiameter}px` }}
            className="absolute top-[345px] left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="orbit-track-inner relative h-full w-full rounded-full border border-[#D4D4D8]/90 will-change-transform">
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
                  strokeDasharray="120 960 105 980"
                  strokeOpacity="0.7"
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

          {/* Outer Rotating Orbit Track (R = 475px, counter-clockwise) */}
          <div
            style={{ width: `${outerDiameter}px`, height: `${outerDiameter}px` }}
            className="absolute top-[345px] left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="orbit-track-outer relative h-full w-full rounded-full border border-[#D4D4D8]/80 will-change-transform">
              <svg
                viewBox={`0 0 ${outerDiameter} ${outerDiameter}`}
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
              >
                <circle
                  cx={ORBITAL_RINGS.outerRadius}
                  cy={ORBITAL_RINGS.outerRadius}
                  r={ORBITAL_RINGS.outerRadius - 0.5}
                  stroke="#059669"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="145 1340 125 1365"
                  strokeOpacity="0.55"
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

      {/* Auth-Ready Floating Pill Navbar */}
      <header className="relative z-30 px-4 pt-4 md:px-6">
        <div className="orbital-nav mx-auto flex h-14 max-w-5xl items-center justify-between rounded-2xl border border-[#E4E4E7] bg-white/95 px-3.5 shadow-[0_2px_12px_rgba(9,9,11,0.04)] backdrop-blur-sm md:px-5">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <MetricaLogo className="h-7 w-7 shrink-0" />
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#09090B]">
              Metrica
            </span>
          </Link>

          <nav aria-label="Landing sections" className="hidden items-center gap-7 md:flex">
            {ORBITAL_NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  const target = document.querySelector(item.href);
                  if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                      behavior: prefersReducedMotion ? "auto" : "smooth",
                    });
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded text-[13px] font-medium text-[#52525B] transition-colors hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="rounded border border-[#A7F3D0] bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#059669]">
                    {item.badge}
                  </span>
                )}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              <span>Get Started</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Centered Hero Editorial Core + Distilled 3-Card Cascade */}
      <section className="relative z-20 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 pt-7 pb-5 text-center md:pt-9">
        {/* Soft Center Radial Veil protecting both headline and card stack */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bottom-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 68% 74% at 50% 50%, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.9) 56%, rgba(255, 255, 255, 0) 100%)",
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

        {/* Distilled 3-Card Stepped Cascade with Bespoke Company Logos */}
        <div
          className="orbital-stack-wrap relative mt-7 w-full max-w-[440px]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Soft Emerald Radial Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-12 -top-4 -bottom-4 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse 68% 58% at 50% 58%, rgba(5, 150, 105, 0.14) 0%, rgba(5, 150, 105, 0.04) 50%, rgba(255, 255, 255, 0) 78%)",
            }}
          />

          {/* Stepped Cards Container */}
          <div className="relative mx-auto h-[76px] w-full">
            {ORBITAL_STACK_CARDS.map((card, index) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleAdvanceCard()}
                aria-label={`${card.entity} ${card.actionText} ${card.highlight}. Click to view next live event.`}
                className={`orbital-card-${index} absolute inset-x-0 top-0 flex h-[76px] w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[#E4E4E7]/90 bg-white px-5 text-left shadow-[0_10px_28px_-8px_rgba(9,9,11,0.09)] transition-colors will-change-transform hover:border-[#D4D4D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <MockupCompanyAvatar kind={card.logoKind} />
                  <div className="min-w-0">
                    <div className="truncate text-sm leading-snug text-[#52525B]">
                      <span className="font-semibold text-[#09090B]">{card.entity}</span>{" "}
                      <span>{card.actionText}</span>{" "}
                      <span className="font-semibold text-[#09090B] tabular-nums">
                        {card.highlight}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-[#71717A] tabular-nums">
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
            className="relative z-30 mt-[136px] flex items-center justify-center gap-2"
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
      </section>

      {/* Bottom Monochrome Trust Logo Bar with GSAP Left-to-Right Color Wave Wipe on Hover */}
      <div className="orbital-trust relative z-20 mx-auto w-full max-w-6xl px-4 pt-2 pb-7 text-center md:px-6">
        <p className="text-xs font-medium text-[#52525B]">
          Built for modern venture firms &amp; high-growth finance teams
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 md:gap-x-10 lg:flex-nowrap">
          {ORBITAL_TRUST_LOGOS.map((brand, idx) => (
            <div
              key={brand.name}
              onMouseEnter={() => handleLogoEnter(idx)}
              onMouseLeave={() => handleLogoLeave(idx)}
              className={`trust-logo-item-${idx} relative flex h-9 shrink-0 cursor-pointer items-center justify-center px-1.5 will-change-transform`}
              title={brand.name}
            >
              {/* Muted Gray Base Logo */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.src}
                alt={brand.name}
                className={`${brand.heightClass} w-auto object-contain opacity-35 grayscale select-none`}
                draggable={false}
              />
              {/* Full-Color Reveal Layer Swept Left-to-Right via GSAP Diagonal Wave Clip */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.src}
                alt=""
                aria-hidden="true"
                className={`trust-logo-color-${idx} pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 [clip-path:polygon(0%_0%,0%_0%,-18%_100%,0%_100%)] ${brand.heightClass} w-auto object-contain select-none`}
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
