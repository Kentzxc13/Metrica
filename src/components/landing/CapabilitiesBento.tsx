"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { BENTO_CAPABILITIES, type BentoCapability } from "./landingData";

const INTEGRATIONS = [
  { name: "Stripe", status: "Connected" },
  { name: "QuickBooks", status: "Synced" },
  { name: "NetSuite", status: "Active" },
  { name: "Carta", status: "Verified" },
] as const;

const COMPARISON_ROWS = [
  { metric: "ARR Growth", a: "+34.2%", b: "+21.8%", delta: "+12.4pp" },
  { metric: "Rule of 40", a: "58.4", b: "44.1", delta: "+14.3" },
  { metric: "CAC Payback", a: "11.2 mo", b: "16.8 mo", delta: "-5.6 mo" },
] as const;

function BentoVisual({ kind }: { kind: BentoCapability["kind"] }) {
  if (kind === "integrations") {
    return (
      <div className="mt-5 grid grid-cols-2 gap-2">
        {INTEGRATIONS.map((conn) => (
          <div
            key={conn.name}
            className="flex items-center justify-between rounded border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2"
          >
            <span className="text-xs font-medium text-[#09090B]">{conn.name}</span>
            <span className="badge-sm inline-flex items-center gap-1.5 text-[#059669]">
              <span className="h-[5px] w-[5px] rounded-full bg-[#059669]" aria-hidden="true" />
              {conn.status}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "comparison") {
    return (
      <div className="mt-5 divide-y divide-[#F4F4F5] rounded border border-[#E4E4E7]">
        <div className="grid grid-cols-12 bg-[#F4F4F5] px-3 py-1.5">
          <span className="label-caps col-span-4 text-[#52525B] sm:col-span-5">BENCHMARK</span>
          <span className="label-caps col-span-3 text-right text-[#52525B] sm:col-span-2">NORTH</span>
          <span className="label-caps col-span-2 text-right text-[#52525B]">PEER</span>
          <span className="label-caps col-span-3 text-right text-[#52525B]">SPREAD</span>
        </div>
        {COMPARISON_ROWS.map((row) => (
          <div
            key={row.metric}
            className="grid grid-cols-12 items-center px-3 py-2 text-[11px] sm:text-xs"
          >
            <span className="col-span-4 font-medium text-[#09090B] sm:col-span-5">{row.metric}</span>
            <span className="metric-tabular col-span-3 text-right text-[#09090B] tabular-nums sm:col-span-2">
              {row.a}
            </span>
            <span className="metric-tabular col-span-2 text-right text-[#52525B] tabular-nums">
              {row.b}
            </span>
            <span className="metric-tabular col-span-3 text-right text-[#059669] tabular-nums">
              {row.delta}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "ledger") {
    return (
      <div className="mt-5 space-y-2 rounded border border-[#E4E4E7] bg-[#FAFAFA] p-3 font-mono text-[11px] tabular-nums">
        <div className="flex items-center justify-between">
          <span className="text-[#71717A]">REPLAY LATENCY</span>
          <span className="font-semibold text-[#09090B]">38ms</span>
        </div>
        <div className="h-px bg-[#E4E4E7]" />
        <div className="flex items-center justify-between">
          <span className="text-[#71717A]">CHECKSUM</span>
          <span className="text-[#059669]">sha256:valid</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] p-3">
        <div className="label-caps text-[#71717A]">TABULAR ALIGNMENT</div>
        <div className="mt-2 space-y-0.5 font-mono text-xs text-[#09090B] tabular-nums">
          <div className="flex justify-between">
            <span className="text-[#71717A]">Q3</span>
            <span>$11,482,910.40</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#71717A]">Q4</span>
            <span>$14,906,118.05</span>
          </div>
        </div>
      </div>
      <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] p-3">
        <div className="label-caps text-[#71717A]">BORDER DISCIPLINE</div>
        <div className="mt-2 flex items-center gap-2 font-mono text-xs text-[#09090B]">
          <span className="inline-block h-4 w-4 rounded border border-[#E4E4E7] bg-white" />
          <span>1px #E4E4E7 · 0 blur</span>
        </div>
      </div>
      <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] p-3">
        <div className="label-caps text-[#71717A]">COMMAND VELOCITY</div>
        <div className="mt-2 flex items-center gap-1.5 font-mono text-xs text-[#09090B]">
          <kbd className="rounded border border-[#D4D4D8] bg-white px-1.5 py-0.5 text-[11px]">
            Cmd
          </kbd>
          <span className="text-[#71717A]">+</span>
          <kbd className="rounded border border-[#D4D4D8] bg-white px-1.5 py-0.5 text-[11px]">
            K
          </kbd>
          <span className="ml-1 text-[11px] text-[#71717A]">Global jump</span>
        </div>
      </div>
    </div>
  );
}

export function CapabilitiesBento() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".bento-card", { autoAlpha: 0, y: 20 });

        const triggers = ScrollTrigger.batch(".bento-card", {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              stagger: 0.08,
              duration: 0.55,
              ease: "power2.out",
              overwrite: true,
            });
          },
        });

        return () => {
          triggers.forEach((st) => st.kill());
        };
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="scroll-mt-14 border-t border-[#E4E4E7] bg-[#FAFAFA] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="label-caps text-[#059669]">
            02 — ARCHITECTURE &amp; INTEGRATIONS
          </span>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
            Built for analytical stamina.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] md:text-base">
            Every surface follows border-first hierarchy, strict tabular decimals, and
            verifiable webhook lineage so partners spend time on decisions, not reconciliation.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-6">
          {BENTO_CAPABILITIES.map((card) => (
            <article
              key={card.id}
              className={`bento-card flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-6 will-change-transform ${card.spanClass}`}
            >
              <div>
                {card.kind === "precision" && (
                  <span id="architecture" className="block scroll-mt-24" aria-hidden="true" />
                )}
                <span className="label-caps text-[#71717A]">{card.eyebrow}</span>
                <h3 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-[#09090B]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
                  {card.description}
                </p>
                <BentoVisual kind={card.kind} />
              </div>

              {card.href && card.ctaLabel && (
                <div className="mt-6 border-t border-[#F4F4F5] pt-4">
                  <Link
                    href={card.href}
                    className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-[#09090B] transition-colors hover:text-[#059669] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
                  >
                    <span>{card.ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
