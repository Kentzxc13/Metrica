import React from "react";

interface MarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Metrica Brand Mark:
 * Architectural 4-column ascending matrix M-monogram derived directly from
 * Metrica's signature Matrix Cell-Block telemetry language.
 */
export function MetricaLogo({ className = "h-7 w-7", inverted = false }: MarkProps) {
  const bg = inverted ? "#18181B" : "#09090B";
  const fg = "#FAFAFA";
  const accent = "#10B981";
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill={bg} />
      {inverted && (
        <rect
          x="0.5"
          y="0.5"
          width="31"
          height="31"
          rx="6.5"
          stroke="#27272A"
        />
      )}
      {/* Left vertical pillar (3 matrix cells) */}
      <rect x="7" y="9" width="3.5" height="3.5" rx="0.9" fill={fg} />
      <rect x="7" y="14.25" width="3.5" height="3.5" rx="0.9" fill={fg} />
      <rect x="7" y="19.5" width="3.5" height="3.5" rx="0.9" fill={fg} />
      {/* Inner-left M chevron cell */}
      <rect x="11.8" y="12.2" width="3.5" height="3.5" rx="0.9" fill={fg} fillOpacity="0.88" />
      {/* Inner-right M valley cell */}
      <rect x="16.7" y="14.8" width="3.5" height="3.5" rx="0.9" fill={fg} fillOpacity="0.72" />
      {/* Right vertical pillar (emerald apex cell + 2 white cells) */}
      <rect x="21.5" y="9" width="3.5" height="3.5" rx="0.9" fill={accent} />
      <rect x="21.5" y="14.25" width="3.5" height="3.5" rx="0.9" fill={fg} />
      <rect x="21.5" y="19.5" width="3.5" height="3.5" rx="0.9" fill={fg} />
    </svg>
  );
}

/**
 * CloudNest Inc. Mockup Portfolio Company Mark:
 * Layered architectural cloud-infrastructure silhouette in deep slate + sky accent.
 */
export function CloudNestLogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#0F172A" />
      <path
        d="M12.5 23.2h11.2a4.3 4.3 0 0 0 .7-8.54A5.7 5.7 0 0 0 13.3 13.4a4.1 4.1 0 0 0-.8 8.12"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 23.2h8.8"
        stroke="#38BDF8"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * AcquiredFlow Mockup Portfolio Company Mark:
 * Precision intersecting dual-flow liquidity emblem in ink + emerald.
 */
export function AcquiredFlowLogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#ECFDF5" />
      <rect x="0.5" y="0.5" width="35" height="35" rx="17.5" stroke="#A7F3D0" />
      <path
        d="M10.5 21.5L16.5 15.5L20 19L25.5 13.5"
        stroke="#059669"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 13.5h4.5V18"
        stroke="#09090B"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
