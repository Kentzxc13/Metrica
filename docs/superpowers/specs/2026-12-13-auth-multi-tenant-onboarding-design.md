# Metrica Authentication, Multi-Tenant Isolation & New-User Onboarding — Design Spec

**Date:** 2026-12-13  
**Status:** Draft for User Review  
**Architecture Path:** Full Defense-in-Depth (`@supabase/ssr` HTTP-only Cookies + PostgreSQL Row-Level Security + Next.js 16 `proxy.ts`)

---

## 1. Purpose & Scope

Introduce production-grade authentication, strict multi-tenant workspace isolation, and a guided first-run experience for Metrica:

1. **Login (`/login`) and Registration (`/signup`):** Email + Password and Google OAuth (PKCE), connected to smart landing page CTAs.
2. **Existing Persona Provisioning (Aris Vance):** Provision a real Supabase Auth account (`aris.vance@metrica.io`) owning the existing *"Metrica Syndicate Fund IV"* workspace with all 8 live portfolio companies (`CloudNest Inc.`, `QuickBill SaaS`, etc.) and historical telemetry.
3. **New-User Experience (`/onboarding` + Empty `/dashboard`):** Newly registered users complete a fast 2-step `/onboarding` flow (or skip step 2) and enter an isolated, empty workspace showing a clean `$0` / unlinked first-run dashboard with zero data leakage from other workspaces.
4. **Security Hardening:** Close all current unauthenticated API and service-role bypass trust boundaries, prevent IDOR, open redirects, account enumeration, logout CSRF, and cross-user client cache leakage.

### Explicit Non-Goals (YAGNI)
- No billing/subscription paywall or team email invite dispatch infrastructure in this phase (team invites UI can link to settings; `workspace_members` schema supports future invites).
- No custom password hashing or bespoke JWT minting — delegated to Supabase Auth.
- No marketing landing page redesign beyond auth-aware navbar/CTA links.

---

## 2. Database Schema & Row-Level Security (`vczhwdtjkoscfrcbyfqc`)

All 5 existing tables (`companies`, `payments`, `metric_rollups`, `cap_table_holdings`, `governance_commitments`) already have `rowsecurity = true` and `0` policies, with `company_id uuid` referencing `companies(id)`.

### 2.1 New Tables

1. **`public.profiles`**
   - `id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
   - `email text NOT NULL`
   - `full_name text NOT NULL DEFAULT ''`
   - `role_title text NOT NULL DEFAULT 'Managing Partner'`
   - `avatar_url text` (optional allowlisted HTTPS Google OAuth photo URL, e.g. `https://lh3.googleusercontent.com/...`)
   - `avatar_seed text` (deterministic seed for local DiceBear `notionists` avatar generation, defaulting to user `id`)
   - `avatar_initials text NOT NULL DEFAULT 'ME'`
   - `onboarding_completed boolean NOT NULL DEFAULT false`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - `updated_at timestamptz NOT NULL DEFAULT now()`

2. **`public.workspaces`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `name text NOT NULL`
   - `slug text UNIQUE NOT NULL`
   - `created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - `updated_at timestamptz NOT NULL DEFAULT now()`

3. **`public.workspace_members`**
   - `workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE`
   - `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
   - `role text NOT NULL CHECK (role IN ('owner', 'editor', 'viewer'))`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - `PRIMARY KEY (workspace_id, user_id)`

### 2.2 Anchoring Portfolio Data & Company Identity Columns
- Add `workspace_id uuid REFERENCES public.workspaces(id) ON DELETE CASCADE` to `public.companies`.
- Add optional company identity metadata columns to `public.companies`:
  - `website_domain text` (sanitized hostname only, e.g. `paypal.com`)
  - `logo_url text` (allowlisted local `/logos/*` path, validated public favicon/storage URL, or `NULL` to render the monogram)
  - `logo_tone text NOT NULL DEFAULT '#09090B'` (allowlisted Venture Precision hex tone for monogram fallback)
  - `stage text NOT NULL DEFAULT 'Seed'` (`Pre-Seed`, `Seed`, `Series A`, `Series B+`, `Growth / Public`)
- Create index `idx_companies_workspace_id ON public.companies(workspace_id)`.
- Seed deterministic workspace `"Metrica Syndicate Fund IV"` (`id = '11111111-1111-4111-8111-111111111111'`, `slug = 'metrica-syndicate-fund-iv'`), backfill `workspace_id` on all 8 existing `companies` rows, then enforce `ALTER TABLE public.companies ALTER COLUMN workspace_id SET NOT NULL`.

### 2.3 RLS Helper Functions (Search-Path Safe)
- `public.user_workspace_ids()` (`RETURNS SETOF uuid`, `LANGUAGE sql`, `STABLE`, `SECURITY DEFINER`, `SET search_path = public`): returns `workspace_id` from `workspace_members` where `user_id = auth.uid()`.
- `public.user_writable_workspace_ids()` (`RETURNS SETOF uuid`, `LANGUAGE sql`, `STABLE`, `SECURITY DEFINER`, `SET search_path = public`): returns `workspace_id` from `workspace_members` where `user_id = auth.uid()` and `role IN ('owner', 'editor')`.

### 2.4 Row-Level Security Policies (All Tables)
- `anon` role: **no policies** (default deny on all 8 tables).
- **`profiles`**:
  - `SELECT`: `auth.uid() = id`
  - `UPDATE`: `auth.uid() = id` (with `WITH CHECK (auth.uid() = id)`)
- **`workspaces`**:
  - `SELECT`: `id IN (SELECT public.user_workspace_ids())`
  - `UPDATE`/`DELETE`: `EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = id AND wm.user_id = auth.uid() AND wm.role = 'owner')`
- **`workspace_members`**:
  - `SELECT`: `workspace_id IN (SELECT public.user_workspace_ids())`
  - `INSERT`/`UPDATE`/`DELETE`: caller is `owner` of `workspace_id`
- **`companies`**:
  - `SELECT`: `workspace_id IN (SELECT public.user_workspace_ids())`
  - `INSERT`/`UPDATE`/`DELETE`: `workspace_id IN (SELECT public.user_writable_workspace_ids())`
- **`payments`, `metric_rollups`, `cap_table_holdings`, `governance_commitments`**:
  - `SELECT`: `EXISTS (SELECT 1 FROM public.companies c WHERE c.id = company_id AND c.workspace_id IN (SELECT public.user_workspace_ids()))`
  - `INSERT`/`UPDATE`/`DELETE`: `EXISTS (SELECT 1 FROM public.companies c WHERE c.id = company_id AND c.workspace_id IN (SELECT public.user_writable_workspace_ids()))`

### 2.5 Auto-Provisioning Trigger (`handle_new_user`)
- `AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user()` (`SECURITY DEFINER SET search_path = public`):
  1. Derives `full_name` from `NEW.raw_user_meta_data->>'full_name'` or `NEW.raw_user_meta_data->>'name'` or email local-part fallback.
  2. Derives 2-letter `avatar_initials`.
  3. Inserts into `public.profiles` (`onboarding_completed = false`).
  4. Unless `NEW.raw_user_meta_data->>'skip_default_workspace' = 'true'` (used only by the admin Aris Vance seed script), inserts a personal empty workspace into `public.workspaces` and adds `(workspace_id, NEW.id, 'owner')` into `public.workspace_members`.

### 2.6 Aris Vance Provisioning
- One-time local script `scripts/provision-aris.ts` (reads `ARIS_INITIAL_PASSWORD` from env, never hardcoded or committed):
  - Creates or updates `aris.vance@metrica.io` via `supabaseAdmin.auth.admin.createUser({ email: 'aris.vance@metrica.io', email_confirm: true, user_metadata: { full_name: 'Aris Vance', skip_default_workspace: 'true' } })`.
  - Updates `profiles` (`full_name = 'Aris Vance'`, `role_title = 'Lead Investor & General Partner'`, `avatar_initials = 'AV'`, `onboarding_completed = true`).
  - Inserts `('11111111-1111-4111-8111-111111111111', arisUserId, 'owner')` into `workspace_members` (`ON CONFLICT DO NOTHING`) and sets `workspaces.created_by = arisUserId`.

---

## 3. Authentication, Sessions & Security Architecture

### 3.1 Supabase Client Separation
- `src/lib/supabase/browser.ts`: `createBrowserClient` (`@supabase/ssr`) with `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `src/lib/supabase/server.ts`: `createServerClient` (`@supabase/ssr`) bound to Next.js 16 async `cookies()`.
- `src/lib/supabase/admin.ts`: `createClient` with `SUPABASE_SERVICE_ROLE_KEY`, guarded by `import 'server-only'`. Used ONLY in `/api/webhooks/stripe` (post-HMAC verification) and `scripts/provision-aris.ts`.
- Legacy `src/lib/supabase.ts` and `src/lib/supabase-browser.ts` are updated/replaced cleanly so no user-facing route accidentally imports a service-role client.

### 3.2 Next.js 16 `src/proxy.ts` + Server-Side Enforcement
- **`src/proxy.ts`** (Next.js 16 file convention):
  - Refreshes Supabase SSR auth cookies via `supabase.auth.getUser()`.
  - Protected prefixes: `/dashboard`, `/comparison`, `/ai-screening`, `/ledger`, `/transactions`, `/captable`, `/governance`, `/integrations`, `/settings`, `/help`, `/onboarding`. Unauthenticated requests redirect to `/login?next=<encodedSafePath>`.
  - Auth pages (`/login`, `/signup`): authenticated users redirect to `/dashboard` (or `/onboarding` if not onboarded).
  - Adds HTTP security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Independent Server Verification (Zero Trust on Proxy Alone):**
  - `src/lib/auth/context.ts` exposes:
    - `getAuthContext()`: verifies user via `supabase.auth.getUser()`, loads `profile` and primary `workspace` + `role` via RLS-backed SSR client.
    - `requireWorkspaceContext()`: used by all user-facing API routes & Server Actions; returns `{ supabase, user, profile, workspace, role }` or throws/returns `401 Unauthorized` (or `403 Forbidden` when role is insufficient for mutations).
  - `src/app/(dashboard)/layout.tsx` (Server Component): calls `getAuthContext()`, redirects to `/login` if unauthenticated, redirects to `/onboarding` if `!profile.onboarding_completed`, and passes verified initial auth state (`user`, `profile`, `workspace`, `role`) into `DashboardShell` / `DashboardProvider`.

### 3.3 Route & API Surface
- **Auth Pages & Handlers:**
  - `/login` — Email/Password Server Action + Google OAuth button.
  - `/signup` — Full Name + Email + Strong Password Server Action + Google OAuth button + Email Confirmation state when `user && !session`.
  - `/auth/callback` (`GET`) — Validates `code` and `next` via `safeRedirectPath()`, calls `exchangeCodeForSession(code)`, checks `profiles.onboarding_completed`, redirects safely.
  - `/auth/signout` (`POST` only) — Signs out on server, clears cookies, returns redirect to `/login`. Never accepts `GET`.
  - `/onboarding` — Protected page for users with `onboarding_completed = false` (users already onboarded redirect to `/dashboard`).
- **Hardened User-Facing APIs (all use `requireWorkspaceContext()` + RLS SSR client):**
  - `/api/companies` (`GET`, `POST` — `POST` enables creating a portfolio company in the caller's workspace during onboarding or from the enhanced Add Portfolio Company modal, with strict hostname/logo validation and optional initial `cap_table_holdings` entry if shareholder stake fields are supplied!)
  - `/api/dashboard` (`GET`)
  - `/api/payments` (`GET`, `POST`, `DELETE`) — verifies target company belongs to caller's workspace; requires `owner`/`editor` for `POST`/`DELETE`.
  - `/api/captable` (`GET`)
  - `/api/ledger` (`GET`) & `/api/ledger/replay` (`POST` — requires `owner`/`editor`).
  - `/api/evaluate` (`POST`)
  - `/api/governance` (`GET`), `/api/governance/commitments` (`GET`, `POST`), `/api/governance/commitments/[id]` (`PATCH`, `DELETE`), `/api/governance/generate-probes` (`POST`).
  - `/api/onboarding` (`POST`) — server-validated Zod payload updating caller's `profiles` (`full_name`, `role_title`, `avatar_initials`, `onboarding_completed = true`), caller's `workspaces` (`name`), and optionally creating their first `companies` row.
  - `/api/profile` (`PATCH`) — lets Settings page update real user profile fields safely (no mass-assignment of `role` or `workspace_id`).
- **Webhook Route Exception:**
  - `/api/webhooks/stripe` remains cookie-less, authenticated via Stripe HMAC signature verification, writing through `supabaseAdmin` strictly to the company matched by verified payload/ID.

### 3.4 Security Controls Checklist
| Threat | Mitigation |
|---|---|
| Broken Access Control / IDOR | All user APIs run under `@supabase/ssr` user session + PostgreSQL RLS + explicit `workspaceId` check; `SERVICE_ROLE_KEY` isolated to `admin.ts` (`server-only`). |
| Next.js Proxy Bypass | Every Server Layout, Server Action, and API Route independently verifies `supabase.auth.getUser()`. |
| Open Redirect (`?next=`) | `safeRedirectPath()` strictly allows only single-slash relative paths (`^\/(?![/\\])`), rejecting protocol-relative URLs, backslashes, and control characters. |
| Account Enumeration | Login always returns generic `"Invalid email or password."` Errors never disclose whether an email is registered. |
| Weak Credentials | Server + client Zod schema requires ≥ 10 chars, 1 uppercase, 1 lowercase, 1 number, 1 symbol. |
| Brute Force / Credential Stuffing | Server-side sliding-window rate limiter (`src/lib/auth/rate-limit.ts`) per IP + normalized email on login/signup actions, layered with Supabase Auth limits. |
| Logout CSRF | Sign-out is `POST`-only via Server Action / `POST /auth/signout`. |
| Cross-User Browser Cache Leak | `DashboardContext` scopes `localStorage` cache keys to `metrica_tx_cache:${userId}:${workspaceId}` and wipes all `metrica_*` client storage + state on sign-out or identity change. |
| Email Confirmation Toggle | Disabled tonight on `vczhwdtjkoscfrcbyfqc` via Composio for instant signup testing; `/signup` supports `user && !session` confirmation UI so re-enabling after testing requires zero code changes. |
| Error Information Disclosure | Raw Supabase/Postgres errors logged server-side only; clients receive sanitized messages. |
| Logo SSRF & Stored XSS | `website_domain` validated strictly as a public hostname (`^[a-z0-9-]+(\.[a-z0-9-]+)+$`, no IPs/localhost/schemes); `logo_url` restricted to allowlisted local `/logos/*` assets, HTTPS favicon CDN, or Supabase Storage raster uploads (`image/png`, `image/jpeg`, `image/webp` ≤ 1 MB — **SVG uploads strictly rejected** to eliminate Stored XSS). |

---

## 4. UI/UX Design Specification (Venture Precision + Hallmark + Unslop + Impeccable)

### 4.1 Design Direction (Unslop + Hallmark Floor)
- **Product:** Event-driven venture portfolio telemetry workspace for institutional investors and finance leaders.
- **Character:** Institutional, surgical, calm, exact.
- **World:** Financial ledger paper and machined monochrome instrumentation (`#FAFAFA` canvas, `#FFFFFF` surfaces, `#09090B` primary ink, `#E4E4E7` 1px borders, `#059669` semantic emerald strictly for positive deltas and verified states, `#E11D48` rose for critical risk/errors).
- **Typography:** Hanken Grotesk (`400`/`500`/`600` only, `-0.025em` to `-0.03em` on large headings, sentence case everywhere — **no uppercase tracked eyebrow labels**, **no italic emphasis**), JetBrains Mono with `tabular-nums` strictly for figures, status codes, and timestamps.
- **Craft Floor Rules:** 4px spacing scale, nested radii (`4px` controls, `6px`/`8px` panels), crisp `focus-visible` outlines, zero `transition-all`, zero emojis, zero glowing blobs, zero purple gradients, zero greeting headlines or exclamation marks, zero fake testimonials or invented metrics.

### 4.2 Surfaces
1. **Login (`/login`) & Sign Up (`/signup`):**
   - Split 2-column layout on desktop (single column on mobile): quiet `#FFFFFF` form panel paired with a dark `#09090B` institutional telemetry ledger specimen showing real Metrica architecture guarantees (idempotent SHA-256 event ingestion, workspace RLS isolation, live matrix visualization).
   - Google OAuth button (`Continue with Google`) + hairline divider + Email/Password form with show/hide password toggle, accessible inline errors, and (on `/signup`) Full Name + live 4-rule password checklist.
   - Graceful Email Confirmation pending screen when Supabase requires verification.
2. **2-Step Onboarding (`/onboarding`):**
   - Header with Metrica wordmark, signed-in email, and POST Sign Out button.
   - **Step 1 (Identity & Fund):** Full name, role/title, fund/workspace name.
   - **Step 2 (First Portfolio Company — Optional):** Company name + SaaS sector, or **"Skip for now"** to enter the empty workspace directly.
3. **New-User Empty Dashboard (`/dashboard`) & Dynamic Shell:**
   - Remove hardcoded `CloudNest Inc.` fallback from `DashboardContext.tsx`; represent empty state cleanly (`currentCompany: Company | null`).
   - `LeftSidebar` and `TopBar` bind to real authenticated user (`profile.full_name`, `profile.role_title`, `profile.avatar_initials`, `workspace.name`) and add a clean **Account Menu** (`System settings` + `POST Sign out`).
   - When `companies.length === 0`, `/dashboard` renders:
     - Quiet `$0` / unlinked baseline row (`$0` Monthly revenue, `0` Active customers, `—` Net churn, `0` Ledger events) — plain stat cards with no decorative mini-charts.
     - **Workspace activation panel** (focal moment): 3 concrete actions — (1) *Add your first portfolio company* (opens the enhanced **Add Portfolio Company Modal**), (2) *Configure Stripe webhook rail* (`/integrations`), (3) *Set governance thresholds* (`/settings`).
   - **Enhanced Add Portfolio Company Modal & 4-Tier Safe Logo System:**
     - **Live Identity Preview Bar** at the top of the modal showing the resolved mark/monogram, company name, sector, and stage exactly as it will appear in the workspace switcher.
     - **4-Tier Logo Resolution:**
       1. *Built-in Brand Library (100% Authentic Official SVGs):* Instant match directly against the real official brand SVG assets in `public/logos/*` (`stripe.svg`, `paypal-wordmark.svg`, `linear.svg`, `figma.svg`, `notion.svg`, `anthropic.svg`, `coinbase.svg`, `airbnb-wordmark.svg`, `shopify-wordmark.svg`, `vercel-wordmark.svg`, `ycombinator.svg`) and `BrandMarks.tsx` (`CloudNestLogo`, `AcquiredFlowLogo`) — never hand-drawn approximations and always rendered on a crisp white `#FFFFFF` surface with zero extra status pills.
       2. *Website Domain Icon:* If a public domain is provided (e.g., `datadog.com`), renders the verified domain icon on `#FFFFFF` with automatic fallback on error.
       3. *Custom Raster Upload:* Optional PNG/JPG/WebP upload (≤ 1 MB, SVG blocked for XSS safety).
       4. *Deterministic Startup Monogram:* For early-stage/stealth startups with no logo, automatically computes smart 2-letter initials (ignoring suffixes like `Inc.`, `LLC`, `Labs`, `SaaS`) on a selectable curated Venture Precision tone (`#09090B`, `#1E293B`, `#064E3B`, `#3F3F46`, `#44403C`).
   - **Default Account Avatars (DiceBear People):**
     - Uses `@dicebear/core` + `@dicebear/collection` (`notionists` illustrated people style) generated 100% locally as deterministic SVG data URIs from `profile.avatar_seed` / `user.id` (zero external CDN requests or tracking).
     - When a user signs in via Google OAuth, their Google profile photo (`avatar_url`, strictly allowlisted to `https://lh3.googleusercontent.com`) renders first, with automatic fallback to their DiceBear `notionists` avatar.
     - **Structured Fields:** Company Name (required), Website Domain (optional), Sector, Stage, plus collapsible/optional **Shareholder Position** (Capital Invested `$` & Ownership `%`, which optionally seeds an initial `cap_table_holdings` record).
   - **Brand Consistency:** All auth, onboarding, and dashboard chrome uses the exact `MetricaLogo` SVG component from `src/components/brand/BrandMarks.tsx`.
   - When a workspace has ≥ 1 company with 0 payments yet, `/dashboard` renders that company cleanly with `$0` metrics and an inline prompt to record or ingest its first billing event.
4. **Smart Landing Page CTAs (`src/app/page.tsx`, `OrbitalHero.tsx`, `V2ClosingFooter.tsx`):**
   - Server-checked session passed cleanly to client landing components.
   - Signed out: `Log in` (`/login`) + `Get Started` (`/signup`) in nav; Hero/Footer primary CTA routes to `/signup` and secondary to `/login`.
   - Signed in: Nav & Hero/Footer primary CTA switch to `Open dashboard` (`/dashboard`) with user initials shortcut.

---

## 5. Verification & Security Audit Plan

1. **Automated Unit Tests (`npm test`):**
   - `safeRedirectPath` open-redirect vectors (`//evil.com`, `/\evil.com`, `https://evil.com`, `/dashboard?tab=1`).
   - Password policy & auth Zod validation schemas.
   - Sliding-window rate limiter behavior and expiry.
   - `requireWorkspaceContext` 401/403 guard logic.
   - Empty workspace `DashboardContext` behavior (zero fallback to hardcoded CloudNest).
2. **Database & Cross-Tenant Isolation Verification:**
   - Apply SQL migration to `METRICA` (`vczhwdtjkoscfrcbyfqc`) via Composio; verify RLS policies on all 8 tables.
   - Disable email confirmation temporarily for testing via Composio.
   - Provision Aris Vance (`aris.vance@metrica.io`), verify Aris sees all 8 companies and live telemetry.
   - Register a brand-new user through `/signup` → `/onboarding` → empty `/dashboard`; verify the new user receives `0` companies and cannot read/mutate Aris Vance's company or payment UUIDs via API or browser Supabase client.
   - Re-enable email confirmation on `vczhwdtjkoscfrcbyfqc` once user completes tonight's live testing.
3. **Design & Visual QA:**
   - Browser inspection across desktop (`1440px`) and mobile (`390px`) for `/login`, `/signup`, `/onboarding`, empty `/dashboard`, Aris Vance `/dashboard`, and landing page (signed-out & signed-in).
   - Hallmark `sloplint` + Unslop checklist + Impeccable polish verification.
4. **Focused Security Audit (`security-audit` skill):**
   - Audit every new/modified auth file, `proxy.ts`, RLS policy, API route, and client cache boundary; verify zero confirmed vulnerabilities before handoff.
