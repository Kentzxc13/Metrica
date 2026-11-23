"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import { MetricaLogo } from "@/components/brand/BrandMarks";

const V2_FOOTER_LINKS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Comparison", href: "/comparison" },
  { label: "AI Screening", href: "/ai-screening" },
  { label: "Cap Table", href: "/captable" },
  { label: "Governance", href: "/governance" },
  { label: "Event Ledger", href: "/ledger" },
  { label: "Integrations", href: "/integrations" },
] as const;

export function V2ClosingFooter() {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".v2-cta-inner", {
          y: 20,
          autoAlpha: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 84%",
            once: true,
          },
        });
      });
    },
    { scope: wrapperRef }
  );

  return (
    <div ref={wrapperRef} className="bg-[#09090B] text-[#FAFAFA]">
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="v2-cta-inner rounded-3xl border border-[#27272A] bg-[#111113] p-8 will-change-transform md:p-14">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA] md:text-4xl">
                  Every metric, traced to the webhook.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] md:text-base">
                  Step into the live Metrica workspace to inspect matrix sales trends, screen
                  inbound deals, and replay raw Stripe events in real time.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
                >
                  <span>Launch Live Dashboard</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/ai-screening"
                  className="inline-flex h-11 items-center rounded-full border border-[#27272A] bg-transparent px-6 text-sm font-medium text-[#FAFAFA] transition-colors hover:border-[#3F3F46] hover:bg-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
                >
                  Explore AI Screening
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#27272A] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center md:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <MetricaLogo className="h-6 w-6 shrink-0" inverted />
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#FAFAFA]">
              Metrica
            </span>
          </div>

          <nav aria-label="Workspace modules" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {V2_FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded text-xs text-[#A1A1AA] transition-colors hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <span className="font-mono text-[11px] text-[#A1A1AA]">
            Venture Precision Engine
          </span>
        </div>
      </footer>
    </div>
  );
}
