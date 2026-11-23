import React from "react";
import Link from "next/link";

interface VariantSwitcherProps {
  active: "v1" | "v2";
}

export function VariantSwitcher({ active }: VariantSwitcherProps) {
  return (
    <nav
      aria-label="Landing page variant switcher"
      className="fixed right-5 bottom-5 z-50 inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-white/95 p-1 shadow-[0_8px_24px_rgba(9,9,11,0.12)] backdrop-blur-sm"
    >
      <Link
        href="/"
        aria-current={active === "v1" ? "page" : undefined}
        className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] ${
          active === "v1"
            ? "bg-[#09090B] text-white"
            : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]"
        }`}
      >
        V1 Editorial
      </Link>
      <Link
        href="/v2"
        aria-current={active === "v2" ? "page" : undefined}
        className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] ${
          active === "v2"
            ? "bg-[#09090B] text-white"
            : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]"
        }`}
      >
        V2 Orbital
      </Link>
    </nav>
  );
}
