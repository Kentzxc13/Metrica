export type CockpitTimeframe = "Weekly" | "Monthly" | "Yearly";

export interface CockpitKpiCard {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  readonly growth: string;
  readonly sparkHeights: ReadonlyArray<number>;
  readonly peakIndex: number;
}

export interface CockpitMatrixCol {
  readonly activeCells: number;
  readonly newCells: number;
}

export interface CockpitNeedleBar {
  readonly id: string;
  readonly date: string;
  readonly basePx: number;
  readonly expansionPx: number;
  readonly total: string;
}

export interface BenchmarkRow {
  readonly id: string;
  readonly initial: string;
  readonly name: string;
  readonly sector: string;
  readonly mrr: string;
  readonly mrrGrowth: string;
  readonly churnRate: string;
  readonly highChurn?: boolean;
  readonly ltv: string;
  readonly ltvCac: string;
  readonly subscribers: string;
  readonly status: "Outperforming" | "Moderate" | "At Risk";
}

export interface ScreeningDealCard {
  readonly id: string;
  readonly name: string;
  readonly sector: string;
  readonly tier: "Outperforming" | "High Churn Alert";
  readonly arr: string;
  readonly yoyGrowth: string;
  readonly churnRate: string;
  readonly valuation: string;
  readonly highChurn?: boolean;
  readonly verificationDetail: string;
  readonly thesis: string;
}

export interface CapTableRow {
  readonly id: string;
  readonly venture: string;
  readonly sector: string;
  readonly stageClass: string;
  readonly capitalInvested: string;
  readonly ownershipPct: string;
  readonly postMoneyVal: string;
  readonly holdingNetValue: string;
  readonly moic: string;
  readonly rights: string;
}

export interface AuditLedgerRow {
  readonly id: string;
  readonly timestampUtc: string;
  readonly eventCode: string;
  readonly eventName: string;
  readonly customer: string;
  readonly workspace: string;
  readonly mrrMovement: string;
  readonly positive: boolean;
  readonly gateway: string;
  readonly status: "Processed" | "Verified" | "Replayed";
}

export interface PipelineConnectorRow {
  readonly id: string;
  readonly pipeline: string;
  readonly venture: string;
  readonly protocol: string;
  readonly endpoint: string;
  readonly sha256: string;
  readonly latency: string;
  readonly status: "Healthy";
}

export interface GovernanceMilestone {
  readonly id: string;
  readonly quarter: string;
  readonly company: string;
  readonly date: string;
  readonly status: "Ready" | "Scheduled" | "Signed";
}

export interface PrincipleItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly proof: string;
}

export const COCKPIT_KPI_CARDS: ReadonlyArray<CockpitKpiCard> = [
  {
    id: "revenue",
    label: "Total Revenue",
    value: "$184,920",
    growth: "+18.4% last month",
    sparkHeights: [12, 18, 16, 24, 30],
    peakIndex: 4,
  },
  {
    id: "orders",
    label: "Total Orders",
    value: "1,428",
    unit: "Invoices",
    growth: "+11.2% last month",
    sparkHeights: [14, 20, 26, 22, 28],
    peakIndex: 4,
  },
  {
    id: "customers",
    label: "New Customers",
    value: "312",
    unit: "New Users",
    growth: "+14.6% last month",
    sparkHeights: [12, 26, 30, 18, 16],
    peakIndex: 2,
  },
  {
    id: "conversion",
    label: "Conversion Rate",
    value: "4.82%",
    growth: "+0.9% last month",
    sparkHeights: [12, 16, 22, 30, 20],
    peakIndex: 3,
  },
];

export const COCKPIT_MATRIX_SERIES: Record<
  CockpitTimeframe,
  {
    readonly headline: string;
    readonly existingTotal: string;
    readonly newTotal: string;
    readonly monthLabels: ReadonlyArray<string>;
    readonly cols: ReadonlyArray<CockpitMatrixCol>;
  }
> = {
  Weekly: {
    headline: "$46,840",
    existingTotal: "$34,120",
    newTotal: "$12,720",
    monthLabels: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
    cols: [
      { active: 4, added: 1 }, { active: 5, added: 1 }, { active: 4, added: 2 }, { active: 6, added: 1 },
      { active: 5, added: 2 }, { active: 7, added: 1 }, { active: 6, added: 2 }, { active: 8, added: 1 },
      { active: 7, added: 2 }, { active: 6, added: 1 }, { active: 8, added: 2 }, { active: 9, added: 1 },
      { active: 7, added: 2 }, { active: 8, added: 2 }, { active: 9, added: 2 }, { active: 8, added: 1 },
      { active: 7, added: 2 }, { active: 9, added: 2 }, { active: 10, added: 1 }, { active: 9, added: 2 },
      { active: 8, added: 2 },
    ].map((c) => ({ activeCells: c.active, newCells: c.added })),
  },
  Monthly: {
    headline: "$184,920",
    existingTotal: "$136,400",
    newTotal: "$48,520",
    monthLabels: ["SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"],
    cols: [
      { active: 3, added: 1 }, { active: 4, added: 1 }, { active: 5, added: 1 }, { active: 4, added: 2 },
      { active: 5, added: 2 }, { active: 6, added: 1 }, { active: 5, added: 2 }, { active: 7, added: 1 },
      { active: 6, added: 2 }, { active: 7, added: 2 }, { active: 8, added: 1 }, { active: 7, added: 2 },
      { active: 8, added: 2 }, { active: 9, added: 1 }, { active: 8, added: 2 }, { active: 9, added: 2 },
      { active: 10, added: 1 }, { active: 9, added: 2 }, { active: 10, added: 2 }, { active: 11, added: 1 },
      { active: 10, added: 2 },
    ].map((c) => ({ activeCells: c.active, newCells: c.added })),
  },
  Yearly: {
    headline: "$2,219,040",
    existingTotal: "$1,688,400",
    newTotal: "$530,640",
    monthLabels: ["Q1", "Q2", "Q3", "Q4", "Q1", "Q2", "Q3"],
    cols: [
      { active: 2, added: 1 }, { active: 3, added: 1 }, { active: 3, added: 2 }, { active: 4, added: 1 },
      { active: 5, added: 1 }, { active: 5, added: 2 }, { active: 6, added: 1 }, { active: 6, added: 2 },
      { active: 7, added: 2 }, { active: 7, added: 1 }, { active: 8, added: 2 }, { active: 8, added: 2 },
      { active: 9, added: 1 }, { active: 9, added: 2 }, { active: 10, added: 1 }, { active: 10, added: 2 },
      { active: 10, added: 2 }, { active: 11, added: 1 }, { active: 11, added: 2 }, { active: 11, added: 2 },
      { active: 12, added: 1 },
    ].map((c) => ({ activeCells: c.active, newCells: c.added })),
  },
};

export const COCKPIT_NEEDLE_BARS: ReadonlyArray<CockpitNeedleBar> = [
  { id: "n1", date: "03 JAN", basePx: 62, expansionPx: 28, total: "$14.2k" },
  { id: "n2", date: "06 JAN", basePx: 74, expansionPx: 34, total: "$16.8k" },
  { id: "n3", date: "09 JAN", basePx: 68, expansionPx: 30, total: "$15.4k" },
  { id: "n4", date: "12 JAN", basePx: 88, expansionPx: 42, total: "$19.6k" },
  { id: "n5", date: "15 JAN", basePx: 96, expansionPx: 46, total: "$21.4k" },
  { id: "n6", date: "18 JAN", basePx: 112, expansionPx: 54, total: "$24.8k" },
  { id: "n7", date: "21 JAN", basePx: 92, expansionPx: 40, total: "$20.1k" },
  { id: "n8", date: "24 JAN", basePx: 104, expansionPx: 48, total: "$22.9k" },
  { id: "n9", date: "26 JAN", basePx: 84, expansionPx: 38, total: "$18.7k" },
  { id: "n10", date: "28 JAN", basePx: 118, expansionPx: 56, total: "$26.1k" },
  { id: "n11", date: "30 JAN", basePx: 126, expansionPx: 60, total: "$28.4k" },
];

export const BENCHMARK_ROWS: ReadonlyArray<BenchmarkRow> = [
  {
    id: "cloudnest",
    initial: "CN",
    name: "CloudNest Inc.",
    sector: "B2B Cloud Infra",
    mrr: "$184,920",
    mrrGrowth: "+18.4% MoM",
    churnRate: "1.8%",
    ltv: "$42,800",
    ltvCac: "6.4x",
    subscribers: "1,428",
    status: "Outperforming",
  },
  {
    id: "acquiredflow",
    initial: "AF",
    name: "AcquiredFlow",
    sector: "Cross-Border FinOps",
    mrr: "$142,600",
    mrrGrowth: "+14.1% MoM",
    churnRate: "2.9%",
    ltv: "$31,400",
    ltvCac: "5.1x",
    subscribers: "964",
    status: "Outperforming",
  },
  {
    id: "nexusdata",
    initial: "ND",
    name: "NexusData Labs",
    sector: "Enterprise ETL",
    mrr: "$98,400",
    mrrGrowth: "+6.2% MoM",
    churnRate: "4.6%",
    ltv: "$19,200",
    ltvCac: "3.4x",
    subscribers: "612",
    status: "Moderate",
  },
  {
    id: "quickbill",
    initial: "QB",
    name: "QuickBill SaaS",
    sector: "SMB Billing",
    mrr: "$64,150",
    mrrGrowth: "-2.4% MoM",
    churnRate: "18.5%",
    highChurn: true,
    ltv: "$6,900",
    ltvCac: "1.6x",
    subscribers: "418",
    status: "At Risk",
  },
];

export const SCREENING_DEALS: ReadonlyArray<ScreeningDealCard> = [
  {
    id: "deal-acquiredflow",
    name: "AcquiredFlow",
    sector: "Cross-Border Treasury · Series A",
    tier: "Outperforming",
    arr: "$1.71M",
    yoyGrowth: "+168%",
    churnRate: "2.9%",
    valuation: "$24.0M",
    verificationDetail: "Stripe Live Verified",
    thesis:
      "Net expansion driven by multi-entity treasury tiers with 5.1x LTV:CAC and sub-9 month payback.",
  },
  {
    id: "deal-quickbill",
    name: "QuickBill SaaS",
    sector: "SMB Invoicing · Seed+",
    tier: "High Churn Alert",
    arr: "$770k",
    yoyGrowth: "+31%",
    churnRate: "18.5%",
    valuation: "$9.5M",
    highChurn: true,
    verificationDetail: "Webhook Audit Flag",
    thesis:
      "Monthly SMB cohort decay breaches 10% threshold; requires annual contract lock-in prior to follow-on.",
  },
];

export const CAPTABLE_ROWS: ReadonlyArray<CapTableRow> = [
  {
    id: "cap-cn",
    venture: "CloudNest Inc.",
    sector: "B2B Cloud Infra",
    stageClass: "Series A · Pref A-1",
    capitalInvested: "$4.50M",
    ownershipPct: "18.4%",
    postMoneyVal: "$42.0M",
    holdingNetValue: "$7.73M",
    moic: "1.72x",
    rights: "Board Seat · Pro-Rata",
  },
  {
    id: "cap-af",
    venture: "AcquiredFlow",
    sector: "Cross-Border FinOps",
    stageClass: "Series A · Pref A",
    capitalInvested: "$3.20M",
    ownershipPct: "14.2%",
    postMoneyVal: "$28.5M",
    holdingNetValue: "$4.05M",
    moic: "1.27x",
    rights: "Observer · Info Rights",
  },
  {
    id: "cap-nd",
    venture: "NexusData Labs",
    sector: "Enterprise ETL",
    stageClass: "Seed · SAFE Cap",
    capitalInvested: "$1.50M",
    ownershipPct: "11.0%",
    postMoneyVal: "$16.0M",
    holdingNetValue: "$1.76M",
    moic: "1.17x",
    rights: "Pro-Rata · MFN",
  },
];

export const AUDIT_LEDGER_ROWS: ReadonlyArray<AuditLedgerRow> = [
  {
    id: "led-1",
    timestampUtc: "14:22:08 UTC",
    eventCode: "evt_94a1",
    eventName: "invoice.payment_succeeded",
    customer: "Madelyn Lubin",
    workspace: "CloudNest Inc.",
    mrrMovement: "+$4,250",
    positive: true,
    gateway: "Stripe Live",
    status: "Verified",
  },
  {
    id: "led-2",
    timestampUtc: "14:19:41 UTC",
    eventCode: "evt_94a2",
    eventName: "customer.subscription.updated",
    customer: "Abram Bergson",
    workspace: "AcquiredFlow",
    mrrMovement: "+$1,750",
    positive: true,
    gateway: "Stripe Live",
    status: "Processed",
  },
  {
    id: "led-3",
    timestampUtc: "14:11:03 UTC",
    eventCode: "evt_9412",
    eventName: "invoice.payment_failed",
    customer: "Kierra Vance",
    workspace: "QuickBill SaaS",
    mrrMovement: "-$890",
    positive: false,
    gateway: "Smart Dunning",
    status: "Replayed",
  },
];

export const PIPELINE_ROWS: ReadonlyArray<PipelineConnectorRow> = [
  {
    id: "pipe-1",
    pipeline: "Stripe Billing Stream",
    venture: "CloudNest Inc.",
    protocol: "HTTPS Webhook",
    endpoint: "/api/webhooks/stripe?c=cloudnest",
    sha256: "sha256:whsec_94a1...f8c2",
    latency: "34ms · 1.2k/hr",
    status: "Healthy",
  },
  {
    id: "pipe-2",
    pipeline: "Treasury Event Rail",
    venture: "AcquiredFlow",
    protocol: "HTTPS Webhook",
    endpoint: "/api/webhooks/stripe?c=acquiredflow",
    sha256: "sha256:whsec_71b4...d3a9",
    latency: "41ms · 840/hr",
    status: "Healthy",
  },
  {
    id: "pipe-3",
    pipeline: "Billing Audit Feed",
    venture: "QuickBill SaaS",
    protocol: "HTTPS Webhook",
    endpoint: "/api/webhooks/stripe?c=quickbill",
    sha256: "sha256:whsec_38e0...c11e",
    latency: "38ms · 490/hr",
    status: "Healthy",
  },
];

export const GOVERNANCE_MILESTONES: ReadonlyArray<GovernanceMilestone> = [
  { id: "gm-1", quarter: "Q4", company: "CloudNest Inc.", date: "Nov 28", status: "Ready" },
  { id: "gm-2", quarter: "Q4", company: "AcquiredFlow", date: "Dec 04", status: "Scheduled" },
  { id: "gm-3", quarter: "Q1", company: "NexusData Labs", date: "Jan 15", status: "Signed" },
];

export const GOVERNANCE_CHECKLIST: ReadonlyArray<{ readonly label: string; readonly done: boolean }> = [
  { label: "Stripe webhook ledger parity verified (0 orphans)", done: true },
  { label: "Updated Q4 ARR waterfall & cohort matrix attached", done: true },
  { label: "AI strategic burn & hiring probes generated", done: true },
];

export const V2_PRINCIPLES: ReadonlyArray<PrincipleItem> = [
  {
    id: "event-truth",
    title: "Truth at the Event Layer",
    description:
      "Every MRR, churn, and cohort figure derives mathematically from append-only checkout and billing events—never manual spreadsheet overrides.",
    proof: "0 manual edits · 100% lineage",
  },
  {
    id: "idempotency",
    title: "Deterministic Idempotency",
    description:
      "Retried and out-of-order Stripe webhooks are deduplicated by cryptographic event ID so delayed payloads never corrupt historical cohorts.",
    proof: "SHA-256 verified · Out-of-order safe",
  },
  {
    id: "auditability",
    title: "Sub-Second Auditability",
    description:
      "Replay raw webhook streams on demand during partner or board reviews to verify every dollar on the P&L in under 40ms.",
    proof: "< 40ms replay · SOC2 export ready",
  },
];
