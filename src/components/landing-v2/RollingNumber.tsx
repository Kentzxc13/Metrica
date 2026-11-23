"use client";

import React, { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface RollingNumberProps {
  value: string;
  className?: string;
  /** Roll from 0 into target when scrolled into view (great for KPI cards). */
  animateOnScroll?: boolean;
}

/**
 * Mechanical odometer / rolling-digit counter powered by GSAP `yPercent`.
 * Smoothly rolls individual 0–9 digit reels vertically whenever `value` updates
 * or enters the viewport, while honoring `prefers-reduced-motion: reduce`.
 */
export function RollingNumber({
  value,
  className = "",
  animateOnScroll = false,
}: RollingNumberProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const hasPlayedScrollRef = useRef<boolean>(false);
  const chars = value.split("");

  useGSAP(
    () => {
      const reels = gsap.utils.toArray<HTMLElement>(".rolling-digit-reel");
      if (reels.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        reels.forEach((reel) => {
          const targetDigit = Number(reel.dataset.digit ?? "0");
          gsap.set(reel, { yPercent: -targetDigit * 10 });
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rollToTargets = (fromZero: boolean) => {
          reels.forEach((reel, idx) => {
            const targetDigit = Number(reel.dataset.digit ?? "0");
            const targetY = -targetDigit * 10;
            if (fromZero) {
              gsap.fromTo(
                reel,
                { yPercent: 0 },
                {
                  yPercent: targetY,
                  duration: 0.72,
                  delay: idx * 0.035,
                  ease: "power3.out",
                  overwrite: "auto",
                }
              );
            } else {
              gsap.to(reel, {
                yPercent: targetY,
                duration: 0.58,
                delay: idx * 0.028,
                ease: "power3.out",
                overwrite: "auto",
              });
            }
          });
        };

        if (animateOnScroll && !hasPlayedScrollRef.current) {
          gsap.set(reels, { yPercent: 0 });
          gsap.to({}, {
            duration: 0.01,
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top 86%",
              once: true,
              onEnter: () => {
                hasPlayedScrollRef.current = true;
                rollToTargets(true);
              },
            },
          });
        } else {
          rollToTargets(false);
        }
      });
    },
    { scope: rootRef, dependencies: [value] }
  );

  return (
    <span
      ref={rootRef}
      aria-label={value}
      className={`inline-flex items-baseline tabular-nums ${className}`}
    >
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((char, idx) => {
          const isDigit = char >= "0" && char <= "9";
          if (!isDigit) {
            return (
              <span key={`sep-${idx}-${char}`} className="inline-block">
                {char}
              </span>
            );
          }

          // Key digit reels from the right so changing string lengths ($46,840 -> $2,219,040)
          // preserves stable ones/tens/hundreds slot identity for smooth rolling.
          const rightPos = chars.length - idx;
          return (
            <span
              key={`digit-pos-${rightPos}`}
              className="inline-flex h-[1.12em] overflow-hidden align-bottom leading-[1.12em]"
            >
              <span
                data-digit={char}
                className="rolling-digit-reel flex flex-col will-change-transform"
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1.12em] leading-[1.12em]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
