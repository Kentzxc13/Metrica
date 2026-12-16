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
 * CloudNest Inc. Portfolio Company Mark:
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
 * AcquiredFlow Portfolio Company Mark:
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

/**
 * PayLoop Platform Mark:
 * Interlocking recurring payment loops in deep indigo + luminous periwinkle.
 */
export function PayLoopLogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#1E1B4B" />
      <circle
        cx="14.5"
        cy="18"
        r="5.2"
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />
      <circle
        cx="21.5"
        cy="18"
        r="5.2"
        stroke="#818CF8"
        strokeWidth="2.2"
      />
      <circle cx="18" cy="18" r="1.4" fill="#38BDF8" />
    </svg>
  );
}

/**
 * NimbusPay Gateway Mark:
 * Layered payment gateway chevrons & rail in midnight slate + crisp teal.
 */
export function NimbusPayLogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#0F172A" />
      <path
        d="M11 22.5L17.5 12.5L21 18L25 12.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 23.5H24.5"
        stroke="#2DD4BF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="25" cy="12.5" r="1.8" fill="#2DD4BF" />
    </svg>
  );
}

/**
 * QuickBill SaaS Mark:
 * Precision lightning-invoice geometric emblem in carbon + warm amber.
 */
export function QuickBillLogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#18181B" />
      <path
        d="M19.5 10.5L12.5 19H18L16.5 25.5L23.5 17H18L19.5 10.5Z"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#F59E0B"
        fillOpacity="0.18"
      />
    </svg>
  );
}

/**
 * CyberShield Mark:
 * Zero-trust geometric shield contour in carbon + emerald verification core.
 */
export function CyberShieldLogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#09090B" />
      <path
        d="M18 9.5L25 12.5V17.8C25 22.1 22 25.2 18 26.5C14 25.2 11 22.1 11 17.8V12.5L18 9.5Z"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.2 18L17.2 20L21 15.8"
        stroke="#10B981"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * FlowOps Mark:
 * Connected CI/CD pipeline branching nodes in slate + electric sky.
 */
export function FlowOpsLogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#0F172A" />
      <circle cx="13" cy="13" r="2.2" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="23" cy="13" r="2.2" stroke="#38BDF8" strokeWidth="2" />
      <circle cx="13" cy="23" r="2.2" stroke="#FFFFFF" strokeWidth="2" />
      <path
        d="M13 15.2V20.8M15.2 13H20.8M23 15.2C23 18.8 18 18.5 15.2 21.8"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * DataSync Mark:
 * Dual directional ETL sync arcs in carbon + bright cyan.
 */
export function DataSyncLogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#18181B" />
      <path
        d="M12.2 16.5A6.2 6.2 0 0 1 22.8 13.8"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M20.5 13.8H23.2V11.1"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23.8 19.5A6.2 6.2 0 0 1 13.2 22.2"
        stroke="#22D3EE"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M15.5 22.2H12.8V24.9"
        stroke="#22D3EE"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * PulseAI Mark:
 * Precision telemetry pulse crest with neural violet apex in obsidian.
 */
export function PulseAILogo({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#09090B" />
      <path
        d="M9.5 18.5H13.2L15.8 12.5L19.6 23.5L22.2 16.5L24.2 18.5H26.5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15.8" cy="12.5" r="1.7" fill="#A78BFA" />
    </svg>
  );
}
