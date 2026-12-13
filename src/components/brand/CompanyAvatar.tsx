"use client";

import React, { useState } from "react";
import { CloudNestLogo, AcquiredFlowLogo } from "@/components/brand/BrandMarks";
import {
  normalizeLogoTone,
  resolveCompanyLogo,
} from "@/lib/brand/company-logos";

interface CompanyAvatarProps {
  name: string;
  initial?: string | null;
  websiteDomain?: string | null;
  logoUrl?: string | null;
  logoTone?: string | null;
  preferMonogram?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-7 w-7 rounded-md text-[11px]",
  md: "h-8 w-8 rounded-lg text-xs",
  lg: "h-11 w-11 rounded-lg text-sm",
};

export function CompanyAvatar({
  name,
  initial,
  websiteDomain,
  logoUrl,
  logoTone,
  preferMonogram = false,
  size = "md",
  className = "",
}: CompanyAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const resolved = resolveCompanyLogo({
    name,
    initial,
    websiteDomain,
    logoUrl,
    preferMonogram,
  });

  const sizeClass = SIZE_CLASSES[size];
  const tone = normalizeLogoTone(logoTone);
  const srcFailed = Boolean(resolved.src && failedSrc === resolved.src);

  if (resolved.kind === "brand-mark" && resolved.markKey === "cloudnest") {
    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#E4E4E7] bg-white ${sizeClass} ${className}`}
      >
        <CloudNestLogo className="h-full w-full" />
      </div>
    );
  }

  if (resolved.kind === "brand-mark" && resolved.markKey === "acquiredflow") {
    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#E4E4E7] bg-white ${sizeClass} ${className}`}
      >
        <AcquiredFlowLogo className="h-full w-full" />
      </div>
    );
  }

  if (
    !srcFailed &&
    resolved.src &&
    (resolved.kind === "local-svg" ||
      resolved.kind === "domain-favicon" ||
      resolved.kind === "custom-image")
  ) {
    const imgPadding =
      resolved.kind === "custom-image"
        ? "h-full w-full object-cover"
        : resolved.isWordmark
        ? "h-full w-full object-contain p-1"
        : "h-full w-full object-contain p-1.5";

    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#E4E4E7] bg-white ${sizeClass} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolved.src}
          alt={`${name} logo`}
          className={imgPadding}
          onError={() => setFailedSrc(resolved.src ?? null)}
        />
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: tone }}
      className={`flex shrink-0 items-center justify-center font-mono font-semibold tracking-tight text-white ${sizeClass} ${className}`}
      aria-label={`${name} monogram`}
    >
      {resolved.initials}
    </div>
  );
}
