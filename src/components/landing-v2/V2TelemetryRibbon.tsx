"use client";

import React, { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { TELEMETRY_RIBBON_ITEMS } from "./v2Data";

/**
 * Scroll-scrubbed obsidian telemetry ribbon providing an intentional visual
 * rhythm transition between the Cockpit Showcase and Workspace Tour.
 */
export function V2TelemetryRibbon() {
  const ribbonRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".v2-ribbon-track",
          { xPercent: 0 },
          {
            xPercent: -16,
            ease: "none",
            scrollTrigger: {
              trigger: ribbonRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          }
        );
      });
    },
    { scope: ribbonRef }
  );

  const items = [...TELEMETRY_RIBBON_ITEMS, ...TELEMETRY_RIBBON_ITEMS];

  return (
    <div
      ref={ribbonRef}
      aria-label="Platform architecture guarantees"
      className="overflow-x-clip border-b border-white/[0.08] bg-[#09090B] py-4 text-[#FAFAFA]"
    >
      <div className="v2-ribbon-track flex w-max items-center gap-8 px-6 will-change-transform">
        {items.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex shrink-0 items-center gap-8">
            <span className="inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.04em] text-[#E4E4E7]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                aria-hidden="true"
              />
              <span>{label}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
