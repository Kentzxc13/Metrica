export interface NavAnchor {
  readonly label: string;
  readonly href: string;
}

export interface HeroKpi {
  readonly label: string;
  readonly value: string;
  readonly delta: string;
  readonly positive: boolean;
}

export interface HeroNeedleBar {
  readonly month: string;
  readonly heightPct: number;
  readonly highlight?: boolean;
}

export interface HeroTickerRow {
  readonly company: string;
  readonly sector: string;
  readonly arr: string;
  readonly ndr: string;
  readonly status: "Healthy" | "Watch";
}

export interface ProofMetric {
  readonly id: string;
  readonly prefix?: string;
  readonly target: number;
  readonly decimals: number;
  readonly suffix: string;
  readonly label: string;
  readonly staticDisplay: string;
}

export type TelemetryVisualKind = "telemetry" | "screening" | "captable" | "governance";

export interface TelemetryChapter {
  readonly id: string;
  readonly label: string;
  readonly index: string;
  readonly code: string;
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly ctaLabel: string;
  readonly visualKind: TelemetryVisualKind;
}

export interface ScreeningMetric {
  readonly label: string;
  readonly score: number;
  readonly note: string;
}

export interface CapTableSlice {
  readonly holder: string;
  readonly pct: number;
  readonly postSeriesBPct: number;
  readonly toneClass: string;
}

export interface LedgerEventRow {
  readonly id: string;
  readonly eventType: string;
  readonly amount: string;
  readonly timestamp: string;
  readonly status: "VERIFIED" | "REPLAYED";
}

export interface BentoCapability {
  readonly id: string;
  readonly spanClass: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly href?: string;
  readonly ctaLabel?: string;
  readonly kind: "integrations" | "comparison" | "ledger" | "precision";
}

export interface FooterLink {
  readonly label: string;
  readonly href: string;
}

export const NAV_ANCHORS: ReadonlyArray<NavAnchor> = [
  { label: "Telemetry", href: "#telemetry" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Architecture", href: "#architecture" },
];

export const HERO_KPIS: ReadonlyArray<HeroKpi> = [
  {
    label: "NET PORTFOLIO ARR",
    value: "$48.2M",
    delta: "+28.4% ↑",
    positive: true,
  },
  {
    label: "NET DOLLAR RETENTION",
    value: "124.6%",
    delta: "+4.2% ↑",
    positive: true,
  },
  {
    label: "BURN MULTIPLE",
    value: "0.82x",
    delta: "-0.14x ↓",
    positive: true,
  },
];

export const HERO_NEEDLE_BARS: ReadonlyArray<HeroNeedleBar> = [
  { month: "Jan", heightPct: 38 },
  { month: "Feb", heightPct: 44 },
  { month: "Mar", heightPct: 49 },
  { month: "Apr", heightPct: 53 },
  { month: "May", heightPct: 61 },
  { month: "Jun", heightPct: 58 },
  { month: "Jul", heightPct: 67 },
  { month: "Aug", heightPct: 74 },
  { month: "Sep", heightPct: 79 },
  { month: "Oct", heightPct: 85, highlight: true },
  { month: "Nov", heightPct: 91, highlight: true },
  { month: "Dec", heightPct: 96, highlight: true },
];

export const HERO_TICKER_ROWS: ReadonlyArray<HeroTickerRow> = [
  {
    company: "Northstar Cloud",
    sector: "B2B Infra",
    arr: "$19.4M",
    ndr: "131.2%",
    status: "Healthy",
  },
  {
    company: "Vektor AI",
    sector: "DevTools",
    arr: "$16.8M",
    ndr: "126.4%",
    status: "Healthy",
  },
  {
    company: "Helios Ledger",
    sector: "FinOps",
    arr: "$12.0M",
    ndr: "114.8%",
    status: "Watch",
  },
];

export const PROOF_METRICS: ReadonlyArray<ProofMetric> = [
  {
    id: "arr-tracked",
    prefix: "$",
    target: 4.2,
    decimals: 1,
    suffix: "B+",
    label: "PORTFOLIO ARR TRACKED",
    staticDisplay: "$4.2B+",
  },
  {
    id: "median-ndr",
    target: 124.6,
    decimals: 1,
    suffix: "%",
    label: "MEDIAN NET RETENTION",
    staticDisplay: "124.6%",
  },
  {
    id: "replay-latency",
    prefix: "< ",
    target: 40,
    decimals: 0,
    suffix: "ms",
    label: "LEDGER REPLAY LATENCY",
    staticDisplay: "< 40ms",
  },
  {
    id: "event-parity",
    target: 100,
    decimals: 0,
    suffix: "%",
    label: "AUDIT-READY EVENT PARITY",
    staticDisplay: "100%",
  },
];

export const TELEMETRY_CHAPTERS: ReadonlyArray<TelemetryChapter> = [
  {
    id: "telemetry",
    label: "chapter-1",
    index: "01",
    code: "MOD_01 // TELEMETRY",
    title: "Live SaaS Telemetry",
    description:
      "ARR waterfalls, cohort retention matrices, and burn runway without spreadsheet lag.",
    href: "/dashboard",
    ctaLabel: "Open dashboard",
    visualKind: "telemetry",
  },
  {
    id: "screening",
    label: "chapter-2",
    index: "02",
    code: "MOD_02 // AI SCREENING",
    title: "AI Deal Screening",
    description:
      "Automated thesis scoring, red-flag extraction, and comparable benchmarking in seconds.",
    href: "/ai-screening",
    ctaLabel: "Open AI screening",
    visualKind: "screening",
  },
  {
    id: "captable",
    label: "chapter-3",
    index: "03",
    code: "MOD_03 // CAP TABLE",
    title: "Cap Table & Dilution",
    description:
      "Scenario-test priced rounds, SAFEs, and liquidation preferences with exact ownership math.",
    href: "/captable",
    ctaLabel: "Open cap table",
    visualKind: "captable",
  },
  {
    id: "governance",
    label: "chapter-4",
    index: "04",
    code: "MOD_04 // GOVERNANCE",
    title: "Governance & Immutable Ledger",
    description:
      "Commitment tracking, Stripe webhook parity, and deterministic event replay.",
    href: "/governance",
    ctaLabel: "Open governance",
    visualKind: "governance",
  },
];

export const CHAPTER_VISUAL_DATA = {
  telemetryBars: [34, 42, 48, 52, 60, 56, 68, 72, 79, 86, 92, 98] as ReadonlyArray<number>,
  cohortGrid: [
    100, 98, 96, 95, 94, 93,
    100, 99, 97, 96, 95, 94,
    100, 97, 95, 93, 92, 91,
    100, 98, 97, 96, 95, 95,
  ] as ReadonlyArray<number>,
  screeningScore: 91,
  screeningVerdict: "STRONG CONVICTION",
  screeningMetrics: [
    { label: "Unit Economics", score: 94, note: "LTV:CAC 5.8x" },
    { label: "Retention Durability", score: 91, note: "NDR 126.4%" },
    { label: "Burn Efficiency", score: 88, note: "0.78x multiple" },
  ] as ReadonlyArray<ScreeningMetric>,
  screeningFlag: "CAC payback drifted +1.4mo in mid-market Q3 cohort; enterprise segment unaffected.",
  capTableSlices: [
    { holder: "Founders", pct: 54.2, postSeriesBPct: 48.0, toneClass: "bg-zinc-100" },
    { holder: "Series A", pct: 24.8, postSeriesBPct: 22.0, toneClass: "bg-emerald-500" },
    { holder: "Seed", pct: 12.0, postSeriesBPct: 10.6, toneClass: "bg-zinc-500" },
    { holder: "Option Pool", pct: 9.0, postSeriesBPct: 8.0, toneClass: "bg-zinc-700" },
  ] as ReadonlyArray<CapTableSlice>,
  capTableRoundDelta: "-11.4% simulated Series B dilution",
  ledgerEvents: [
    {
      id: "evt_94a1",
      eventType: "stripe.invoice.paid",
      amount: "+$42,000",
      timestamp: "14:22:08 UTC",
      status: "VERIFIED",
    },
    {
      id: "evt_94a2",
      eventType: "stripe.subscription.updated",
      amount: "+$14,500",
      timestamp: "14:19:41 UTC",
      status: "VERIFIED",
    },
    {
      id: "evt_94a3",
      eventType: "governance.commitment.signed",
      amount: "Q4 OKR #08",
      timestamp: "14:11:03 UTC",
      status: "VERIFIED",
    },
    {
      id: "evt_94a4",
      eventType: "ledger.replay.checkpoint",
      amount: "sha256:9f2c",
      timestamp: "14:00:00 UTC",
      status: "REPLAYED",
    },
  ] as ReadonlyArray<LedgerEventRow>,
} as const;

export const BENTO_CAPABILITIES: ReadonlyArray<BentoCapability> = [
  {
    id: "integrations",
    spanClass: "md:col-span-3",
    eyebrow: "DATA PIPELINES",
    title: "Direct ERP & Billing Sync",
    description:
      "Webhook-backed ingestion from billing, accounting, and equity registries with SHA-256 verification.",
    href: "/integrations",
    ctaLabel: "Inspect pipelines",
    kind: "integrations",
  },
  {
    id: "comparison",
    spanClass: "md:col-span-3",
    eyebrow: "BENCHMARKING",
    title: "Side-by-Side Portfolio Comparison",
    description:
      "Rank portfolio companies across Rule of 40, net retention, and CAC payback in one tabular grid.",
    href: "/comparison",
    ctaLabel: "Compare portfolio",
    kind: "comparison",
  },
  {
    id: "ledger",
    spanClass: "md:col-span-2",
    eyebrow: "AUDITABILITY",
    title: "Transaction & Webhook Ledger",
    description:
      "Replay any raw Stripe or billing event deterministically to audit every dollar on the P&L.",
    href: "/ledger",
    ctaLabel: "Open ledger",
    kind: "ledger",
  },
  {
    id: "precision",
    spanClass: "md:col-span-4",
    eyebrow: "ARCHITECTURE",
    title: "Zero-Fatigue Swiss Precision",
    description:
      "Built for six-hour IC sessions: 1px hairlines, tabular-nums decimal alignment, keyboard shortcuts, and deterministic state.",
    kind: "precision",
  },
];

export const FOOTER_LINKS: ReadonlyArray<FooterLink> = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "AI Screening", href: "/ai-screening" },
  { label: "Cap Table", href: "/captable" },
  { label: "Governance", href: "/governance" },
  { label: "Ledger", href: "/ledger" },
  { label: "Integrations", href: "/integrations" },
];
