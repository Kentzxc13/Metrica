"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  GOVERNANCE_CHECKLIST,
  GOVERNANCE_MILESTONES,
  PIPELINE_ROWS,
} from "./v2Data";

export function V2PipelinesGovernance() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".v2-pg-card", { autoAlpha: 0, y: 22 });

        const triggers = ScrollTrigger.batch(".v2-pg-card", {
          start: "top 85%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              stagger: 0.1,
              duration: 0.6,
              ease: "power3.out",
              overwrite: true,
            });
          },
        });

        gsap.from(".v2-pg-row", {
          y: 12,
          autoAlpha: 0,
          stagger: 0.07,
          duration: 0.45,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        });

        return () => {
          triggers.forEach((t) => t.kill());
        };
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="operations"
      ref={sectionRef}
      className="scroll-mt-16 bg-[#F5F6F8] py-16 md:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#09090B] md:text-4xl">
            From signed billing streams to boardroom readiness.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] md:text-base">
            Every ingestion pipe enforces cryptographic signature verification, feeding
            directly into your quarterly board governance cadence.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Security-Safe Data Pipelines & APIs Table */}
          <article className="v2-pg-card flex flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-card will-change-transform lg:col-span-7">
            <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold tracking-tight text-gray-900">
                    Data Pipelines &amp; APIs
                  </h3>
                  <p className="text-xs text-gray-500">
                    Real-time billing connectors with automatic idempotency
                  </p>
                </div>
                <Link
                  href="/integrations"
                  className="shrink-0 text-xs font-medium text-[#09090B] hover:text-[#059669] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
                >
                  Inspect APIs →
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-200/80 bg-gray-50/70 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      <th className="px-3 py-2.5">Pipeline &amp; Venture</th>
                      <th className="px-3 py-2.5">Security &amp; Verification</th>
                      <th className="px-3 py-2.5">Throughput / Latency</th>
                      <th className="px-3 py-2.5">Status &amp; Sync</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {PIPELINE_ROWS.map((pipe) => (
                      <tr key={pipe.id} className="v2-pg-row hover:bg-gray-50/70">
                        <td className="px-3 py-3">
                          <div className="font-semibold text-gray-900">{pipe.pipeline}</div>
                          <div className="text-[11px] text-gray-500">
                            {pipe.venture} · {pipe.protocol}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="inline-flex items-center gap-1.5 font-medium text-gray-900">
                            <svg
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"
                              />
                            </svg>
                            <span>{pipe.securityTitle}</span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-gray-500">
                            {pipe.securityDetail}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] text-gray-700 tabular-nums">
                          {pipe.latency}
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            {pipe.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </article>

          {/* Right 5 Cols: Quarterly Meeting Cadence Schedule */}
          <article className="v2-pg-card flex flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-card will-change-transform lg:col-span-5">
            <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold tracking-tight text-gray-900">
                    Quarterly Meeting Cadence Schedule
                  </h3>
                  <p className="text-xs text-gray-500">
                    Board governance packs &amp; management commitments
                  </p>
                </div>
                <Link
                  href="/governance"
                  className="shrink-0 text-xs font-medium text-[#09090B] hover:text-[#059669] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
                >
                  Open Boardroom →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {GOVERNANCE_MILESTONES.map((m, idx) => (
                  <div
                    key={m.id}
                    className={`rounded-xl border p-3 ${
                      idx === 0
                        ? "border-[#09090B] bg-[#09090B] text-white"
                        : "border-gray-200/80 bg-gray-50/70 text-gray-900"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                      <span className={idx === 0 ? "text-emerald-400" : "text-gray-500"}>
                        {m.quarter}
                      </span>
                      <span className={idx === 0 ? "text-zinc-300" : "text-gray-500"}>
                        {m.date}
                      </span>
                    </div>
                    <div className="mt-1.5 truncate text-xs font-semibold">{m.company}</div>
                    <div
                      className={`mt-1 font-mono text-[10px] ${
                        idx === 0 ? "text-emerald-400" : "text-gray-500"
                      }`}
                    >
                      {m.status}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  PRIMARY SESSION AGENDA
                </div>
                <p className="mt-1 text-xs font-medium text-gray-900">
                  Q4 Enterprise Expansion, NRR Durability &amp; Series B Runway Extension
                </p>

                <div className="mt-4 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  PRE-MEETING READINESS CHECKLIST
                </div>
                <ul className="mt-2 space-y-2">
                  {GOVERNANCE_CHECKLIST.map((item) => (
                    <li
                      key={item.label}
                      className="v2-pg-row flex items-center gap-2.5 text-xs text-gray-700"
                    >
                      <span
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#09090B] text-[10px] text-white"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
