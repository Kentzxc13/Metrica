export interface OrbitalNavLink {
  readonly label: string;
  readonly href: string;
  readonly badge?: string;
}

export type VentureLogoId =
  | "stripe"
  | "ycombinator"
  | "openai"
  | "linear"
  | "anthropic"
  | "coinbase"
  | "notion"
  | "figma";

export interface OrbitalBadge {
  readonly id: VentureLogoId;
  readonly name: string;
  readonly logoSrc: string;
  readonly ring: "inner" | "outer";
  readonly angleDeg: number;
  readonly sizeClass?: string;
}

export interface MatrixColumnData {
  readonly active: number;
  readonly added: number;
}

export type MockupCompanyLogoKind = "cloudnest" | "acquiredflow" | "metrica";

export interface OrbitalStackCard {
  readonly id: string;
  readonly entity: string;
  readonly actionText: string;
  readonly highlight: string;
  readonly meta: string;
  readonly logoKind: MockupCompanyLogoKind;
  readonly kind: "matrix" | "screening" | "ledger";
  readonly matrixCols?: ReadonlyArray<MatrixColumnData>;
  readonly convictionCells?: number;
}

export interface TrustWordmark {
  readonly name: string;
  readonly src: string;
  readonly heightClass: string;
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
  // Inner Orbit (R = 345px): official SVGs from SVGL & Simple Icons
  {
    id: "stripe",
    name: "Stripe",
    logoSrc: "/logos/stripe.svg",
    ring: "inner",
    angleDeg: -148,
    sizeClass: "h-7 w-7",
  },
  {
    id: "ycombinator",
    name: "Y Combinator",
    logoSrc: "/logos/ycombinator.svg",
    ring: "inner",
    angleDeg: 154,
    sizeClass: "h-7 w-7",
  },
  {
    id: "openai",
    name: "OpenAI",
    logoSrc: "/logos/openai.svg",
    ring: "inner",
    angleDeg: -32,
    sizeClass: "h-7 w-7",
  },
  {
    id: "linear",
    name: "Linear",
    logoSrc: "/logos/linear.svg",
    ring: "inner",
    angleDeg: 26,
    sizeClass: "h-7 w-7",
  },
  // Outer Orbit (R = 475px)
  {
    id: "anthropic",
    name: "Anthropic",
    logoSrc: "/logos/anthropic.svg",
    ring: "outer",
    angleDeg: 184,
    sizeClass: "h-7 w-7",
  },
  {
    id: "coinbase",
    name: "Coinbase",
    logoSrc: "/logos/coinbase.svg",
    ring: "outer",
    angleDeg: 138,
    sizeClass: "h-8 w-8",
  },
  {
    id: "notion",
    name: "Notion",
    logoSrc: "/logos/notion.svg",
    ring: "outer",
    angleDeg: -4,
    sizeClass: "h-8 w-8",
  },
  {
    id: "figma",
    name: "Figma",
    logoSrc: "/logos/figma.svg",
    ring: "outer",
    angleDeg: 42,
    sizeClass: "h-7 w-7",
  },
];

export const ORBITAL_STACK_CARDS: ReadonlyArray<OrbitalStackCard> = [
  {
    id: "cloudnest-expansion",
    entity: "CloudNest",
    actionText: "added",
    highlight: "+$4,250 MRR",
    meta: "5m ago · Stripe",
    logoKind: "cloudnest",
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
    entity: "AcquiredFlow",
    actionText: "scored",
    highlight: "91 / 100",
    meta: "24m ago · AI Screening",
    logoKind: "acquiredflow",
    kind: "screening",
    convictionCells: 4,
  },
  {
    id: "ledger-parity",
    entity: "Metrica Ledger",
    actionText: "verified",
    highlight: "#evt_9412",
    meta: "1h ago · Audit Rail",
    logoKind: "metrica",
    kind: "ledger",
  },
];

export const ORBITAL_TRUST_LOGOS: ReadonlyArray<TrustWordmark> = [
  { name: "Stripe", src: "/logos/stripe-wordmark.svg", heightClass: "h-[20px]" },
  { name: "OpenAI", src: "/logos/openai-wordmark.svg", heightClass: "h-[20px]" },
  { name: "Anthropic", src: "/logos/anthropic-wordmark.svg", heightClass: "h-[14px]" },
  { name: "Vercel", src: "/logos/vercel-wordmark.svg", heightClass: "h-[16px]" },
  { name: "Coinbase", src: "/logos/coinbase-wordmark.svg", heightClass: "h-[16px]" },
  { name: "Shopify", src: "/logos/shopify-wordmark.svg", heightClass: "h-[21px]" },
  { name: "Airbnb", src: "/logos/airbnb-wordmark.svg", heightClass: "h-[21px]" },
  { name: "PayPal", src: "/logos/paypal-wordmark.svg", heightClass: "h-[19px]" },
];
