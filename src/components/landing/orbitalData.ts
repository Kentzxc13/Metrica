export interface OrbitalNavLink {
  readonly label: string;
  readonly href: string;
  readonly badge?: string;
}

export type VentureLogoId =
  | "stripe"
  | "yc"
  | "sequoia"
  | "a16z"
  | "carta"
  | "mercury"
  | "openai"
  | "notion";

export interface OrbitalBadge {
  readonly id: VentureLogoId;
  readonly name: string;
  readonly ring: "inner" | "outer";
  readonly angleDeg: number;
}

export interface MatrixColumnData {
  readonly active: number;
  readonly added: number;
}

export interface OrbitalStackCard {
  readonly id: string;
  readonly entity: string;
  readonly actionText: string;
  readonly highlight: string;
  readonly meta: string;
  readonly avatarInitials: string;
  readonly avatarTone: "ink" | "emerald" | "slate";
  readonly kind: "matrix" | "screening" | "ledger";
  readonly matrixCols?: ReadonlyArray<MatrixColumnData>;
  readonly convictionCells?: number;
}

export interface TrustWordmark {
  readonly name: string;
  readonly styleClass: string;
}

export const ORBITAL_RINGS = {
  guideInnerRadius: 235,
  innerRadius: 345,
  outerRadius: 475,
  guideOuterRadius: 590,
} as const;

export const ORBITAL_NAV_LINKS: ReadonlyArray<OrbitalNavLink> = [
  { label: "Telemetry", href: "/dashboard" },
  { label: "AI Screening", href: "/ai-screening", badge: "NEW" },
  { label: "Cap Table", href: "/captable" },
  { label: "Governance", href: "/governance" },
  { label: "Ledger", href: "/ledger" },
];

export const ORBITAL_BADGES: ReadonlyArray<OrbitalBadge> = [
  // Inner Orbit (R = 345px): generous breathing room around center stack
  { id: "stripe", name: "Stripe", ring: "inner", angleDeg: -148 },
  { id: "yc", name: "Y Combinator", ring: "inner", angleDeg: 154 },
  { id: "sequoia", name: "Sequoia", ring: "inner", angleDeg: -32 },
  { id: "openai", name: "OpenAI", ring: "inner", angleDeg: 26 },
  // Outer Orbit (R = 475px): wide balanced perimeter
  { id: "a16z", name: "a16z", ring: "outer", angleDeg: 184 },
  { id: "carta", name: "Carta", ring: "outer", angleDeg: 138 },
  { id: "mercury", name: "Mercury", ring: "outer", angleDeg: -4 },
  { id: "notion", name: "Notion", ring: "outer", angleDeg: 42 },
];

export const ORBITAL_STACK_CARDS: ReadonlyArray<OrbitalStackCard> = [
  {
    id: "cloudnest-expansion",
    entity: "CloudNest",
    actionText: "added",
    highlight: "+$4,250 MRR",
    meta: "5m ago · Stripe",
    avatarInitials: "CN",
    avatarTone: "ink",
    kind: "matrix",
    matrixCols: [
      { active: 1, added: 1 },
      { active: 2, added: 0 },
      { active: 2, added: 1 },
      { active: 3, added: 0 },
      { active: 3, added: 1 },
      { active: 3, added: 1 },
    ],
  },
  {
    id: "elena-screening",
    entity: "Elena Rostova",
    actionText: "scored",
    highlight: "AcquiredFlow · 91",
    meta: "24m ago · AI Screening",
    avatarInitials: "ER",
    avatarTone: "emerald",
    kind: "screening",
    convictionCells: 4,
  },
  {
    id: "ledger-parity",
    entity: "Metrica Ledger",
    actionText: "verified",
    highlight: "#evt_9412",
    meta: "1h ago · Audit Rail",
    avatarInitials: "ML",
    avatarTone: "slate",
    kind: "ledger",
  },
];

export const ORBITAL_TRUST_LOGOS: ReadonlyArray<TrustWordmark> = [
  { name: "Y Combinator", styleClass: "font-semibold tracking-[-0.02em] text-sm" },
  { name: "SEQUOIA", styleClass: "font-semibold tracking-[0.14em] text-xs" },
  { name: "a16z", styleClass: "font-bold tracking-[-0.04em] text-base" },
  { name: "stripe", styleClass: "font-bold tracking-[-0.03em] text-base" },
  { name: "carta", styleClass: "font-semibold tracking-[-0.02em] text-base" },
  { name: "Mercury", styleClass: "font-medium tracking-[0.02em] text-sm" },
  { name: "Ramp", styleClass: "font-semibold tracking-[-0.02em] text-sm" },
  { name: "OpenAI", styleClass: "font-semibold tracking-[-0.02em] text-sm" },
  { name: "Linear", styleClass: "font-medium tracking-[-0.015em] text-sm" },
];
