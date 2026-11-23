import React from "react";
import Link from "next/link";
import { FOOTER_LINKS } from "./landingData";

export function LandingFooter() {
  return (
    <footer className="border-t border-[#27272A] bg-[#09090B] py-8 text-[#A1A1AA]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center md:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-6 w-6 items-center justify-center rounded border border-[#27272A] bg-[#18181B] font-mono text-xs font-bold text-[#FAFAFA]"
            aria-hidden="true"
          >
            M
          </span>
          <span className="text-sm font-semibold tracking-[-0.02em] text-[#FAFAFA]">
            Metrica
          </span>
        </div>

        <nav aria-label="Metrica modules" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded text-xs text-[#A1A1AA] transition-colors hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <span className="label-caps text-[#A1A1AA]">Venture Precision Design System</span>
      </div>
    </footer>
  );
}
