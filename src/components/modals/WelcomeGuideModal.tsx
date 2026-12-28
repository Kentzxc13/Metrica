"use client";

import React, { useEffect } from "react";
import { MetricaLogo } from "@/components/brand/BrandMarks";

interface WelcomeGuideModalProps {
  isOpen: boolean;
  workspaceName: string;
  onClose: () => void;
  onAddFirstCompany: () => void;
}

export function WelcomeGuideModal({
  isOpen,
  workspaceName,
  onClose,
  onAddFirstCompany,
}: WelcomeGuideModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-guide-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[520px] max-h-[90dvh] overflow-y-auto rounded-xl border border-[#E4E4E7] bg-white text-[#09090B] shadow-[0_16px_48px_-12px_rgba(9,9,11,0.18)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] px-6 py-5">
          <div className="flex items-center gap-3">
            <MetricaLogo className="h-8 w-8 shrink-0" />
            <div>
              <h2
                id="welcome-guide-title"
                className="text-base font-semibold tracking-[-0.02em] text-[#09090B]"
              >
                Getting started with {workspaceName}
              </h2>
              <p className="mt-0.5 text-xs text-[#52525B]">
                Your isolated workspace is active. Three steps bring live
                portfolio telemetry online.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E4E4E7] text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 3 Concrete Steps */}
        <div className="divide-y divide-[#F4F4F5] px-6 py-2">
          <div className="flex items-start gap-3.5 py-4">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#09090B] font-mono text-xs font-medium text-white tabular-nums">
              1
            </span>
            <div>
              <p className="text-sm font-medium text-[#09090B]">
                Add your portfolio companies
              </p>
              <p className="mt-1 text-xs leading-5 text-[#52525B]">
                Register established brands (official logos resolve
                automatically for PayPal, Stripe, Linear, and more) or stealth
                startups with a custom monogram and optional shareholder stake.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 py-4">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D4D4D8] bg-white font-mono text-xs font-medium text-[#09090B] tabular-nums">
              2
            </span>
            <div>
              <p className="text-sm font-medium text-[#09090B]">
                Connect live billing telemetry
              </p>
              <p className="mt-1 text-xs leading-5 text-[#52525B]">
                Configure your Stripe webhook rail in Data pipelines or log a
                test payment to stream real-time MRR, churn, and SHA-256
                verified Event Ledger rows.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 py-4">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D4D4D8] bg-white font-mono text-xs font-medium text-[#09090B] tabular-nums">
              3
            </span>
            <div>
              <p className="text-sm font-medium text-[#09090B]">
                Screen deals &amp; govern your fund
              </p>
              <p className="mt-1 text-xs leading-5 text-[#52525B]">
                Compare portfolio health side-by-side, score inbound startups in
                AI screening, and track board commitments — strictly isolated to
                your workspace by database Row-Level Security.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] bg-[#FAFAFA] px-6 py-4">
          <span className="text-xs text-[#71717A]">
            Reopen anytime from Workspace guide
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-9 cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              Explore workspace
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onAddFirstCompany();
              }}
              className="h-9 cursor-pointer rounded-md bg-[#09090B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              Add first company
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
