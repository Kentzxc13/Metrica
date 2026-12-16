# Metrica Landing Page — Design Specification

**Date:** 2026-11-23
**Status:** Approved for Spec Review
**Route:** `/` (public landing page) → `/dashboard` (existing executive workspace)

---

## 1. Overview & Shared Understanding

### Purpose
Build a high-craft product landing page for **Metrica** targeting venture capital partners, private equity analysts, and high-growth CFOs. The page pitches Metrica's real functional modules—Live SaaS Telemetry, AI Deal Screening, Cap Table & Dilution Modeling, Governance & Immutable Ledger, Integrations, and Side-by-Side Comparison—while serving as an idiomatic showcase of the **official GSAP skills** (`gsap`, `@gsap/react`, `ScrollTrigger`, `gsap.timeline()`, `gsap.quickTo()`, `gsap.matchMedia()`) paired with **Impeccable** visual craft.

### Key Constraints & Decisions
- **Public Route Separation:** The landing page lives at `/` without mounting `DashboardShell`, `DashboardProvider`, `LeftSidebar`, or `TopBar`.
- **Dashboard Relocation:** The current executive dashboard moves from `/` to `/dashboard`. All existing dashboard sub-routes (`/ledger`, `/captable`, `/ai-screening`, `/governance`, `/integrations`, `/comparison`, `/transactions`, `/settings`) remain intact under `src/app/(dashboard)/`.
- **Zero Backend Dependency on `/`:** All figures, charts, screening scorecards, cap table slices, and ledger events rendered on `/` come from curated static portfolio data (`src/components/landing/landingData.ts`) for instant SSR/hydration and zero Supabase or API requests on the marketing front door.
- **Visual Polarity:** Swiss Light (`#FAFAFA` / `#FFFFFF` / `1px #E4E4E7` borders) with Dark Contrast Bands (`#09090B` / `#111113` / `1px #27272A` borders) for the pinned telemetry showcase and closing CTA.
- **Approach Selected:** **Pinned Telemetry Storyteller** — editorial light hero and proof strip, a desktop-pinned `#09090B` `ScrollTrigger` narrative stage scrubbing through 4 Metrica modules, a light Swiss bento grid, and a dark closing CTA.

### Success Criteria
- A visitor at `/` immediately understands what Metrica does, sees realistic institutional telemetry in motion, and can jump straight into `/dashboard` or any highlighted module (`/ai-screening`, `/captable`, `/governance`, `/integrations`, `/comparison`, `/ledger`).
- All GSAP animations run exclusively on the client inside `useGSAP(..., { scope })`, animate compositor-only properties (`x`, `y`, `scale`, `scaleY`, `autoAlpha`), honor `prefers-reduced-motion: reduce`, and revert cleanly on route transitions.
- Navigating to `/dashboard` and all existing `(dashboard)` routes works identically to before, with sidebar navigation updated to target `/dashboard`.

---

## 2. Routing, Layout Architecture & File Boundaries

### 2.1 App Router Decoupling
Currently, `src/app/layout.tsx` wraps `{children}` in `<DashboardShell>`, forcing every route to render `DashboardProvider`, `LeftSidebar`, and `TopBar`. To separate public marketing routes from the authenticated/workspace shell:

1. **`src/app/layout.tsx` (Root Layout)**
   - Keeps `Inter` (`--font-inter`) and `JetBrains_Mono` (`--font-jetbrains`) Google fonts, `globals.css`, HTML metadata, and base `<body>` font/background classes.
   - **Removes** `<DashboardShell>` from RootLayout.
2. **`src/app/(dashboard)/layout.tsx` (New Dashboard Route Group Layout)**
   - Wraps `{children}` in `<DashboardShell>{children}</DashboardShell>`.
   - Applies to every route inside `src/app/(dashboard)/`.
3. **Route Mapping**
   - `src/app/page.tsx` → Public landing page at `/`.
   - `src/app/(dashboard)/dashboard/page.tsx` → Existing dashboard moved from `src/app/(dashboard)/page.tsx` to `/dashboard`.
   - Existing sub-routes remain at their current URLs:
     - `/ai-screening`
     - `/captable`
     - `/comparison`
     - `/governance`
     - `/help`
     - `/integrations`
     - `/ledger`
     - `/settings`
     - `/transactions`
4. **Internal Navigation Updates**
   - Update `src/components/layout/LeftSidebar.tsx` so the "Dashboard" navigation link points to `/dashboard` and `isNavActive('/dashboard')` checks `pathname === '/dashboard'` (or `pathname.startsWith('/dashboard')`).
   - Check and update any other internal `<Link href="/">` references inside `(dashboard)` or `TopBar.tsx` that expect `/` to be the dashboard home so they point to `/dashboard` (while keeping brand/home exit intentional if desired).

### 2.2 Landing Page Module Structure
Each unit has a single clear responsibility, clean props/data interface, and isolated GSAP scope:

- `src/lib/gsap.ts`
  - `"use client"` module that imports `gsap`, `ScrollTrigger`, and `useGSAP`, calls `gsap.registerPlugin(useGSAP, ScrollTrigger)` once, and re-exports them.
- `src/components/landing/landingData.ts`
  - Single source of truth for static landing page content: hero KPI cards, 12-bar revenue needle series, 4 institutional proof strip metrics, 4 pinned telemetry chapters (copy + module route + bespoke visual datasets), 4 bento capability cards, and footer links.
- `src/components/landing/LandingNav.tsx`
  - Sticky Swiss navigation bar with `1px` bottom hairline, `Metrica` monogram + `v2.4` mono badge, 3 anchor links (`#telemetry`, `#capabilities`, `#architecture`), ghost link to `/ai-screening`, and primary button to `/dashboard`.
- `src/components/landing/HeroSection.tsx`
  - Light `#FAFAFA` hero with `1px` architectural grid backdrop, emerald dot eyebrow, headline, subheadline, dual CTAs, and an interactive `#FFFFFF` executive dashboard cockpit preview.
- `src/components/landing/MetricStrip.tsx`
  - Light `#FFFFFF` 4-column `1px`-divided institutional proof strip with scroll-triggered tabular roll-ups.
- `src/components/landing/PinnedTelemetryStage.tsx`
  - Full-bleed `#09090B` dark pinned `ScrollTrigger` showcase (`id="telemetry"`) with 4 synced narrative chapters on the left and a `#111113` terminal frame on the right.
- `src/components/landing/CapabilitiesBento.tsx`
  - Light `#FAFAFA` 6-column Swiss bento grid (`id="capabilities"`, `#architecture` anchor) with `ScrollTrigger.batch()` reveals linking into `/integrations`, `/comparison`, and `/ledger`.
- `src/components/landing/ClosingCta.tsx`
  - Full-bleed `#09090B` closing CTA band funneling into `/dashboard` and `/ai-screening`.
- `src/components/landing/LandingFooter.tsx`
  - Compact `#09090B` 1-row footer with brand lockup, direct module links, and Venture Precision system tag.

### 2.3 Dependencies
Install in `package.json`:
- `gsap`
- `@gsap/react`

---

## 3. Content, Copy & Visual System

### 3.1 Venture Precision Design Tokens (from `design.md`)
- **Light Band Palette:**
  - Canvas: `#FAFAFA` (Zinc 50)
  - Card / Surface: `#FFFFFF`
  - Subdued Surface (headers, badges): `#F4F4F5` (Zinc 100)
  - Structural Borders: `#E4E4E7` (Zinc 200, 100% opacity 1px)
  - Primary Ink: `#09090B` (Zinc 950)
  - Secondary Ink: `#71717A` (Zinc 500)
- **Dark Contrast Band Palette:**
  - Canvas: `#09090B`
  - Terminal Surface: `#111113`
  - Elevated Sub-surface: `#18181B`
  - Structural Borders: `#27272A` (1px hairline)
  - Primary Ink: `#FAFAFA`
  - Secondary Ink: `#A1A1AA`
- **Semantic Telemetry Accents (badges, deltas, sparklines only — never full-card fills):**
  - Positive / Healthy: `#059669` (light) / `#10B981` (dark), tint `#ECFDF5`
  - Caution / Runway Threshold: `#D97706`
  - Alert / Burn Risk: `#E11D48`, tint `#FFF1F2`
- **Typography:**
  - Display & UI: `Inter` (`--font-sans`), headlines with tight tracking (`-0.03em` / `-0.025em`).
  - Numerics & Metadata: `JetBrains Mono` (`--font-mono`), `font-variant-numeric: tabular-nums`, uppercase section flags with `+0.06em` letter-spacing.
- **Shape & Elevation:**
  - Buttons, badges, inputs, tabs: `4px` radius (`rounded`).
  - Cards & terminal frames: `6px`–`8px` radius (`rounded-md` / `rounded-lg`).
  - Status dots: `9999px` (`5px` solid indicator).
  - Border-first depth: flat cards carry `box-shadow: none` and `1px` solid borders; elevated frames use at most the surgical ambient shadow `0 1px 2px 0 rgba(0, 0, 0, 0.04), 0 4px 12px 0 rgba(0, 0, 0, 0.03)`.

### 3.2 Section-by-Section Content Specification

1. **`LandingNav`**
   - Left: `24x24` `#09090B` rounded (`4px`) monogram `M`, `Metrica` semibold wordmark, `v2.4` `JetBrains Mono` pill (`#F4F4F5`, `1px #E4E4E7`).
   - Center (hidden on small mobile, visible `md:`): `Telemetry` (`#telemetry`), `Capabilities` (`#capabilities`), `Architecture` (`#architecture`).
   - Right: Ghost link `AI Screening` (`/ai-screening`) + Primary `#09090B` button `Open Dashboard →` (`/dashboard`, height `32px` or `36px`, `4px` radius).

2. **`HeroSection` (Light `#FAFAFA`)**
   - Subtle CSS architectural `1px` grid background (`#E4E4E7/50` hairlines).
   - Eyebrow badge: `5px` `#059669` dot + `INSTITUTIONAL PORTFOLIO INTELLIGENCE` in `label-caps`.
   - Headline (`h1`): `"Financial precision for modern venture portfolios."`
   - Subheadline: `"Real-time SaaS telemetry, AI deal screening, cap table modeling, and immutable ledger governance in a single executive workspace."`
   - CTAs:
     - Primary `#09090B`: `Launch Live Dashboard →` (`/dashboard`)
     - Secondary `#FFFFFF` outline (`1px #E4E4E7`): `Inspect Telemetry ↓` (smooth scrolls to `#telemetry`)
   - **Hero Cockpit Preview (`#FFFFFF`, `1px #E4E4E7`, `rounded-lg`):**
     - Top bar: `PORTFOLIO OVERVIEW · Q4 2026` + live status pill `● SYNCED`.
     - 3 KPI cells separated by `1px #F4F4F5` hairlines:
       - `NET PORTFOLIO ARR`: `$48.2M` with `+28.4% ↑` emerald trend tag.
       - `NET DOLLAR RETENTION`: `124.6%` with `+4.2% ↑` emerald trend tag.
       - `BURN MULTIPLE`: `0.82x` with `-0.14x ↓` emerald efficiency tag.
     - 12-bar monochrome/emerald revenue needle chart (bars scaled via GSAP `scaleY` from bottom) paired with a 3-row live company ticker strip (`Northstar Cloud`, `Vektor AI`, `Helios Ledger`).

3. **`MetricStrip` (Light `#FFFFFF`, `1px` top & bottom `#E4E4E7` borders)**
   - 4 equal `1px`-divided columns (`grid-cols-2 lg:grid-cols-4`):
     1. `$4.2B+` — `PORTFOLIO ARR TRACKED`
     2. `124.6%` — `MEDIAN NET RETENTION`
     3. `< 40ms` — `LEDGER REPLAY LATENCY`
     4. `100%` — `AUDIT-READY EVENT PARITY`

4. **`PinnedTelemetryStage` (Dark `#09090B`, `id="telemetry"`)**
   - Section header: `01 — CORE TELEMETRY` eyebrow + `"Four engines. Zero spreadsheet drift."`
   - **2-Column Stage (`lg:grid-cols-12`, 5 cols left / 7 cols right):**
     - **Left Rail (Narrative Chapters):**
       - Progress hairline bar along the rail + live index (`01 / 04` … `04 / 04`).
       - Chapter 1 (`01`): **Live SaaS Telemetry** — *"ARR waterfalls, cohort retention matrices, and burn runway without spreadsheet lag."* (`/dashboard`)
       - Chapter 2 (`02`): **AI Deal Screening** — *"Automated thesis scoring, red-flag extraction, and comparable benchmarking in seconds."* (`/ai-screening`)
       - Chapter 3 (`03`): **Cap Table & Dilution** — *"Scenario-test priced rounds, SAFEs, and liquidation preferences with exact ownership math."* (`/captable`)
       - Chapter 4 (`04`): **Governance & Immutable Ledger** — *"Commitment tracking, Stripe webhook parity, and deterministic event replay."* (`/governance`)
     - **Right Terminal Frame (`#111113`, `1px #27272A`, `rounded-lg`):**
       - Terminal chrome bar showing active chapter code (`MOD_01 // TELEMETRY`, etc.) and `Open module →` link to the corresponding live route.
       - 4 stacked/layered visual views (one active at a time, cross-faded by GSAP):
         1. *Telemetry:* Dark-mode SVG revenue needle bars + cohort retention cells + live ARR delta.
         2. *AI Screening:* Thesis fit score (`91 / 100`), emerald confidence bars for `Unit Economics`, `Retention Durability`, and `Burn Efficiency`, plus flagged risk note.
         3. *Cap Table:* Stacked equity ownership bars (`Founders 54.2%`, `Series A 24.8%`, `Seed 12.0%`, `Option Pool 9.0%`) with simulated Series B dilution delta.
         4. *Governance & Ledger:* 4 timestamped tabular rows (`evt_94a1 · stripe.invoice.paid · +$42,000 · VERIFIED`, etc.) with `1px #27272A` row hairlines.

5. **`CapabilitiesBento` (Light `#FAFAFA`, `id="capabilities"`)**
   - Section header (`id="architecture"` anchor supported via section sub-header or wrapper): `02 — ARCHITECTURE & INTEGRATIONS` eyebrow + `"Built for analytical stamina."`
   - 6-column responsive grid (`grid-cols-1 md:grid-cols-6`, `gap-4`), `1px #E4E4E7` `#FFFFFF` cards (`box-shadow: none`):
     - **Card 1 (span 3): Data Pipelines & Integrations** — Status chips (`Stripe ● Connected`, `QuickBooks ● Synced`, `NetSuite ● Active`, `Carta ● Verified`) + link to `/integrations`.
     - **Card 2 (span 3): Side-by-Side Portfolio Comparison** — Compact peer comparison table (`ARR Growth`, `Rule of 40`, `CAC Payback`) + link to `/comparison`.
     - **Card 3 (span 2): Transaction & Webhook Ledger** — Deterministic replay indicator + link to `/ledger`.
     - **Card 4 (span 4): Zero-Fatigue Swiss Precision** — Typography & layout invariants showcase (`JetBrains Mono tabular-nums` sample alignment, `1px` border discipline, keyboard-first navigation).

6. **`ClosingCta` & `LandingFooter` (Dark `#09090B`)**
   - Eyebrow: `READY FOR PARTNER REVIEW`
   - Headline: `"Every number, verified to the source."`
   - Subcopy: `"Open the live workspace to inspect portfolio telemetry, screen deals, and replay ledger events."`
   - CTAs: Primary `#FFFFFF` button (`#09090B` text) `Open Live Dashboard →` (`/dashboard`) + Secondary outline button (`#27272A` border, `#FAFAFA` text) `Explore AI Screening` (`/ai-screening`).
   - Footer: `Metrica` monogram + concise module links (`/dashboard`, `/ai-screening`, `/captable`, `/governance`, `/ledger`, `/integrations`) + `Venture Precision Design System`.

---

## 4. GSAP Motion Choreography & Impeccable Quality Bar

### 4.1 GSAP Architecture Rules (from installed official GSAP skills)
- **React Lifecycle (`gsap-react`):** Every animated component uses `useGSAP(() => { ... }, { scope: containerRef })` so all tweens, timelines, and ScrollTriggers are automatically scoped and reverted on unmount. Event-driven interactions (e.g., clicking a chapter in `PinnedTelemetryStage`) use `contextSafe` returned by `useGSAP`.
- **SSR Safety (`gsap-react`):** All GSAP components are `"use client"` and execute GSAP strictly inside `useGSAP`, never during server rendering.
- **Compositor-Only Performance (`gsap-performance`):** Only animate `x`, `y`, `scale`, `scaleY`, `rotation`, and `autoAlpha`. Never animate `width`, `height`, `top`, `left`, `margin`, or `padding`. Apply `will-change: transform` only to elements that actively animate.
- **Timelines (`gsap-timeline`):** Multi-step choreography uses `gsap.timeline({ defaults: { ... } })` with named labels and position parameters rather than manual `delay` chains.

### 4.2 Section Motion Specification
1. **`HeroSection`:**
   - Entrance `gsap.timeline({ defaults: { duration: 0.65, ease: "power3.out" } })` with labels `"badge"`, `"headline"`, `"cta"`, `"preview"` staggering upward (`y: 18 → 0`, `autoAlpha: 0 → 1`) and animating the 12 revenue needle bars (`scaleY: 0.15 → 1`, `transformOrigin: "bottom center"`, `stagger: 0.03`).
   - Desktop-only (`(min-width: 1024px) and (prefers-reduced-motion: no-preference)`) subtle pointer depth via `gsap.quickTo()` on the hero preview card (`±6px` max translation) and subtle `ScrollTrigger` parallax (`y: -24`, `scrub: true`).
2. **`MetricStrip`:**
   - One-shot `ScrollTrigger` (`start: "top 85%"`, `once: true`) animating proxy numeric objects (`{ value: 0 } → target`) and formatting into `tabular-nums` strings in `onUpdate`.
3. **`PinnedTelemetryStage`:**
   - Wrapped in `gsap.matchMedia()`:
     - **Desktop (`(min-width: 1024px) and (prefers-reduced-motion: no-preference)`):**
       - Top-level `gsap.timeline({ scrollTrigger: { trigger: stageRef.current, pin: true, start: "top top", end: "+=260%", scrub: 0.6, anticipatePin: 1 } })`.
       - Timeline contains 4 labeled phases (`"chapter-1"`, `"chapter-2"`, `"chapter-3"`, `"chapter-4"`), updating the active chapter state/progress rail (`scaleX` hairline) and cross-fading the 4 right-hand terminal panels (`autoAlpha` + `y` subtle shift).
       - Clicking a left-rail chapter uses a `contextSafe` handler calling `window.scrollTo` to the corresponding ScrollTrigger label progress position (`tl.scrollTrigger.labelToScroll(label)`).
     - **Mobile & Reduced Motion (`< 1024px` or `prefers-reduced-motion: reduce`):**
       - No pinning or scroll-jacking; renders all 4 chapters in a clean vertical stack with their corresponding terminal preview cards visible inline.
4. **`CapabilitiesBento`:**
   - `ScrollTrigger.batch(".bento-card", { start: "top 88%", once: true, onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.55, ease: "power2.out", overwrite: true }) })` inside `gsap.matchMedia()` so reduced-motion users see cards immediately without motion.
5. **`ClosingCta`:**
   - Single `ScrollTrigger` entrance (`autoAlpha: 0 → 1`, `y: 18 → 0`, `duration: 0.6`, `once: true`), bypassed under `prefers-reduced-motion: reduce`.

### 4.3 Impeccable Craft & Accessibility Criteria
- **Typography (`typeset`):** Enforce `h1` clamp scaling (`clamp(2.25rem, 4.5vw, 3.75rem)`), `-0.03em` display tracking, and `tabular-nums` on every metric, badge, and counter so numbers never jitter during animation.
- **Layout & Adaptation (`layout`, `adapt`):** Strict 4px spacing rhythm, 12-column desktop / 8-column tablet / 4-column mobile responsiveness, zero horizontal overflow (`overflow-x-clip` on sections—never `overflow-hidden` on a `position: sticky` ancestor or pinned trigger).
- **Hardening (`harden`):** Visible keyboard focus rings (`focus-visible:outline-2 focus-visible:outline-offset-2`), semantic `<header>`, `<main>`, `<section>`, `<footer>` landmarks, `aria-label` on icon-only controls, and readable contrast (`>= 4.5:1`) on both light `#FAFAFA` and dark `#09090B` bands.
- **Fallback Visibility:** Under `prefers-reduced-motion: reduce`, GSAP `matchMedia()` skips entrance hiding and renders all sections at `opacity: 1` with `transform: none`.

---

## 5. Verification Criteria

After implementation, all of the following must be verified:
1. **Static & Build Checks:**
   - `npm run lint` passes with zero errors.
   - `npm test` passes all existing tests.
   - `npm run build` succeeds cleanly with zero TypeScript or Next.js SSR errors (confirming GSAP never executes on the server).
2. **Functional & Routing Checks:**
   - `/` renders the new landing page cleanly without `DashboardSidebar` or `TopBar`, and fires zero `/api/companies` or `/api/dashboard` requests.
   - `/dashboard` renders the existing Metrica executive dashboard with `DashboardShell`, `LeftSidebar`, and `TopBar`.
   - Clicking CTAs on `/` navigates cleanly to `/dashboard`, `/ai-screening`, `/captable`, `/governance`, `/integrations`, `/comparison`, and `/ledger`.
   - `LeftSidebar` "Dashboard" link points to `/dashboard` and highlights accurately when active.
3. **Visual, Motion & Accessibility Checks:**
   - Desktop (`1280px+`): Hero timeline plays smoothly; proof counters roll up once; dark telemetry stage pins and scrubs cleanly across all 4 chapters; clicking chapters jumps scroll position; bento cards batch-reveal cleanly.
   - Mobile (`< 768px`): Pinned stage renders as a clean unpinned vertical stack with zero horizontal overflow.
   - `prefers-reduced-motion: reduce`: Zero pinning, zero hidden traps, all content visible immediately.
