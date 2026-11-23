"use client";

import React, { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { V2_PRINCIPLES } from "./v2Data";

export function V2PrinciplesStrip() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
          defaults: { ease: "power3.out" },
        });

        tl.from(".v2-principle-rule", {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.7,
        }).from(
          ".v2-principle-col",
          { y: 16, autoAlpha: 0, stagger: 0.09, duration: 0.55 },
          "-=0.45"
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="principles"
      ref={sectionRef}
      className="border-t border-[#E4E4E7]/80 bg-white py-20 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
            Engineered to eliminate spreadsheet drift.
          </h2>
        </div>

        <div className="v2-principle-rule mt-10 h-px w-full bg-[#E4E4E7] will-change-transform" />

        <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {V2_PRINCIPLES.map((item) => (
            <div key={item.id} className="v2-principle-col will-change-transform">
              <h3 className="text-base font-semibold tracking-[-0.015em] text-[#09090B]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
                {item.description}
              </p>
              <div className="mt-4 font-mono text-[11px] font-medium text-[#059669] tabular-nums">
                {item.proof}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
