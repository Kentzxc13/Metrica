"use client";

import React, { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface RollingNumberProps {
  value: string;
  className?: string;
  /** Roll from 0 into target when scrolled into view (great for KPI cards). */
  animateOnScroll?: boolean;
}

/**
 * Mechanical bidirectional odometer / rolling-digit counter powered by GSAP `yPercent`.
 * Each digit viewport is an `inline-block` (`1.15em` tall) clipping a 10-row (`11.5em`)
 * strip so `-digit * 10%` shifts by an exact whole row with zero vertical clipping.
 * Tracks previous digit per right-aligned slot so updates roll both UP and DOWN.
 */
export function RollingNumber({
  value,
  className = "",
  animateOnScroll = false,
}: RollingNumberProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const hasPlayedScrollRef = useRef<boolean>(false);
  const prevDigitsRef = useRef<Map<string, number>>(new Map());
  const chars = value.split("");

  useGSAP(
    () => {
      const reels = gsap.utils.toArray<HTMLElement>(".rolling-digit-reel");
      if (reels.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        reels.forEach((reel) => {
          const posKey = reel.dataset.pos ?? "0";
          const targetDigit = Number(reel.dataset.digit ?? "0");
          gsap.set(reel, { yPercent: -targetDigit * 10 });
          prevDigitsRef.current.set(posKey, targetDigit);
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rollToTargets = (fromZero: boolean) => {
          reels.forEach((reel, idx) => {
            const posKey = reel.dataset.pos ?? String(idx);
            const targetDigit = Number(reel.dataset.digit ?? "0");
            const prevDigit = prevDigitsRef.current.get(posKey);
            const startDigit = fromZero || prevDigit === undefined ? 0 : prevDigit;

            if (startDigit === targetDigit && !fromZero) {
              gsap.set(reel, { yPercent: -targetDigit * 10 });
            } else {
              gsap.fromTo(
                reel,
                { yPercent: -startDigit * 10 },
                {
                  yPercent: -targetDigit * 10,
                  duration: fromZero ? 0.72 : 0.56,
                  delay: idx * 0.03,
                  ease: "power3.out",
                  overwrite: "auto",
                }
              );
            }

            prevDigitsRef.current.set(posKey, targetDigit);
          });
        };

        if (animateOnScroll && !hasPlayedScrollRef.current) {
          gsap.set(reels, { yPercent: 0 });
          ScrollTrigger.create({
            trigger: rootRef.current,
            start: "top 92%",
            once: true,
            onEnter: () => {
              hasPlayedScrollRef.current = true;
              rollToTargets(true);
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
      className={`inline-flex items-center leading-none tabular-nums ${className}`}
    >
      <span aria-hidden="true" className="inline-flex items-center leading-none">
        {chars.map((char, idx) => {
          const isDigit = char >= "0" && char <= "9";
          if (!isDigit) {
            return (
              <span
                key={`sep-${idx}-${char}`}
                className="inline-flex h-[1.15em] items-center leading-none"
              >
                {char}
              </span>
            );
          }

          // Key digit reels from the right so changing string lengths ($46,840 <-> $2,219,040)
          // preserves stable ones/tens/hundreds identity and rolls smoothly up or down.
          const rightPos = chars.length - idx;
          return (
            <span
              key={`digit-pos-${rightPos}`}
              className="relative inline-block h-[1.15em] overflow-hidden align-middle leading-none"
            >
              <span
                data-pos={String(rightPos)}
                data-digit={char}
                className="rolling-digit-reel block h-[11.5em] will-change-transform"
              >
                {DIGITS.map((d) => (
                  <span
                    key={d}
                    className="flex h-[1.15em] items-center justify-center leading-none"
                  >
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
