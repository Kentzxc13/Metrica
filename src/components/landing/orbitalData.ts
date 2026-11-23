export interface OrbitalNavLink {
  readonly label: string;
  readonly href: string;
  readonly badge?: string;
}

export type IntegrationIconId =
  | "stripe"
  | "carta"
  | "quickbooks"
  | "netsuite"
  | "plaid"
  | "snowflake"
  | "linear"
  | "slack";

export interface OrbitalBadge {
  readonly id: IntegrationIconId;
  readonly name: string;
  readonly side: "left" | "right";
  readonly ring: "inner" | "outer";
  readonly topPct: number;
  readonly offsetPct: number;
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

export const ORBITAL_NAV_LINKS: ReadonlyArray<OrbitalNavLink> = [
  { label: "Telemetry", href: "/dashboard" },
  { label: "AI Screening", href: "/ai-screening", badge: "NEW" },
  { label: "Cap Table", href: "/captable" },
  { label: "Governance", href: "/governance" },
  { label: "Ledger", href: "/ledger" },
];

export const ORBITAL_BADGES: ReadonlyArray<OrbitalBadge> = [
  { id: "stripe", name: "Stripe", side: "left", ring: "inner", topPct: 16, offsetPct: 19 },
  { id: "carta", name: "Carta", side: "left", ring: "outer", topPct: 37, offsetPct: 9.5 },
  { id: "quickbooks", name: "QuickBooks", side: "left", ring: "inner", topPct: 50, offsetPct: 22.5 },
  { id: "netsuite", name: "NetSuite", side: "left", ring: "outer", topPct: 68, offsetPct: 12 },
  { id: "plaid", name: "Plaid", side: "right", ring: "inner", topPct: 16, offsetPct: 19 },
  { id: "snowflake", name: "Snowflake", side: "right", ring: "outer", topPct: 37, offsetPct: 9.5 },
  { id: "linear", name: "Linear", side: "right", ring: "inner", topPct: 50, offsetPct: 22.5 },
  { id: "slack", name: "Slack", side: "right", ring: "outer", topPct: 68, offsetPct: 12 },
];

export const ORBITAL_STACK_CARDS: ReadonlyArray<OrbitalStackCard> = [
  {
    id: "cloudnest-expansion",
    entity: "CloudNest Inc.",
    actionText: "added net expansion",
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
    entity: "Metrica Compliance",
    actionText: "verified webhook rail",
    highlight: "100% Parity",
    meta: "1h ago · #evt_9412 · SHA-256 Immutable Ledger",
    avatarInitials: "MC",
    avatarTone: "slate",
    kind: "ledger",
    parityHash: "sha256:9f2c",
  },
];

export const ORBITAL_TRUST_LOGOS: ReadonlyArray<string> = [
  "stripe",
  "carta",
  "QuickBooks",
  "NetSuite",
  "Plaid",
  "snowflake",
  "Linear",
  "slack",
];
