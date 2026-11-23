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
  readonly parityHash?: string;
}

export interface TrustWordmark {
  readonly name: string;
  readonly styleClass: string;
}

export const ORBITAL_RINGS = {
  guideInnerRadius: 215,
  innerRadius: 310,
  outerRadius: 435,
  guideOuterRadius: 545,
} as const;

export const ORBITAL_NAV_LINKS: ReadonlyArray<OrbitalNavLink> = [
  { label: "Telemetry", href: "/dashboard" },
  { label: "AI Screening", href: "/ai-screening", badge: "NEW" },
  { label: "Cap Table", href: "/captable" },
  { label: "Governance", href: "/governance" },
  { label: "Ledger", href: "/ledger" },
];

export const ORBITAL_BADGES: ReadonlyArray<OrbitalBadge> = [
  // Inner Orbit (R = 310px): balanced left/right arc placement
  { id: "stripe", name: "Stripe", ring: "inner", angleDeg: -146 },
  { id: "yc", name: "Y Combinator", ring: "inner", angleDeg: 152 },
  { id: "sequoia", name: "Sequoia", ring: "inner", angleDeg: -34 },
  { id: "openai", name: "OpenAI", ring: "inner", angleDeg: 28 },
  // Outer Orbit (R = 435px): staggered perimeter arc placement
  { id: "a16z", name: "a16z", ring: "outer", angleDeg: 184 },
  { id: "carta", name: "Carta", ring: "outer", angleDeg: 136 },
  { id: "mercury", name: "Mercury", ring: "outer", angleDeg: -4 },
  { id: "notion", name: "Notion", ring: "outer", angleDeg: 44 },
];

export const ORBITAL_STACK_CARDS: ReadonlyArray<OrbitalStackCard> = [
  {
    id: "cloudnest-expansion",
    entity: "CloudNest Inc.",
    actionText: "net expansion",
    highlight: "+$4,250 MRR",
    meta: "5m ago · Stripe Webhook · Sales Trend",
    avatarInitials: "CN",
    avatarTone: "ink",
    kind: "matrix",
    matrixCols: [
      { active: 1, added: 1 },
      { active: 2, added: 1 },
      { active: 2, added: 1 },
      { active: 3, added: 0 },
      { active: 3, added: 1 },
      { active: 3, added: 1 },
      { active: 4, added: 1 },
      { active: 4, added: 1 },
    ],
  },
  {
    id: "elena-screening",
    entity: "Elena Rostova",
    actionText: "screened AcquiredFlow",
    highlight: "91 / 100",
    meta: "24m ago · AI Thesis Engine · NDR 126.4%",
    avatarInitials: "ER",
    avatarTone: "emerald",
    kind: "screening",
    convictionCells: 9,
  },
  {
    id: "ledger-parity",
    entity: "Metrica Ledger",
    actionText: "webhook parity",
    highlight: "100% Synced",
    meta: "1h ago · #evt_9412 · SHA-256 Audit Rail",
    avatarInitials: "ML",
    avatarTone: "slate",
    kind: "ledger",
    parityHash: "sha256:9f2c",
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
