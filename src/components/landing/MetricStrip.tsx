"use client";

import React, { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { PROOF_METRICS, type ProofMetric } from "./landingData";

function formatProofValue(metric: ProofMetric, value: number): string {
  const formatted =
    metric.decimals > 0 ? value.toFixed(metric.decimals) : Math.round(value).toString();
  return `${metric.prefix ?? ""}${formatted}${metric.suffix}`;
}

export function MetricStrip() {
  const stripRef = useRef<HTMLElement>(null);
  const valueRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = ScrollTrigger.create({
          trigger: stripRef.current,
          start: "top 85%",
          once: true,
          onEnter: () => {
            PROOF_METRICS.forEach((metric, index) => {
              const node = valueRefs.current[index];
              if (!node) return;
              const counter = { value: 0 };
              gsap.to(counter, {
                value: metric.target,
                duration: 1.0,
                ease: "power2.out",
                onUpdate: () => {
                  node.textContent = formatProofValue(metric, counter.value);
                },
                onComplete: () => {
                  node.textContent = metric.staticDisplay;
                },
              });
            });
          },
        });

        return () => {
          trigger.kill();
        };
      });
    },
    { scope: stripRef }
  );

  return (
    <section
      ref={stripRef}
      aria-label="Institutional benchmarks"
      className="border-y border-[#E4E4E7] bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {PROOF_METRICS.map((metric, index) => (
            <div
              key={metric.id}
              className="flex flex-col justify-between border-[#E4E4E7] px-4 py-6 max-lg:[&:nth-child(-n+2)]:border-b max-lg:even:border-l max-lg:odd:pl-0 lg:border-l lg:first:border-l-0 lg:px-6 lg:first:pl-0 lg:py-8"
            >
              <span
                ref={(el) => {
                  valueRefs.current[index] = el;
                }}
                className="font-mono text-2xl font-semibold tracking-[-0.03em] text-[#09090B] tabular-nums md:text-3xl"
              >
                {metric.staticDisplay}
              </span>
              <span className="label-caps mt-2 text-[#71717A]">{metric.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
