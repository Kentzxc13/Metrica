export type CockpitTimeframe = "Weekly" | "Monthly" | "Yearly";
export type BreakdownPeriod = "30D" | "90D" | "YTD";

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
  readonly colIndex: number;
  readonly activeCells: number;
  readonly newCells: number;
  readonly totalUsersFormatted: string;
  readonly revenueFormatted: string;
  readonly newUserFormatted: string;
  readonly existingUserFormatted: string;
}

export interface CockpitNeedleBar {
  readonly id: string;
  readonly date: string;
  readonly basePx: number;
  readonly expansionPx: number;
  readonly base: string;
  readonly expansion: string;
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
  readonly securityTitle: string;
  readonly securityDetail: string;
  readonly latency: string;
  readonly status: "Healthy";
}

export interface GovernanceChecklistItem {
  readonly label: string;
  readonly done: boolean;
}

export interface GovernanceMilestone {
  readonly id: string;
  readonly quarter: string;
  readonly company: string;
  readonly date: string;
  readonly status: "Ready" | "Scheduled" | "Signed";
  readonly agenda: string;
  readonly checklist: ReadonlyArray<GovernanceChecklistItem>;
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

// Dense 36-column x 14-row matrix series matching /dashboard's tactile micro-cell density
const WEEKLY_RAW: ReadonlyArray<[number, number]> = [
  [3,1],[4,1],[4,2],[5,1],[4,2],[5,2],[6,1],[5,2],[6,2],[7,1],[6,2],[7,2],
  [8,1],[7,2],[6,2],[7,2],[8,2],[9,1],[8,2],[7,2],[8,2],[9,2],[10,1],[9,2],
  [8,2],[9,2],[10,2],[11,1],[10,2],[9,2],[10,2],[11,2],[11,2],[10,2],[11,2],[12,1],
];

const MONTHLY_RAW: ReadonlyArray<[number, number]> = [
  [2,1],[3,1],[3,2],[4,1],[4,2],[5,1],[4,2],[5,2],[6,1],[5,2],[6,2],[7,1],
  [6,2],[7,2],[7,1],[8,2],[7,2],[8,2],[9,1],[8,2],[9,2],[9,2],[8,2],[9,2],
  [10,1],[9,2],[10,2],[10,2],[11,1],[10,2],[11,2],[11,2],[10,2],[11,2],[12,2],[11,2],
];

const YEARLY_RAW: ReadonlyArray<[number, number]> = [
  [1,1],[2,1],[2,1],[3,1],[3,2],[3,1],[4,1],[4,2],[5,1],[5,2],[5,1],[6,2],
  [6,1],[6,2],[7,1],[7,2],[7,2],[8,1],[8,2],[8,2],[9,1],[9,2],[9,2],[10,1],
  [9,2],[10,2],[10,2],[11,1],[10,2],[11,2],[11,2],[12,1],[11,2],[12,2],[12,2],[13,1],
];

const toMatrixCols = (
  raw: ReadonlyArray<[number, number]>,
  revMultiplier: number,
  userMultiplier: number
): ReadonlyArray<CockpitMatrixCol> =>
  raw.map(([activeCells, newCells], colIndex) => {
    const existingUsers = Math.round(activeCells * userMultiplier);
    const newUsers = Math.round(newCells * userMultiplier);
    const totalUsers = existingUsers + newUsers;
    const rev = Math.round((activeCells * 1.15 + newCells * 0.95) * revMultiplier);
    return {
      colIndex,
      activeCells,
      newCells,
      totalUsersFormatted: totalUsers.toLocaleString(),
      revenueFormatted: `$${rev.toLocaleString()}`,
      newUserFormatted: `${newUsers.toLocaleString()} Users`,
      existingUserFormatted: `${existingUsers.toLocaleString()} Users`,
    };
  });

export const COCKPIT_MATRIX_SERIES: Record<
  CockpitTimeframe,
  {
    readonly headline: string;
    readonly existingTotal: string;
    readonly newTotal: string;
    readonly ticks: ReadonlyArray<string>;
    readonly monthLabels: ReadonlyArray<string>;
    readonly cols: ReadonlyArray<CockpitMatrixCol>;
  }
> = {
  Weekly: {
    headline: "$46,840",
    existingTotal: "$34,120",
    newTotal: "$12,720",
    ticks: ["260", "200", "130", "65", "0"],
    monthLabels: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
    cols: toMatrixCols(WEEKLY_RAW, 165, 18),
  },
  Monthly: {
    headline: "$184,920",
    existingTotal: "$136,400",
    newTotal: "$48,520",
    ticks: ["600", "450", "300", "150", "0"],
    monthLabels: ["SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"],
    cols: toMatrixCols(MONTHLY_RAW, 540, 42),
  },
  Yearly: {
    headline: "$2,219,040",
    existingTotal: "$1,688,400",
    newTotal: "$530,640",
    ticks: ["2.2k", "1.6k", "1.1k", "550", "0"],
    monthLabels: ["Q1", "Q2", "Q3", "Q4", "Q1", "Q2", "Q3"],
    cols: toMatrixCols(YEARLY_RAW, 6420, 145),
  },
};

export const COCKPIT_NEEDLE_BARS: ReadonlyArray<CockpitNeedleBar> = [
  { id: "n1", date: "03 JAN", basePx: 64, expansionPx: 26, base: "$9.4k", expansion: "$4.8k", total: "$14.2k" },
  { id: "n2", date: "06 JAN", basePx: 76, expansionPx: 32, base: "$11.1k", expansion: "$5.7k", total: "$16.8k" },
  { id: "n3", date: "09 JAN", basePx: 70, expansionPx: 28, base: "$10.2k", expansion: "$5.2k", total: "$15.4k" },
  { id: "n4", date: "12 JAN", basePx: 92, expansionPx: 38, base: "$12.8k", expansion: "$6.8k", total: "$19.6k" },
  { id: "n5", date: "15 JAN", basePx: 100, expansionPx: 42, base: "$13.9k", expansion: "$7.5k", total: "$21.4k" },
  { id: "n6", date: "18 JAN", basePx: 118, expansionPx: 48, base: "$16.2k", expansion: "$8.6k", total: "$24.8k" },
  { id: "n7", date: "21 JAN", basePx: 94, expansionPx: 38, base: "$13.1k", expansion: "$7.0k", total: "$20.1k" },
  { id: "n8", date: "24 JAN", basePx: 108, expansionPx: 44, base: "$14.9k", expansion: "$8.0k", total: "$22.9k" },
  { id: "n9", date: "26 JAN", basePx: 86, expansionPx: 36, base: "$12.2k", expansion: "$6.5k", total: "$18.7k" },
  { id: "n10", date: "28 JAN", basePx: 124, expansionPx: 50, base: "$17.0k", expansion: "$9.1k", total: "$26.1k" },
  { id: "n11", date: "30 JAN", basePx: 132, expansionPx: 54, base: "$18.5k", expansion: "$9.9k", total: "$28.4k" },
];

export const COCKPIT_BREAKDOWN_SERIES: Record<
  BreakdownPeriod,
  {
    readonly total: string;
    readonly baseTotal: string;
    readonly expansionTotal: string;
    readonly baseShare: string;
    readonly expansionShare: string;
    readonly startDate: string;
    readonly endDate: string;
    readonly bars: ReadonlyArray<CockpitNeedleBar>;
  }
> = {
  "30D": {
    total: "$228,400",
    baseTotal: "$148,460",
    expansionTotal: "$79,940",
    baseShare: "65%",
    expansionShare: "35%",
    startDate: "1 JAN",
    endDate: "30 JAN 2025",
    bars: COCKPIT_NEEDLE_BARS,
  },
  "90D": {
    total: "$642,800",
    baseTotal: "$398,536",
    expansionTotal: "$244,264",
    baseShare: "62%",
    expansionShare: "38%",
    startDate: "1 NOV",
    endDate: "30 JAN 2025",
    bars: [
      { id: "q1", date: "08 NOV", basePx: 56, expansionPx: 30, base: "$32.4k", expansion: "$17.6k", total: "$50.0k" },
      { id: "q2", date: "16 NOV", basePx: 68, expansionPx: 34, base: "$35.8k", expansion: "$20.2k", total: "$56.0k" },
      { id: "q3", date: "24 NOV", basePx: 74, expansionPx: 38, base: "$37.2k", expansion: "$21.8k", total: "$59.0k" },
      { id: "q4", date: "02 DEC", basePx: 82, expansionPx: 42, base: "$39.5k", expansion: "$23.4k", total: "$62.9k" },
      { id: "q5", date: "10 DEC", basePx: 90, expansionPx: 44, base: "$41.2k", expansion: "$25.0k", total: "$66.2k" },
      { id: "q6", date: "18 DEC", basePx: 104, expansionPx: 52, base: "$45.0k", expansion: "$27.8k", total: "$72.8k" },
      { id: "q7", date: "26 DEC", basePx: 86, expansionPx: 40, base: "$38.9k", expansion: "$22.1k", total: "$61.0k" },
      { id: "q8", date: "04 JAN", basePx: 98, expansionPx: 48, base: "$43.1k", expansion: "$26.4k", total: "$69.5k" },
      { id: "q9", date: "12 JAN", basePx: 110, expansionPx: 52, base: "$46.4k", expansion: "$28.9k", total: "$75.3k" },
      { id: "q10", date: "20 JAN", basePx: 116, expansionPx: 56, base: "$48.2k", expansion: "$30.4k", total: "$78.6k" },
      { id: "q11", date: "30 JAN", basePx: 126, expansionPx: 58, base: "$51.4k", expansion: "$32.1k", total: "$83.5k" },
    ],
  },
  YTD: {
    total: "$2,219,040",
    baseTotal: "$1,331,424",
    expansionTotal: "$887,616",
    baseShare: "60%",
    expansionShare: "40%",
    startDate: "Q1 2024",
    endDate: "Q1 2025",
    bars: [
      { id: "y1", date: "FEB 24", basePx: 48, expansionPx: 24, base: "$92k", expansion: "$54k", total: "$146k" },
      { id: "y2", date: "MAR 24", basePx: 58, expansionPx: 28, base: "$104k", expansion: "$62k", total: "$166k" },
      { id: "y3", date: "APR 24", basePx: 66, expansionPx: 32, base: "$112k", expansion: "$68k", total: "$180k" },
      { id: "y4", date: "MAY 24", basePx: 76, expansionPx: 38, base: "$121k", expansion: "$76k", total: "$197k" },
      { id: "y5", date: "JUN 24", basePx: 82, expansionPx: 42, base: "$128k", expansion: "$84k", total: "$212k" },
      { id: "y6", date: "JUL 24", basePx: 92, expansionPx: 48, base: "$139k", expansion: "$92k", total: "$231k" },
      { id: "y7", date: "AUG 24", basePx: 98, expansionPx: 50, base: "$146k", expansion: "$98k", total: "$244k" },
      { id: "y8", date: "SEP 24", basePx: 108, expansionPx: 54, base: "$158k", expansion: "$106k", total: "$264k" },
      { id: "y9", date: "OCT 24", basePx: 114, expansionPx: 58, base: "$166k", expansion: "$114k", total: "$280k" },
      { id: "y10", date: "DEC 24", basePx: 122, expansionPx: 62, base: "$178k", expansion: "$122k", total: "$300k" },
      { id: "y11", date: "JAN 25", basePx: 130, expansionPx: 66, base: "$189k", expansion: "$131k", total: "$320k" },
    ],
  },
};

export const TELEMETRY_RIBBON_ITEMS: ReadonlyArray<string> = [
  "Event-Driven Ingestion",
  "Sub-40ms Replay",
  "HMAC-SHA256 Signed",
  "Zero Duplicate MRR",
  "Real-Time Cap Table",
  "Automated Churn Alerts",
  "SOC2 Audit Lineage",
  "Out-of-Order Safe",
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
  {
    id: "cap-qb",
    venture: "QuickBill SaaS",
    sector: "SMB Billing",
    stageClass: "Seed+ · Pref Seed",
    capitalInvested: "$1.10M",
    ownershipPct: "9.4%",
    postMoneyVal: "$11.2M",
    holdingNetValue: "$1.05M",
    moic: "0.95x",
    rights: "Info Rights",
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
  {
    id: "led-4",
    timestampUtc: "13:58:19 UTC",
    eventCode: "evt_9409",
    eventName: "charge.succeeded",
    customer: "Talan Korsgaard",
    workspace: "NexusData Labs",
    mrrMovement: "+$2,400",
    positive: true,
    gateway: "Stripe Live",
    status: "Verified",
  },
];

// Security-safe public posture: never expose literal internal endpoints or secret key prefixes
export const PIPELINE_ROWS: ReadonlyArray<PipelineConnectorRow> = [
  {
    id: "pipe-1",
    pipeline: "Stripe Billing Stream",
    venture: "CloudNest Inc.",
    protocol: "Signed Webhook",
    securityTitle: "HMAC-SHA256 Verified",
    securityDetail: "Idempotent · Zero duplicate MRR",
    latency: "34ms · 1.2k/hr",
    status: "Healthy",
  },
  {
    id: "pipe-2",
    pipeline: "Treasury Event Rail",
    venture: "AcquiredFlow",
    protocol: "Signed Webhook",
    securityTitle: "TLS 1.3 · Key Rotated",
    securityDetail: "Out-of-order timestamp guard",
    latency: "41ms · 840/hr",
    status: "Healthy",
  },
  {
    id: "pipe-3",
    pipeline: "Billing Audit Feed",
    venture: "QuickBill SaaS",
    protocol: "Signed Webhook",
    securityTitle: "Replay Protected",
    securityDetail: "Append-only ledger parity",
    latency: "38ms · 490/hr",
    status: "Healthy",
  },
];

export const GOVERNANCE_MILESTONES: ReadonlyArray<GovernanceMilestone> = [
  {
    id: "gm-1",
    quarter: "Q4",
    company: "CloudNest Inc.",
    date: "Nov 28",
    status: "Ready",
    agenda: "Q4 Enterprise Expansion, NRR Durability & Series B Runway Extension",
    checklist: [
      { label: "Billing ledger parity verified (0 orphaned events)", done: true },
      { label: "Updated Q4 ARR waterfall & cohort matrix attached", done: true },
      { label: "AI strategic burn & hiring probes generated", done: true },
    ],
  },
  {
    id: "gm-2",
    quarter: "Q4",
    company: "AcquiredFlow",
    date: "Dec 04",
    status: "Scheduled",
    agenda: "Cross-Border Treasury Tier Pricing, FX Margin Audit & Q1 Hiring Plan",
    checklist: [
      { label: "Treasury event rail signed & reconciled ($142.6k MRR)", done: true },
      { label: "Multi-entity expansion cohort & 5.1x LTV:CAC verified", done: true },
      { label: "Partner diligence memo & Series B milestone sign-off", done: false },
    ],
  },
  {
    id: "gm-3",
    quarter: "Q1",
    company: "NexusData Labs",
    date: "Jan 15",
    status: "Signed",
    agenda: "Enterprise ETL Pipeline Conversion, Gross Margin Uplift & SAFE Cap Review",
    checklist: [
      { label: "Q1 board minutes & 11.0% SAFE cap allocation signed", done: true },
      { label: "Churn stabilization plan (4.6% to sub-3.5%) approved", done: true },
      { label: "Automated billing audit feed parity confirmed", done: true },
    ],
  },
];

export const GOVERNANCE_CHECKLIST: ReadonlyArray<GovernanceChecklistItem> =
  GOVERNANCE_MILESTONES[0].checklist;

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
      "Retried and out-of-order billing events are deduplicated by cryptographic event ID so delayed payloads never corrupt historical cohorts.",
    proof: "HMAC-SHA256 verified · Out-of-order safe",
  },
  {
    id: "auditability",
    title: "Sub-Second Auditability",
    description:
      "Replay raw billing streams on demand during partner or board reviews to verify every dollar on the P&L in under 40ms.",
    proof: "< 40ms replay · SOC2 export ready",
  },
];
