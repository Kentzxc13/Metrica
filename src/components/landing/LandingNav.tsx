import React from "react";
import Link from "next/link";
import { NAV_ANCHORS } from "./landingData";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-[#FAFAFA]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-6 lg:px-8">
        {/* Brand Lockup */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded bg-[#09090B] font-mono text-xs font-bold tracking-tight text-white"
              aria-hidden="true"
            >
              M
            </span>
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#09090B]">
              Metrica
            </span>
          </Link>
          <span className="badge-sm inline-flex h-5 items-center rounded border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 text-[#52525B]">
            v2.4
          </span>
        </div>

        {/* Section Anchors */}
        <nav aria-label="Landing sections" className="hidden items-center gap-6 md:flex">
          {NAV_ANCHORS.map((anchor) => (
            <a
              key={anchor.href}
              href={anchor.href}
              className="rounded px-1.5 py-1 text-xs font-medium text-[#52525B] transition-colors hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              {anchor.label}
            </a>
          ))}
        </nav>

        {/* Primary & Secondary Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/ai-screening"
            className="hidden h-8 items-center rounded px-2.5 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] sm:inline-flex"
          >
            AI Screening
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-8 items-center gap-1.5 rounded bg-[#09090B] px-3 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <span>Open Dashboard</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
