"use client";

import React, { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface RollingNumberProps {
  value: string;
  className?: string;
  /** Roll from 0 into target when scrolled into view (great for KPI cards). */
  animateOnScroll?: boolean;
  /** Optional delay (seconds) after scroll trigger fires so card entrance settles first. */
  scrollDelay?: number;
}

/**
 * Mechanical bidirectional sliding-digit odometer powered by GSAP `yPercent`.
 * - Uses non-stretching `inline-block h-[1.15em]` viewports over explicit 10-row `h-[11.5em]`
 *   digit strips so `-digit * 10%` aligns with zero vertical clipping.
 * - StrictMode-safe: only marks the entrance roll complete in `onComplete`, so dev double-mount
 *   never skips the initial animation.
 * - Tracks prior digit per right-aligned slot so updates slide both UP and DOWN.
 */
export function RollingNumber({
  value,
  className = "",
  animateOnScroll = false,
  scrollDelay = 0.18,
}: RollingNumberProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const initialValueRef = useRef<string>(value);
  const hasCompletedInitialRef = useRef<boolean>(false);
  const prevDigitsRef = useRef<Map<string, number>>(new Map());
  const chars = value.split("");

  useGSAP(
    () => {
      const reels = gsap.utils.toArray<HTMLElement>(".rolling-digit-reel");
      if (reels.length === 0) return;

      const recordFinalDigits = () => {
        reels.forEach((reel, idx) => {
          const posKey = reel.dataset.pos ?? String(idx);
          const targetDigit = Number(reel.dataset.digit ?? "0");
          prevDigitsRef.current.set(posKey, targetDigit);
        });
      };

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        reels.forEach((reel) => {
          const targetDigit = Number(reel.dataset.digit ?? "0");
          gsap.set(reel, { yPercent: -targetDigit * 10 });
        });
        hasCompletedInitialRef.current = true;
        recordFinalDigits();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const isInteractiveUpdate =
          value !== initialValueRef.current || hasCompletedInitialRef.current;

        const playEntranceRoll = () => {
          const tl = gsap.timeline({
            delay: scrollDelay,
            onComplete: () => {
              hasCompletedInitialRef.current = true;
              recordFinalDigits();
            },
          });

          reels.forEach((reel, idx) => {
            const targetDigit = Number(reel.dataset.digit ?? "0");
            // Even trailing 0s get subtle mechanical motion on entrance (6 -> 0)
            const startDigit = targetDigit === 0 ? 6 : 0;
            tl.fromTo(
              reel,
              { yPercent: -startDigit * 10 },
              {
                yPercent: -targetDigit * 10,
                duration: 0.9 + idx * 0.07,
                ease: "power3.out",
                overwrite: "auto",
              },
              idx * 0.045
            );
          });
        };

        const playUpdateSlide = () => {
          hasCompletedInitialRef.current = true;
          reels.forEach((reel, idx) => {
            const posKey = reel.dataset.pos ?? String(idx);
            const targetDigit = Number(reel.dataset.digit ?? "0");
            const prevDigit = prevDigitsRef.current.get(posKey);
            const startDigit = prevDigit === undefined ? 0 : prevDigit;

            if (startDigit === targetDigit) {
              gsap.set(reel, { yPercent: -targetDigit * 10 });
            } else {
              gsap.fromTo(
                reel,
                { yPercent: -startDigit * 10 },
                {
                  yPercent: -targetDigit * 10,
                  duration: 0.68,
                  delay: idx * 0.032,
                  ease: "power3.out",
                  overwrite: "auto",
                }
              );
            }
          });
          recordFinalDigits();
        };

        if (animateOnScroll && !isInteractiveUpdate) {
          // Hold digits at their starting slot until visible in viewport
          reels.forEach((reel) => {
            const targetDigit = Number(reel.dataset.digit ?? "0");
            const startDigit = targetDigit === 0 ? 6 : 0;
            gsap.set(reel, { yPercent: -startDigit * 10 });
          });

          ScrollTrigger.create({
            trigger: rootRef.current,
            start: "top 80%",
            once: true,
            onEnter: playEntranceRoll,
          });
        } else if (!animateOnScroll && !isInteractiveUpdate) {
          // Non-scroll numbers (e.g. legend subtotals) land directly on initial mount
          // and slide smoothly whenever their value changes interactively.
          reels.forEach((reel) => {
            const targetDigit = Number(reel.dataset.digit ?? "0");
            gsap.set(reel, { yPercent: -targetDigit * 10 });
          });
          hasCompletedInitialRef.current = true;
          recordFinalDigits();
        } else {
          playUpdateSlide();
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
          // preserves stable ones/tens/hundreds identity and slides smoothly up or down.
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
