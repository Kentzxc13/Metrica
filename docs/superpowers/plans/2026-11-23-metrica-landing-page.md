# Metrica Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the public Metrica landing page at `/` using the Venture Precision Swiss light/dark design system and official GSAP motion patterns while cleanly moving the existing executive dashboard to `/dashboard`.

**Architecture:** Decouple `DashboardShell` from `src/app/layout.tsx` into `src/app/(dashboard)/layout.tsx` so `/` renders with zero dashboard context or API calls. Compose `/` from six focused client/server components under `src/components/landing/` backed by a single static data module (`landingData.ts`) and a single client-only GSAP registration helper (`src/lib/gsap.ts`), using `useGSAP()` scoping, `gsap.matchMedia()`, `ScrollTrigger` pinning/batching, and Impeccable accessibility/polish standards.

**Tech Stack:** Next.js 16.3.4 (App Router), React 19, TypeScript 5, Tailwind CSS v4, `gsap`, `@gsap/react`, `node:test` via `npx tsx --test`.

**Spec:** `docs/superpowers/specs/2026-11-23-metrica-landing-page-design.md`

---

## Global Constraints

- **Next.js 16 App Router:** Root layout (`src/app/layout.tsx`) owns `<html>` and `<body>` with `Inter` (`--font-inter`) and `JetBrains_Mono` (`--font-jetbrains`); `DashboardShell` mounts only inside `src/app/(dashboard)/layout.tsx`.
- **No `src/data/` or `@/data` imports:** An existing regression test (`src/app/(dashboard)/data-migration.test.ts`) fails if any source file imports `@/data` or `src/data`. Keep static landing copy in `src/components/landing/landingData.ts`.
- **Zero Backend Fetches on `/`:** No landing component may import `DashboardContext`, `DashboardShell`, or call `/api/*`.
- **Venture Precision Tokens:** Light canvas `#FAFAFA`, white cards `#FFFFFF`, subdued `#F4F4F5`, 1px structural borders `#E4E4E7`, primary ink `#09090B`, secondary `#71717A`; dark contrast bands `#09090B` canvas, `#111113` terminal surface, `#27272A` 1px borders, `#FAFAFA` / `#A1A1AA` ink; emerald telemetry `#059669` (light) / `#10B981` (dark); amber `#D97706`; rose `#E11D48`; radii `4px` controls, `6px–8px` panels; flat cards use `box-shadow: none`.
- **GSAP Strict Rules:** All GSAP components are `"use client"`; register `useGSAP` + `ScrollTrigger` once in `src/lib/gsap.ts`; every animation runs inside `useGSAP(..., { scope })`; event handlers use `contextSafe`; animate compositor-only properties (`x`, `y`, `scale`, `scaleY`, `rotation`, `autoAlpha`)—never `width`, `height`, `top`, `left`, `margin`, or `padding`; gate scroll pinning and entrance reveals with `gsap.matchMedia()` checking `(prefers-reduced-motion: no-preference)`.
- **Impeccable Quality Bar:** `h1` clamp scaling `clamp(2.25rem, 4.5vw, 3.75rem)` with `-0.03em` tracking; `tabular-nums` on every numeric/counter; visible `focus-visible` outlines; semantic landmarks (`<header>`, `<main>`, `<section>`, `<footer>`); WCAG AA contrast (`>= 4.5:1`); `overflow-x-clip` instead of `overflow-hidden` around sticky/pinned elements.

## Review Focus

1. **Stale root links inside dashboard routes:** Clicking "Dashboard" in `LeftSidebar`, breadcrumb in `TopBar`, row clicks/actions in `comparison`, or "Open Dashboard" in `help` sends users to `/` instead of `/dashboard`. *(Pinned in Task 1)*
2. **SSR crash from GSAP executing outside client lifecycle:** Importing or calling `gsap.*` / `ScrollTrigger.*` during Next.js server rendering breaks `npm run build` on `/`. *(Pinned in Task 2 & Task 6)*
3. **`overflow-hidden` silently breaking sticky nav or pinned ScrollTrigger:** Wrapping `LandingNav` or `PinnedTelemetryStage` in `overflow-hidden` disables `position: sticky` and scroll pinning. *(Pinned in Task 6)*
4. **Reduced-motion or mobile users trapped with invisible content:** Hiding cards/chapters unconditionally outside `gsap.matchMedia()` leaves blank sections when `prefers-reduced-motion: reduce` is enabled or on `< 1024px` screens. *(Pinned in Tasks 3, 4 & 5)*
5. **Accidental `DashboardShell`/`DashboardContext` coupling or `@/data` violation on `/`:** Importing workspace context in landing components leaks `/api/companies` requests onto `/` or trips `data-migration.test.ts`. *(Pinned in Task 2 & Task 6)*

---

## File Structure Map

| File | Action | Responsibility |
| --- | --- | --- |
| `src/app/layout.tsx` | Modify | Clean root layout (fonts, `globals.css`, metadata); remove `<DashboardShell>` wrapper |
| `src/app/(dashboard)/layout.tsx` | Create | Route-group layout wrapping all dashboard pages in `<DashboardShell>` |
| `src/app/(dashboard)/dashboard/page.tsx` | Move | Existing executive dashboard relocated from `src/app/(dashboard)/page.tsx` |
| `src/components/layout/LeftSidebar.tsx` | Modify | Point Dashboard nav item & active matcher to `/dashboard` |
| `src/components/layout/TopBar.tsx` | Modify | Point Dashboard breadcrumb `<Link>` to `/dashboard` |
| `src/app/(dashboard)/comparison/page.tsx` | Modify | Point back link & row/action `router.push` targets to `/dashboard` |
| `src/app/(dashboard)/help/page.tsx` | Modify | Point "Open Dashboard" link to `/dashboard` |
| `src/lib/gsap.ts` | Create | `"use client"` single-registration module exporting `gsap`, `ScrollTrigger`, `useGSAP` |
| `src/components/landing/landingData.ts` | Create | Typed static portfolio data, chapter specs, bento cards, and navigation links |
| `src/components/landing/LandingNav.tsx` | Create | Sticky Swiss light top bar with anchor links and `/dashboard` CTA |
| `src/components/landing/HeroSection.tsx` | Create | Light hero + executive cockpit preview + `gsap.timeline()` + `gsap.quickTo()` |
| `src/components/landing/MetricStrip.tsx` | Create | 4-column institutional proof strip with one-shot `ScrollTrigger` tabular roll-ups |
| `src/components/landing/PinnedTelemetryStage.tsx` | Create | Dark `#09090B` desktop-pinned `ScrollTrigger` showcase + mobile stacked fallback |
| `src/components/landing/CapabilitiesBento.tsx` | Create | Light 6-column Swiss bento grid with `ScrollTrigger.batch()` reveals |
| `src/components/landing/ClosingCta.tsx` | Create | Dark `#09090B` closing callout band into `/dashboard` and `/ai-screening` |
| `src/components/landing/LandingFooter.tsx` | Create | Minimal 1-row `#09090B` footer with module links |
| `src/app/page.tsx` | Create | Public `/` Server Component assembling the landing page sections |

---

### Task 1: Decouple `DashboardShell` and Relocate Dashboard to `/dashboard`

**Files:**
- Modify: `src/app/layout.tsx:1-48`
- Create: `src/app/(dashboard)/layout.tsx`
- Move: `src/app/(dashboard)/page.tsx` → `src/app/(dashboard)/dashboard/page.tsx`
- Modify: `src/components/layout/LeftSidebar.tsx:13-18,112-119`
- Modify: `src/components/layout/TopBar.tsx:81-87`
- Modify: `src/app/(dashboard)/comparison/page.tsx:128-136,383-389,501-507`
- Modify: `src/app/(dashboard)/help/page.tsx:124-129`
- Test: `src/app/(dashboard)/routing-decoupling.test.ts`

**Interfaces:**
- Consumes: `DashboardShell` from `@/components/layout/DashboardShell`
- Produces: Route `/dashboard` serving the existing dashboard; `src/app/(dashboard)/layout.tsx` scoping `DashboardShell` strictly to `(dashboard)` routes; root `src/app/layout.tsx` free of `DashboardShell`.

- [ ] **Step 1: Write the failing routing & decoupling test**

Create `src/app/(dashboard)/routing-decoupling.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..', '..');

test('Root layout does not wrap children in DashboardShell', () => {
  const rootLayout = fs.readFileSync(path.join(root, 'app/layout.tsx'), 'utf8');
  assert.ok(!rootLayout.includes('DashboardShell'), 'src/app/layout.tsx must not reference DashboardShell');
});

test('(dashboard)/layout.tsx wraps dashboard routes in DashboardShell and /dashboard page exists', () => {
  const dashLayoutPath = path.join(root, 'app/(dashboard)/layout.tsx');
  assert.ok(fs.existsSync(dashLayoutPath), '(dashboard)/layout.tsx must exist');
  const dashLayout = fs.readFileSync(dashLayoutPath, 'utf8');
  assert.ok(dashLayout.includes('DashboardShell'), '(dashboard)/layout.tsx must wrap children in DashboardShell');

  assert.ok(fs.existsSync(path.join(root, 'app/(dashboard)/dashboard/page.tsx')), '(dashboard)/dashboard/page.tsx must exist');
  assert.ok(!fs.existsSync(path.join(root, 'app/(dashboard)/page.tsx')), 'old (dashboard)/page.tsx must be moved');
});

test('Internal dashboard navigation targets /dashboard rather than /', () => {
  const targets = [
    'components/layout/LeftSidebar.tsx',
    'components/layout/TopBar.tsx',
    'app/(dashboard)/comparison/page.tsx',
    'app/(dashboard)/help/page.tsx',
  ];
  for (const rel of targets) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.ok(!/href=["']\/["']/.test(content), `${rel} still contains href="/"`);
    assert.ok(!/router\.push\(["']\/["']\)/.test(content), `${rel} still calls router.push("/")`);
    assert.ok(!/pathname === ["']\/["']/.test(content), `${rel} still checks pathname === "/"`);
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test "src/app/(dashboard)/routing-decoupling.test.ts"`
Expected: FAIL on all 3 tests (`src/app/layout.tsx` still wraps `DashboardShell`, `(dashboard)/layout.tsx` missing, internal links still target `/`).

- [ ] **Step 3: Decouple `DashboardShell` and move the dashboard page**

1. Edit `src/app/layout.tsx`: remove `import { DashboardShell }` and unwrap `<DashboardShell>{children}</DashboardShell>` to `{children}`. Preserve the Google font declarations (`Inter`, `JetBrains_Mono`), `globals.css`, metadata (update title to `"Metrica | Institutional Portfolio Intelligence"` and description to `"Real-time SaaS telemetry, AI deal screening, cap table modeling, and immutable ledger governance."`), and base `<html>`/`<body>` structure.
2. Create `src/app/(dashboard)/layout.tsx` exporting default `DashboardGroupLayout({ children }: { children: React.ReactNode })` returning `<DashboardShell>{children}</DashboardShell>`.
3. Move `src/app/(dashboard)/page.tsx` to `src/app/(dashboard)/dashboard/page.tsx` (`git mv` or create+delete).
4. Update internal dashboard links from `/` to `/dashboard`:
   - `src/components/layout/LeftSidebar.tsx`: change `isNavActive` check to `if (path === '/dashboard') return pathname === '/dashboard';` and change the Dashboard `<Link href="/dashboard" className={getLinkClass('/dashboard')}>` (and `getIconClass('/dashboard')`).
   - `src/components/layout/TopBar.tsx`: change breadcrumb `<Link href="/dashboard">Dashboard</Link>`.
   - `src/app/(dashboard)/comparison/page.tsx`: change Back to Dashboard `<Link href="/dashboard">` and both `router.push('/dashboard')` calls.
   - `src/app/(dashboard)/help/page.tsx`: change Open Dashboard `<Link href="/dashboard">`.

- [ ] **Step 4: Run tests to verify pass**

Run: `npx tsx --test "src/app/(dashboard)/routing-decoupling.test.ts" "src/app/(dashboard)/data-migration.test.ts"`
Expected: PASS (all tests green).

- [ ] **Step 5: Commit**

```powershell
git add src/app/layout.tsx src/app/(dashboard)/layout.tsx src/app/(dashboard)/dashboard/page.tsx src/app/(dashboard)/page.tsx src/components/layout/LeftSidebar.tsx src/components/layout/TopBar.tsx src/app/(dashboard)/comparison/page.tsx src/app/(dashboard)/help/page.tsx src/app/(dashboard)/routing-decoupling.test.ts
git commit -m "refactor: decouple DashboardShell and move dashboard to /dashboard"
```

---

### Task 2: Install GSAP, Create `src/lib/gsap.ts`, and Author `landingData.ts`

**Files:**
- Modify: `package.json`, `package-lock.json`
- Create: `src/lib/gsap.ts`
- Create: `src/components/landing/landingData.ts`
- Test: `src/components/landing/landingData.test.ts`

**Interfaces:**
- Produces in `src/lib/gsap.ts`: `"use client"` re-exports `{ gsap, ScrollTrigger, useGSAP }` with `gsap.registerPlugin(useGSAP, ScrollTrigger)` called once.
- Produces in `src/components/landing/landingData.ts`:
  - `NAV_ANCHORS: ReadonlyArray<{ label: string; href: string }>`
  - `HERO_KPIS: ReadonlyArray<{ label: string; value: string; delta: string; positive: boolean }>`
  - `HERO_NEEDLE_BARS: ReadonlyArray<{ month: string; heightPct: number; highlight?: boolean }>` (12 bars)
  - `HERO_TICKER_ROWS: ReadonlyArray<{ company: string; sector: string; arr: string; ndr: string; status: 'Healthy' | 'Watch' }>` (3 rows)
  - `PROOF_METRICS: ReadonlyArray<{ id: string; prefix?: string; target: number; decimals: number; suffix: string; label: string; staticDisplay: string }>` (4 items)
  - `TELEMETRY_CHAPTERS: ReadonlyArray<TelemetryChapter>` (4 items with `id`, `index`, `code`, `title`, `description`, `href`, `ctaLabel`, `visualKind: 'telemetry' | 'screening' | 'captable' | 'governance'`)
  - `CHAPTER_VISUAL_DATA`: typed datasets for the 4 terminal panels (`telemetryBars`, `screeningMetrics`, `capTableSlices`, `ledgerEvents`)
  - `BENTO_CAPABILITIES: ReadonlyArray<{ id: string; spanClass: string; eyebrow: string; title: string; description: string; href?: string; ctaLabel?: string; kind: 'integrations' | 'comparison' | 'ledger' | 'precision' }>` (4 items)
  - `FOOTER_LINKS: ReadonlyArray<{ label: string; href: string }>` (6 module links)

- [ ] **Step 1: Install `gsap` and `@gsap/react`**

Run: `npm install gsap @gsap/react`
Expected: Exit code 0; both packages appear in `package.json` `dependencies`.

- [ ] **Step 2: Write the failing GSAP helper & landing data test**

Create `src/components/landing/landingData.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  NAV_ANCHORS,
  HERO_KPIS,
  HERO_NEEDLE_BARS,
  HERO_TICKER_ROWS,
  PROOF_METRICS,
  TELEMETRY_CHAPTERS,
  CHAPTER_VISUAL_DATA,
  BENTO_CAPABILITIES,
  FOOTER_LINKS,
} from './landingData';

test('src/lib/gsap.ts is a client module registering useGSAP and ScrollTrigger once', () => {
  const gsapHelper = fs.readFileSync(path.resolve(__dirname, '../../lib/gsap.ts'), 'utf8');
  assert.ok(gsapHelper.trimStart().startsWith('"use client"') || gsapHelper.trimStart().startsWith("'use client'"));
  assert.ok(gsapHelper.includes('gsap.registerPlugin(useGSAP, ScrollTrigger)'));
});

test('landingData exports complete spec-accurate datasets', () => {
  assert.deepEqual(NAV_ANCHORS.map((a) => a.href), ['#telemetry', '#capabilities', '#architecture']);
  assert.equal(HERO_KPIS.length, 3);
  assert.deepEqual(HERO_KPIS.map((k) => k.value), ['$48.2M', '124.6%', '0.82x']);
  assert.equal(HERO_NEEDLE_BARS.length, 12);
  assert.equal(HERO_TICKER_ROWS.length, 3);

  assert.equal(PROOF_METRICS.length, 4);
  assert.deepEqual(PROOF_METRICS.map((m) => m.staticDisplay), ['$4.2B+', '124.6%', '< 40ms', '100%']);

  assert.equal(TELEMETRY_CHAPTERS.length, 4);
  assert.deepEqual(TELEMETRY_CHAPTERS.map((c) => c.href), ['/dashboard', '/ai-screening', '/captable', '/governance']);
  assert.deepEqual(TELEMETRY_CHAPTERS.map((c) => c.visualKind), ['telemetry', 'screening', 'captable', 'governance']);

  assert.equal(CHAPTER_VISUAL_DATA.capTableSlices.reduce((acc, s) => acc + s.pct, 0), 100);
  assert.equal(CHAPTER_VISUAL_DATA.ledgerEvents.length, 4);

  assert.equal(BENTO_CAPABILITIES.length, 4);
  assert.deepEqual(BENTO_CAPABILITIES.filter((b) => b.href).map((b) => b.href), ['/integrations', '/comparison', '/ledger']);
  assert.equal(FOOTER_LINKS.length, 6);
});

test('landingData has zero DashboardContext or @/data imports', () => {
  const src = fs.readFileSync(path.resolve(__dirname, 'landingData.ts'), 'utf8');
  assert.ok(!src.includes('DashboardContext'));
  assert.ok(!src.includes('@/data'));
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx tsx --test "src/components/landing/landingData.test.ts"`
Expected: FAIL with module not found for `./landingData`.

- [ ] **Step 4: Implement `src/lib/gsap.ts` and `src/components/landing/landingData.ts`**

1. Create `src/lib/gsap.ts` with `"use client";`, importing `gsap` from `"gsap"`, `ScrollTrigger` from `"gsap/ScrollTrigger"`, and `useGSAP` from `"@gsap/react"`, calling `gsap.registerPlugin(useGSAP, ScrollTrigger);`, and exporting `{ gsap, ScrollTrigger, useGSAP }`.
2. Create `src/components/landing/landingData.ts` with exact spec values from Section 3.2 of `docs/superpowers/specs/2026-11-23-metrica-landing-page-design.md`:
   - `HERO_KPIS`: `NET PORTFOLIO ARR` (`$48.2M`, `+28.4% ↑`), `NET DOLLAR RETENTION` (`124.6%`, `+4.2% ↑`), `BURN MULTIPLE` (`0.82x`, `-0.14x ↓`).
   - `HERO_NEEDLE_BARS`: 12 monthly bars (`Jan`–`Dec`) with realistic rising percentages (`38` to `96`).
   - `HERO_TICKER_ROWS`: `Northstar Cloud`, `Vektor AI`, `Helios Ledger`.
   - `PROOF_METRICS`: `$4.2B+` (`target: 4.2, decimals: 1, prefix: '$', suffix: 'B+'`, `PORTFOLIO ARR TRACKED`), `124.6%` (`target: 124.6, decimals: 1, suffix: '%'`, `MEDIAN NET RETENTION`), `< 40ms` (`target: 40, decimals: 0, prefix: '< ', suffix: 'ms'`, `LEDGER REPLAY LATENCY`), `100%` (`target: 100, decimals: 0, suffix: '%'`, `AUDIT-READY EVENT PARITY`).
   - `TELEMETRY_CHAPTERS`: `01` Live SaaS Telemetry (`/dashboard`, `MOD_01 // TELEMETRY`), `02` AI Deal Screening (`/ai-screening`, `MOD_02 // AI SCREENING`), `03` Cap Table & Dilution (`/captable`, `MOD_03 // CAP TABLE`), `04` Governance & Immutable Ledger (`/governance`, `MOD_04 // GOVERNANCE`).
   - `CHAPTER_VISUAL_DATA`: 12 dark telemetry needle heights + 24 cohort cells; AI screening score `91` + 3 confidence metrics (`Unit Economics 94`, `Retention Durability 91`, `Burn Efficiency 88`) + caution flag; Cap table slices summing to `100` (`Founders 54.2`, `Series A 24.8`, `Seed 12.0`, `Option Pool 9.0`) + simulated Series B dilution delta (`-11.4%`); 4 timestamped ledger events (`evt_94a1` `stripe.invoice.paid` `+$42,000` `VERIFIED`, etc.).
   - `BENTO_CAPABILITIES`: 4 cards (`span 3`, `span 3`, `span 2`, `span 4` on `md:grid-cols-6`) matching Spec §3.2.5.
   - `FOOTER_LINKS`: `/dashboard`, `/ai-screening`, `/captable`, `/governance`, `/ledger`, `/integrations`.

- [ ] **Step 5: Run tests to verify pass**

Run: `npx tsx --test "src/components/landing/landingData.test.ts" "src/app/(dashboard)/data-migration.test.ts"`
Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add package.json package-lock.json src/lib/gsap.ts src/components/landing/landingData.ts src/components/landing/landingData.test.ts
git commit -m "feat: install gsap and add landing client helper and static data"
```

---

### Task 3: Build `LandingNav`, `HeroSection`, and `MetricStrip`

**Files:**
- Create: `src/components/landing/LandingNav.tsx`
- Create: `src/components/landing/HeroSection.tsx`
- Create: `src/components/landing/MetricStrip.tsx`
- Test: `src/components/landing/hero-and-metrics.test.ts`

**Interfaces:**
- Consumes: `{ gsap, ScrollTrigger, useGSAP }` from `@/lib/gsap`; `NAV_ANCHORS`, `HERO_KPIS`, `HERO_NEEDLE_BARS`, `HERO_TICKER_ROWS`, `PROOF_METRICS` from `./landingData`.
- Produces: Named exports `LandingNav`, `HeroSection`, `MetricStrip` (zero required props).

- [ ] **Step 1: Write the failing structural & GSAP contract test**

Create `src/components/landing/hero-and-metrics.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dir = __dirname;

test('LandingNav renders sticky Swiss header with spec links and focus styles', () => {
  const src = fs.readFileSync(path.join(dir, 'LandingNav.tsx'), 'utf8');
  assert.ok(src.includes('<header'), 'must use semantic <header>');
  assert.ok(src.includes('sticky top-0'), 'must be sticky');
  assert.ok(src.includes('v2.4'), 'must include v2.4 mono badge');
  assert.ok(src.includes('/ai-screening'), 'must link to /ai-screening');
  assert.ok(src.includes('/dashboard'), 'must link to /dashboard');
  assert.ok(src.includes('focus-visible:'), 'must include visible focus styles');
});

test('HeroSection uses scoped useGSAP, labeled timeline, quickTo, and matchMedia without layout-property tweens', () => {
  const src = fs.readFileSync(path.join(dir, 'HeroSection.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('Financial precision for modern venture portfolios.'));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'), 'must scope useGSAP');
  assert.ok(src.includes('gsap.matchMedia()'), 'must guard motion with gsap.matchMedia()');
  assert.ok(src.includes('prefers-reduced-motion: no-preference'));
  assert.ok(src.includes('gsap.timeline(') && src.includes('addLabel('), 'must use labeled gsap.timeline()');
  assert.ok(src.includes('gsap.quickTo('), 'must use gsap.quickTo() for pointer depth');
  assert.ok(src.includes('scaleY'), 'needle bars must animate via scaleY');
  assert.ok(src.includes('tabular-nums'));
});

test('MetricStrip uses one-shot ScrollTrigger counter gated by gsap.matchMedia()', () => {
  const src = fs.readFileSync(path.join(dir, 'MetricStrip.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(src.includes('once: true'), 'counters must run once');
  assert.ok(src.includes('tabular-nums'));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test "src/components/landing/hero-and-metrics.test.ts"`
Expected: FAIL with ENOENT on missing component files.

- [ ] **Step 3: Implement `LandingNav.tsx`, `HeroSection.tsx`, and `MetricStrip.tsx`**

1. **`LandingNav.tsx`:** Sticky (`sticky top-0 z-40 bg-[#FAFAFA]/90 backdrop-blur-sm border-b border-[#E4E4E7]`) `<header>` with `max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-14 flex items-center justify-between`. Left: `24x24` `#09090B` `rounded` monogram `M`, `Metrica` wordmark, `v2.4` mono badge (`#F4F4F5`, `1px #E4E4E7`, `rounded`). Center (`hidden md:flex`): map `NAV_ANCHORS`. Right: ghost `AI Screening` (`Link href="/ai-screening"`) and solid `#09090B` `Open Dashboard →` (`Link href="/dashboard"`, `h-8 px-3 rounded text-xs font-medium text-white hover:bg-[#27272A]`). All links include `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]`.
2. **`HeroSection.tsx` (`"use client"`):**
   - Light `#FAFAFA` `<section className="relative overflow-x-clip bg-[#FAFAFA] pt-14 pb-16 md:pt-20 md:pb-24">` with subtle `1px` architectural grid background (`backgroundImage` linear-gradient `#E4E4E7` at 45% opacity, `48px` cell size, `pointer-events-none`).
   - Top eyebrow badge (`5px` `#059669` dot + `INSTITUTIONAL PORTFOLIO INTELLIGENCE` in `label-caps`), `h1` with `style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}` and `tracking-[-0.03em] leading-[1.06] font-semibold text-[#09090B]` displaying `"Financial precision for modern venture portfolios."`, subheadline copy from Spec §3.2.2, dual CTAs (`Launch Live Dashboard →` to `/dashboard` and `Inspect Telemetry ↓` button/anchor to `#telemetry`).
   - Hero Cockpit Preview (`#FFFFFF`, `1px #E4E4E7`, `rounded-lg`, surgical ambient shadow `card-shadow`): top bar `PORTFOLIO OVERVIEW · Q4 2026` + `● SYNCED` emerald badge, 3 KPI cells from `HERO_KPIS` (`tabular-nums`), 12-bar revenue needle chart from `HERO_NEEDLE_BARS` (each bar rendered at final height with `origin-bottom` and class `hero-needle-bar`), and 3-row live company ticker from `HERO_TICKER_ROWS`.
   - Inside `useGSAP(() => { const mm = gsap.matchMedia(); ... }, { scope: containerRef })`:
     - Inside `mm.add("(prefers-reduced-motion: no-preference)", () => { ... })`: create `gsap.timeline({ defaults: { duration: 0.65, ease: "power3.out" } })` with `addLabel("badge")`, `addLabel("headline", "+=0.06")`, `addLabel("cta", "+=0.06")`, `addLabel("preview", "+=0.06")`, animating `.hero-badge`, `.hero-headline`, `.hero-sub`, `.hero-cta`, `.hero-preview` via `gsap.from(..., { y: 18, autoAlpha: 0 })` and `.hero-needle-bar` via `gsap.from(..., { scaleY: 0.15, transformOrigin: "bottom center", stagger: 0.03, duration: 0.55 })`.
     - Inside `mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => { ... })`: attach `gsap.quickTo(previewRef.current, "x", { duration: 0.45, ease: "power3.out" })` and `"y"` driven by container `mousemove` (clamped to `±6px`, reset to `0` on `mouseleave`, listener cleaned up in return callback), plus subtle scroll depth scrub `gsap.to(previewRef.current, { y: -24, ease: "none", scrollTrigger: { trigger: containerRef.current, start: "top top", end: "bottom top", scrub: true } })` applied to an outer wrapper so `quickTo` and `ScrollTrigger` don't fight on the same `y` transform.
3. **`MetricStrip.tsx` (`"use client"`):**
   - Light `#FFFFFF` `<section className="border-y border-[#E4E4E7] bg-[#FFFFFF]">` with 4-column hairline-divided grid (`grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#E4E4E7]`).
   - Initial SSR text shows each metric's `staticDisplay` (`$4.2B+`, `124.6%`, `< 40ms`, `100%`) so reduced-motion and non-JS renders display exact final values immediately.
   - Inside `useGSAP` + `gsap.matchMedia()` for `(prefers-reduced-motion: no-preference)`: attach a single `ScrollTrigger.create({ trigger: stripRef.current, start: "top 85%", once: true, onEnter: () => { ... } })` that tweens proxy `{ value: 0 }` objects to `metric.target` over `1.0s` (`power2.out`) and writes formatted strings into the value span refs.

- [ ] **Step 4: Run tests to verify pass**

Run: `npx tsx --test "src/components/landing/hero-and-metrics.test.ts"`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/components/landing/LandingNav.tsx src/components/landing/HeroSection.tsx src/components/landing/MetricStrip.tsx src/components/landing/hero-and-metrics.test.ts
git commit -m "feat: add LandingNav, HeroSection, and MetricStrip with GSAP choreography"
```

---

### Task 4: Build `PinnedTelemetryStage` (Dark `#09090B` Pinned ScrollTrigger Showcase)

**Files:**
- Create: `src/components/landing/PinnedTelemetryStage.tsx`
- Test: `src/components/landing/pinned-stage.test.ts`

**Interfaces:**
- Consumes: `{ gsap, ScrollTrigger, useGSAP }` from `@/lib/gsap`; `TELEMETRY_CHAPTERS`, `CHAPTER_VISUAL_DATA`, `TelemetryChapter` from `./landingData`.
- Produces: Named export `PinnedTelemetryStage` rendering `<section id="telemetry">`.

- [ ] **Step 1: Write the failing pinned stage contract test**

Create `src/components/landing/pinned-stage.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('PinnedTelemetryStage pins only on desktop no-reduced-motion and uses contextSafe chapter jumping', () => {
  const src = fs.readFileSync(path.join(__dirname, 'PinnedTelemetryStage.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('id="telemetry"'));
  assert.ok(src.includes('#09090B') && src.includes('#111113') && src.includes('#27272A'));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'));
  assert.ok(src.includes('contextSafe'));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(src.includes('(min-width: 1024px) and (prefers-reduced-motion: no-preference)'));
  assert.ok(src.includes('pin: true') && src.includes('scrub: 0.6') && src.includes('anticipatePin: 1'));
  assert.ok(src.includes('labelToScroll'));
  assert.ok(src.includes('autoAlpha'));
  assert.ok(!src.includes('overflow-hidden'), 'must not place overflow-hidden on pinned trigger or its wrapper');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test "src/components/landing/pinned-stage.test.ts"`
Expected: FAIL with ENOENT.

- [ ] **Step 3: Implement `src/components/landing/PinnedTelemetryStage.tsx`**

Build a focused component with two clean visual modes driven by CSS breakpoints + `gsap.matchMedia()`:
1. **Shared Terminal Visual Sub-Renderer (`ChapterVisual`)**: Pure helper rendering the 4 dark `#111113` micro-visuals from `CHAPTER_VISUAL_DATA`:
   - `'telemetry'`: 12 dark-mode SVG/div needle bars (monochrome zinc + emerald peak bars) + compact 6x4 cohort retention heat matrix + `+28.4% YoY` tag.
   - `'screening'`: Thesis fit header (`91 / 100 · STRONG CONVICTION`) + 3 confidence bars (`scaleX`-ready static widths for `Unit Economics`, `Retention Durability`, `Burn Efficiency`) + amber caution callout (`Payback drift +1.4mo in mid-market`).
   - `'captable'`: Stacked horizontal ownership bar (`Founders 54.2%`, `Series A 24.8%`, `Seed 12.0%`, `Option Pool 9.0%`) + 4 tabular legend rows + simulated Series B dilution badge (`-11.4% post-money`).
   - `'governance'`: 4 timestamped tabular ledger rows (`evt_94a1` … `evt_94a4`) separated by `1px #27272A` hairlines with emerald `VERIFIED` mono pills.
2. **Desktop Pinned Stage (`hidden lg:block` when enhanced, or unified layout with `lg:grid-cols-12`):**
   - Remember Review Focus #4: on `< 1024px` OR when `prefers-reduced-motion: reduce` is active, ALL 4 chapters and their terminal visuals must render as an unpinned vertical stack!
   - Cleanest way to guarantee zero stuck-invisible traps: render a `<div className="lg:hidden space-y-6">` unpinned vertical stack for mobile/tablet, AND for desktop (`hidden lg:block`) render the 2-column `12`-col pinned stage where `useGSAP` registers `mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => { ... })` AND `mm.add("(min-width: 1024px) and (prefers-reduced-motion: reduce)", () => { ... })` (in reduced-motion desktop mode, clicking any left-rail chapter switches `activeIndex` instantly with zero pinning and zero scroll-jacking!).
   - In desktop animated mode (`(min-width: 1024px) and (prefers-reduced-motion: no-preference)`):
     - Create top-level `tl = gsap.timeline({ scrollTrigger: { trigger: pinContainerRef.current, pin: true, start: "top top", end: "+=260%", scrub: 0.6, anticipatePin: 1, onUpdate: (self) => { const idx = Math.min(3, Math.floor(self.progress * 4)); setActiveIndex(idx); } } })`.
     - Add 4 labels (`"chapter-1"`, `"chapter-2"`, `"chapter-3"`, `"chapter-4"`), scrub the progress hairline (`scaleX: 0 → 1`, `transformOrigin: "left center"`), and cross-fade `.stage-panel-0` .. `.stage-panel-3` using `autoAlpha` and `y` (`14 → 0 → -14`).
     - Store `tlRef.current = tl` so the `contextSafe` chapter button click handler computes `const y = tlRef.current?.scrollTrigger?.labelToScroll(label)` and calls `window.scrollTo({ top: y, behavior: "smooth" })` (or sets `activeIndex` directly if reduced-motion/unpinned).
   - Right terminal chrome header always displays active chapter `code` (e.g. `MOD_01 // TELEMETRY`) and `<Link href={activeChapter.href}>Open module →</Link>`.

- [ ] **Step 4: Run test to verify pass**

Run: `npx tsx --test "src/components/landing/pinned-stage.test.ts"`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/components/landing/PinnedTelemetryStage.tsx src/components/landing/pinned-stage.test.ts
git commit -m "feat: add dark PinnedTelemetryStage with GSAP ScrollTrigger pinning and matchMedia"
```

---

### Task 5: Build `CapabilitiesBento`, `ClosingCta`, and `LandingFooter`

**Files:**
- Create: `src/components/landing/CapabilitiesBento.tsx`
- Create: `src/components/landing/ClosingCta.tsx`
- Create: `src/components/landing/LandingFooter.tsx`
- Test: `src/components/landing/bento-and-footer.test.ts`

**Interfaces:**
- Consumes: `{ gsap, ScrollTrigger, useGSAP }` from `@/lib/gsap`; `BENTO_CAPABILITIES`, `FOOTER_LINKS` from `./landingData`.
- Produces: Named exports `CapabilitiesBento` (`id="capabilities"` + `id="architecture"`), `ClosingCta`, `LandingFooter`.

- [ ] **Step 1: Write the failing bento, CTA, and footer test**

Create `src/components/landing/bento-and-footer.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dir = __dirname;

test('CapabilitiesBento uses ScrollTrigger.batch gated by gsap.matchMedia() and exposes capabilities + architecture anchors', () => {
  const src = fs.readFileSync(path.join(dir, 'CapabilitiesBento.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('id="capabilities"'));
  assert.ok(src.includes('id="architecture"'));
  assert.ok(src.includes('ScrollTrigger.batch('));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(src.includes('prefers-reduced-motion: no-preference'));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'));
});

test('ClosingCta and LandingFooter match spec dark palette, copy, and routes', () => {
  const cta = fs.readFileSync(path.join(dir, 'ClosingCta.tsx'), 'utf8');
  assert.ok(cta.includes('Every number, verified to the source.'));
  assert.ok(cta.includes('#09090B'));
  assert.ok(cta.includes('/dashboard') && cta.includes('/ai-screening'));
  assert.ok(cta.includes('gsap.matchMedia()'));

  const footer = fs.readFileSync(path.join(dir, 'LandingFooter.tsx'), 'utf8');
  assert.ok(footer.includes('<footer'));
  assert.ok(footer.includes('Venture Precision Design System'));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test "src/components/landing/bento-and-footer.test.ts"`
Expected: FAIL with ENOENT.

- [ ] **Step 3: Implement `CapabilitiesBento.tsx`, `ClosingCta.tsx`, and `LandingFooter.tsx`**

1. **`CapabilitiesBento.tsx` (`"use client"`):**
   - Light `#FAFAFA` `<section id="capabilities" className="bg-[#FAFAFA] py-20 md:py-28 border-t border-[#E4E4E7]">`.
   - Section header: `02 — ARCHITECTURE & INTEGRATIONS` (`label-caps`) + `"Built for analytical stamina."`
   - 6-column grid (`grid-cols-1 md:grid-cols-6 gap-4`) rendering `BENTO_CAPABILITIES` as `#FFFFFF` `1px #E4E4E7` `rounded-lg p-6` cards (`box-shadow: none`, class `bento-card`):
     - `integrations` (`md:col-span-3`): 4 live connector chips (`Stripe ● Connected`, `QuickBooks ● Synced`, `NetSuite ● Active`, `Carta ● Verified`) + `Inspect pipelines →` (`/integrations`).
     - `comparison` (`md:col-span-3`): Compact 3-row tabular peer table (`ARR Growth`, `Rule of 40`, `CAC Payback`) + `Compare portfolio →` (`/comparison`).
     - `ledger` (`md:col-span-2`): Deterministic replay latency pill + SHA-256 parity row + `Open ledger →` (`/ledger`).
     - `precision` (`md:col-span-4`, `id="architecture"`): Swiss typography & tabular alignment showcase (`JetBrains Mono tabular-nums` vertical decimal alignment demo, `1px` border token chips, `Cmd+K` badge).
   - Inside `useGSAP(..., { scope: sectionRef })` + `gsap.matchMedia()` for `(prefers-reduced-motion: no-preference)`: `gsap.set(".bento-card", { autoAlpha: 0, y: 20 })` followed by `ScrollTrigger.batch(".bento-card", { start: "top 88%", once: true, onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.55, ease: "power2.out", overwrite: true }) })`. (Because `gsap.set` runs ONLY inside the `no-preference` matchMedia block, reduced-motion users see all cards at full opacity immediately!)
2. **`ClosingCta.tsx` (`"use client"`):**
   - Dark `#09090B` `<section className="bg-[#09090B] text-[#FAFAFA] border-t border-[#27272A] py-20 md:py-28">`.
   - Centered/editorial card frame (`1px #27272A`, `#111113`, `rounded-lg`): `READY FOR PARTNER REVIEW` eyebrow, `"Every number, verified to the source."`, subcopy from Spec §3.2.6, primary white CTA (`Open Live Dashboard →` to `/dashboard`) and dark outline CTA (`Explore AI Screening` to `/ai-screening`).
   - Single one-shot `ScrollTrigger` entrance (`autoAlpha: 0 → 1`, `y: 18 → 0`, `duration: 0.6`, `once: true`) inside `gsap.matchMedia()` for `(prefers-reduced-motion: no-preference)`.
3. **`LandingFooter.tsx`:**
   - Compact `#09090B` `<footer className="bg-[#09090B] border-t border-[#27272A] py-8">` with `Metrica` monogram, `FOOTER_LINKS` horizontal wrap, and `Venture Precision Design System` mono label.

- [ ] **Step 4: Run test to verify pass**

Run: `npx tsx --test "src/components/landing/bento-and-footer.test.ts"`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/components/landing/CapabilitiesBento.tsx src/components/landing/ClosingCta.tsx src/components/landing/LandingFooter.tsx src/components/landing/bento-and-footer.test.ts
git commit -m "feat: add CapabilitiesBento, ClosingCta, and LandingFooter"
```

---

### Task 6: Assemble `src/app/page.tsx`, Run Review Focus Guards, Polish, and Verify Build & Live UX

**Files:**
- Create: `src/app/page.tsx`
- Test: `src/app/landing-page.test.ts`

**Interfaces:**
- Consumes: `LandingNav`, `HeroSection`, `MetricStrip`, `PinnedTelemetryStage`, `CapabilitiesBento`, `ClosingCta`, `LandingFooter` from `@/components/landing/*`.
- Produces: Public `/` route (`src/app/page.tsx`, Server Component).

- [ ] **Step 1: Write the failing landing page integration & Review Focus guard test**

Create `src/app/landing-page.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const srcDir = path.resolve(__dirname, '..');

test('src/app/page.tsx composes all landing sections without DashboardShell or overflow-hidden', () => {
  const pageSrc = fs.readFileSync(path.join(srcDir, 'app/page.tsx'), 'utf8');
  for (const name of [
    'LandingNav',
    'HeroSection',
    'MetricStrip',
    'PinnedTelemetryStage',
    'CapabilitiesBento',
    'ClosingCta',
    'LandingFooter',
  ]) {
    assert.ok(pageSrc.includes(name), `src/app/page.tsx must render ${name}`);
  }
  assert.ok(pageSrc.includes('<main'), 'must wrap primary sections in semantic <main>');
  assert.ok(!pageSrc.includes('overflow-hidden'), 'must not use overflow-hidden around sticky/pinned descendants');
  assert.ok(!pageSrc.includes('DashboardShell') && !pageSrc.includes('DashboardContext'));
});

test('Zero landing components import DashboardContext, DashboardShell, or fetch /api/*', () => {
  const landingDir = path.join(srcDir, 'components/landing');
  const files = fs.readdirSync(landingDir).filter((f) => f.endsWith('.tsx') || (f.endsWith('.ts') && !f.endsWith('.test.ts')));
  for (const file of files) {
    const content = fs.readFileSync(path.join(landingDir, file), 'utf8');
    assert.ok(!content.includes('DashboardContext'), `${file} must not import DashboardContext`);
    assert.ok(!content.includes('DashboardShell'), `${file} must not import DashboardShell`);
    assert.ok(!content.includes("fetch('/api") && !content.includes('fetch("/api'), `${file} must not call /api/*`);
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test "src/app/landing-page.test.ts"`
Expected: FAIL with ENOENT for `src/app/page.tsx`.

- [ ] **Step 3: Implement `src/app/page.tsx`**

Create Server Component `src/app/page.tsx` exporting `metadata` (`title: "Metrica — Financial Precision for Modern Venture Portfolios"`) and default `LandingPage()` returning `<div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">` containing `<LandingNav />`, `<main>` (`<HeroSection />`, `<MetricStrip />`, `<PinnedTelemetryStage />`, `<CapabilitiesBento />`, `<ClosingCta />`), and `<LandingFooter />`. Do NOT put `overflow-hidden` on the page wrapper.

- [ ] **Step 4: Run full automated test suite, lint, and production build**

Run:
```powershell
npm test; if ($LASTEXITCODE -eq 0) { npm run lint }; if ($LASTEXITCODE -eq 0) { npm run build }
```
Expected: All `node:test` suites pass (`data-migration.test.ts`, `routing-decoupling.test.ts`, `landingData.test.ts`, `hero-and-metrics.test.ts`, `pinned-stage.test.ts`, `bento-and-footer.test.ts`, `landing-page.test.ts`), `npm run lint` exits 0, and `npm run build` succeeds with `/` and `/dashboard` built cleanly and zero SSR GSAP errors.

- [ ] **Step 5: Live Impeccable & GSAP verification in browser**

Start dev server (`npm run dev`), inspect `/` and `/dashboard` in the browser:
- Verify `/` loads with zero console errors and zero `/api/companies` or `/api/dashboard` network calls.
- Verify desktop (`1280px+`) Hero timeline, needle bars, subtle pointer parallax, MetricStrip roll-up, dark `PinnedTelemetryStage` pinning/scrubbing across all 4 chapters, clicking chapter rail jumps cleanly, and `CapabilitiesBento` batch reveal.
- Verify mobile (`390px`) renders `PinnedTelemetryStage` as an unpinned vertical stack with zero horizontal overflow.
- Verify clicking `Open Dashboard →` loads `/dashboard` with `LeftSidebar` active on Dashboard and all sub-routes working.
- Fix any visual spacing, contrast, or motion timing polish issues discovered during inspection, then re-run `npm test`, `npm run lint`, and `npm run build`.

- [ ] **Step 6: Commit**

```powershell
git add src/app/page.tsx src/app/landing-page.test.ts
git commit -m "feat: assemble Metrica landing page at / with GSAP and Venture Precision design"
```
