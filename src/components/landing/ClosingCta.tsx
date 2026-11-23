"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";

export function ClosingCta() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".closing-cta-card", {
          autoAlpha: 0,
          y: 18,
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            once: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="border-t border-[#27272A] bg-[#09090B] py-20 text-[#FAFAFA] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="closing-cta-card rounded-lg border border-[#27272A] bg-[#111113] p-8 will-change-transform md:p-14">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="label-caps text-[#10B981]">READY FOR PARTNER REVIEW</span>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA] md:text-4xl">
                Every number, verified to the source.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] md:text-base">
                Open the live workspace to inspect portfolio telemetry, screen deals, and
                replay ledger events.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center gap-2 rounded bg-white px-4 text-sm font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
              >
                <span>Open Live Dashboard</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/ai-screening"
                className="inline-flex h-10 items-center gap-2 rounded border border-[#27272A] bg-transparent px-4 text-sm font-medium text-[#FAFAFA] transition-colors hover:border-[#3F3F46] hover:bg-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
              >
                <span>Explore AI Screening</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
