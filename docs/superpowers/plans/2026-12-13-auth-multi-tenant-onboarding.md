# Metrica Auth, Multi-Tenant Isolation & New-User Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement production-grade Supabase Auth (Email/Password + Google OAuth), PostgreSQL RLS multi-tenant workspace isolation, Aris Vance account provisioning, 2-step onboarding, an empty-state new-user dashboard with an enhanced Add Portfolio Company modal (100% authentic local brand SVGs + DiceBear people avatars), and a full security audit pass.

**Architecture:** Defense-in-depth multi-tenancy using `@supabase/ssr` HTTP-only cookies, Next.js 16 `src/proxy.ts` for session refresh and optimistic redirects, independent server-side `supabase.auth.getUser()` verification in layouts/Server Actions/API routes, and PostgreSQL RLS policies scoped via a `SECURITY DEFINER` helper `user_workspace_ids()`. All user-facing `/api/*` routes migrate off `SUPABASE_SERVICE_ROLE_KEY` to the RLS-backed SSR client; `SUPABASE_SERVICE_ROLE_KEY` is isolated strictly to `src/lib/supabase/admin.ts` (`server-only`) for `/api/webhooks/stripe` and the one-time Aris Vance provisioning script.

**Tech Stack:** Next.js 16.3.4 (App Router, `proxy.ts`), React 19, TypeScript, Tailwind CSS v4, `@supabase/ssr`, `@supabase/supabase-js`, `zod`, `@dicebear/core`, `@dicebear/collection` (`notionists`), `server-only`, `tsx --test`.

**Spec:** `docs/superpowers/specs/2026-12-13-auth-multi-tenant-onboarding-design.md`

## Global Constraints

- Next.js 16.3.4: use `src/proxy.ts` (never `middleware.ts`); await `cookies()` in Server Components, Server Actions, and Route Handlers.
- Never trust `supabase.auth.getSession()` on the server — always call `supabase.auth.getUser()`.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to client code or use it in user-facing API routes.
- Never hardcode credentials or passwords in committed code; Aris Vance's initial password comes strictly from `ARIS_INITIAL_PASSWORD` env var at script execution time.
- Brand marks: always use the exact `MetricaLogo` from `src/components/brand/BrandMarks.tsx`, and for known portfolio brands load 100% authentic official SVGs from `public/logos/*` (never hand-drawn approximations) rendered on crisp `#FFFFFF` with zero `"Brand matched"` pills.
- Default account avatars: `@dicebear/core` + `@dicebear/collection` (`notionists` people style) generated 100% locally (zero external CDN requests); Google OAuth `avatar_url` allowlisted strictly to `https://lh3.googleusercontent.com`.
- Logo uploads: strictly allow `image/png`, `image/jpeg`, `image/webp` ≤ 1 MB; **reject SVG uploads** to eliminate Stored XSS.
- Venture Precision + Hallmark + Unslop floor: no uppercase tracked eyebrows, no `transition-all`, no emojis, no greeting headlines/exclamation marks, no purple gradients/glows, crisp `:focus-visible`, `tabular-nums` on figures.

## Review Focus

1. **Cross-user `localStorage` flash:** Switching from Aris Vance to a freshly signed-up user in the same browser must never display Aris Vance's cached transactions (`metrica_transactions_cache` purged and keys scoped by `${userId}:${workspaceId}`). Covered by Task 8 tests.
2. **Protocol-relative & backslash open redirects on `?next=`:** Inputs like `//evil.com`, `/\evil.com`, `/%2f%2fevil.com`, and `javascript:alert(1)` passed to `/login?next=...` or `/auth/callback?next=...` must fall back to `/dashboard`. Covered by Task 2 tests.
3. **Empty workspace silent CloudNest fallback:** When `companies.length === 0`, `DashboardContext` must expose `currentCompany: null` rather than returning hardcoded `CloudNest Inc.` metrics, and every dashboard consumer must render cleanly without crashing. Covered by Task 8 tests.
4. **Cross-tenant IDOR on `/api/payments` and `/api/dashboard`:** An authenticated user supplying another workspace's `company_id` UUID (e.g., Aris Vance's CloudNest UUID) must receive `403`/`404`/empty data and never read or delete rows from another workspace. Covered by Task 5 tests & Task 9 live verification.
5. **Logo SSRF / Stored XSS payloads:** Malicious `website_domain` values (`169.254.169.254`, `localhost:3000`, `http://evil.com`) and `.svg` / `javascript:` `logo_url` values must be rejected by server-side validation before insert. Covered by Task 4 & Task 5 tests.

---

### Task 1: Dependencies, Database Migration & Aris Vance Provisioning

**Files:**
- Modify: `package.json`
- Create: `supabase/migrations/20261213_auth_multi_tenant_rls.sql`
- Create: `scripts/provision-aris.ts`

**Interfaces:**
- Produces: Database tables `public.profiles`, `public.workspaces`, `public.workspace_members`; `public.companies` columns (`workspace_id`, `website_domain`, `logo_url`, `logo_tone`, `stage`); functions `public.user_workspace_ids()`, `public.user_writable_workspace_ids()`, `public.handle_new_user()`; RLS policies across all 8 tables; seeded workspace `11111111-1111-4111-8111-111111111111` (`Metrica Syndicate Fund IV`) owning the 8 existing companies; provisioned Aris Vance auth user (`aris.vance@metrica.io`).

- [ ] **Step 1: Install required runtime dependencies**

Run: `npm install @supabase/ssr zod @dicebear/core @dicebear/collection server-only`
Expected: `package.json` updated cleanly with zero peer-dependency failures.

- [ ] **Step 2: Author idempotent SQL migration `supabase/migrations/20261213_auth_multi_tenant_rls.sql`**

Include:
- Tables `public.profiles` (with `avatar_url`, `avatar_seed`, `avatar_initials`, `onboarding_completed`), `public.workspaces`, `public.workspace_members` (`role IN ('owner','editor','viewer')`).
- Columns on `public.companies`: `workspace_id`, `website_domain`, `logo_url`, `logo_tone DEFAULT '#09090B'`, `stage DEFAULT 'Seed'`, plus index `idx_companies_workspace_id`.
- Deterministic seed workspace `11111111-1111-4111-8111-111111111111` (`Metrica Syndicate Fund IV`, slug `metrica-syndicate-fund-iv`), backfill existing `companies`, set `workspace_id NOT NULL`.
- `SECURITY DEFINER` helpers `user_workspace_ids()` and `user_writable_workspace_ids()` with `SET search_path = public`.
- `ENABLE ROW LEVEL SECURITY` + strict workspace-scoped policies for `authenticated` on all 8 tables (zero `anon` policies).
- `AFTER INSERT ON auth.users` trigger calling `public.handle_new_user()` (respecting `skip_default_workspace = 'true'` for admin seed).

- [ ] **Step 3: Apply migration to `METRICA` (`vczhwdtjkoscfrcbyfqc`) and disable email confirmation for tonight's testing via Composio**

Execute migration SQL against `vczhwdtjkoscfrcbyfqc` via Composio Supabase tool, disable `mailer_autoconfirm` (or enable auto-confirm) temporarily for tonight's live testing, and run a read-only verification query checking `pg_tables` (`rowsecurity = true`), `pg_policies` (policies active on all 8 tables), and `SELECT count(*) FROM public.companies WHERE workspace_id = '11111111-1111-4111-8111-111111111111'` returns `8`.

- [ ] **Step 4: Create `scripts/provision-aris.ts` and provision Aris Vance**

Reads `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `ARIS_INITIAL_PASSWORD` from env (throws if missing; never logs password). Creates or updates `aris.vance@metrica.io` with `email_confirm: true`, sets `profiles` (`full_name = 'Aris Vance'`, `role_title = 'Lead Investor & General Partner'`, `avatar_initials = 'AV'`, `onboarding_completed = true`), inserts `('11111111-1111-4111-8111-111111111111', userId, 'owner')` into `workspace_members`, and sets `workspaces.created_by = userId`.
Run script once with a strong initial password (shared privately in chat with the user to change anytime) and verify `auth.users` count is `1` and `workspace_members` links Aris to all 8 companies.

- [ ] **Step 5: Commit migration, script, and dependency lockfile**

```bash
git add package.json package-lock.json supabase/migrations/20261213_auth_multi_tenant_rls.sql scripts/provision-aris.ts
git commit -m "feat(db): add multi-tenant workspace schema, RLS policies, and Aris provisioning script"
```

---

### Task 2: Security & Auth Utilities (Validation, Open-Redirect Guard, Rate Limiter, Supabase SSR Clients)

**Files:**
- Create: `src/lib/auth/security.ts`
- Create: `src/lib/auth/rate-limit.ts`
- Create: `src/lib/auth/security.test.ts`
- Create: `src/lib/supabase/browser.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/admin.ts`
- Modify: `src/lib/supabase-browser.ts` (re-export SSR browser client so Realtime inherits user session!)

**Interfaces:**
- Produces:
  - `safeRedirectPath(raw: string | null | undefined, fallback?: string): string`
  - `LoginSchema`, `SignupSchema`, `OnboardingSchema`, `ProfileUpdateSchema`
  - `checkPasswordRules(password: string): { minLength: boolean; mixedCase: boolean; hasNumber: boolean; hasSymbol: boolean; score: number }`
  - `sanitizeGoogleAvatarUrl(url: string | null | undefined): string | null`
  - `checkAuthRateLimit(key: string, options?: { limit?: number; windowMs?: number }): { allowed: boolean; retryAfterSeconds: number }`
  - `createSupabaseBrowserClient()`, `createSupabaseServerClient()`, `supabaseAdmin`

- [ ] **Step 1: Write failing tests in `src/lib/auth/security.test.ts`**

Test assertions covering:
- `safeRedirectPath`: accepts `/dashboard`, `/ledger?company_id=abc`; rejects `//evil.com`, `/\evil.com`, `/%2f%2fevil.com`, `https://evil.com`, `javascript:alert(1)`, `""`, `null` → all return `/dashboard`.
- `SignupSchema` / `checkPasswordRules`: rejects `<10` chars, missing uppercase, missing lowercase, missing number, missing symbol; accepts `Northstar2026!`.
- `sanitizeGoogleAvatarUrl`: accepts `https://lh3.googleusercontent.com/a/xyz`; rejects `http://lh3.googleusercontent.com/x`, `https://evil.com/a.png`, `javascript:alert(1)`, `data:image/svg+xml,...`.
- `checkAuthRateLimit`: allows up to `limit` requests inside `windowMs`, blocks `limit + 1` with `retryAfterSeconds > 0`, allows again after window expires.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test src/lib/auth/security.test.ts`
Expected: FAIL (modules do not exist yet).

- [ ] **Step 3: Implement `src/lib/auth/security.ts`, `src/lib/auth/rate-limit.ts`, and Supabase SSR clients**

Implement exact signatures above. In `src/lib/supabase/server.ts`, use `createServerClient` from `@supabase/ssr` with `await cookies()` (handling read-only Server Component cookie writes gracefully in `try/catch`). In `src/lib/supabase/admin.ts`, add `import 'server-only';` and export `supabaseAdmin`. Update `src/lib/supabase-browser.ts` to re-export the `@supabase/ssr` browser client singleton.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx --test src/lib/auth/security.test.ts`
Expected: PASS (all security utility tests green).

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth/security.ts src/lib/auth/rate-limit.ts src/lib/auth/security.test.ts src/lib/supabase/browser.ts src/lib/supabase/server.ts src/lib/supabase/admin.ts src/lib/supabase-browser.ts
git commit -m "feat(auth): add Supabase SSR clients, Zod schemas, open-redirect guard, and rate limiter"
```

---

### Task 3: Server Auth Context, Next.js 16 `src/proxy.ts` & Auth Route Handlers/Actions

**Files:**
- Create: `src/lib/auth/context.ts`
- Create: `src/lib/auth/actions.ts`
- Create: `src/lib/auth/context.test.ts`
- Create: `src/proxy.ts`
- Create: `src/app/auth/callback/route.ts`
- Create: `src/app/auth/signout/route.ts`

**Interfaces:**
- Consumes: Task 2 (`createSupabaseServerClient`, `safeRedirectPath`, `LoginSchema`, `SignupSchema`, `checkAuthRateLimit`)
- Produces:
  - `export interface AuthUserContext { user: { id: string; email: string }; profile: { fullName: string; roleTitle: string; avatarUrl: string | null; avatarSeed: string; avatarInitials: string; onboardingCompleted: boolean }; workspace: { id: string; name: string; slug: string }; role: 'owner' | 'editor' | 'viewer' }`
  - `getAuthContext(): Promise<AuthUserContext | null>`
  - `requireWorkspaceContext(options?: { requireWrite?: boolean }): Promise<{ supabase: SupabaseClient; ctx: AuthUserContext } | { errorResponse: NextResponse }>`
  - Server Actions: `loginAction(prevState, formData)`, `signupAction(prevState, formData)`, `signoutAction()`, `resendVerificationAction(email)`
  - Route Handlers: `GET /auth/callback`, `POST /auth/signout` (rejects `GET` with `405`)

- [ ] **Step 1: Write failing tests in `src/lib/auth/context.test.ts`**

Test assertions for pure helper `evaluateWorkspaceAccess(user, membership, requireWrite)`:
- Returns `{ ok: false, status: 401 }` when `user` is `null`.
- Returns `{ ok: false, status: 403 }` when `membership` is missing.
- Returns `{ ok: false, status: 403 }` when `requireWrite: true` and `membership.role === 'viewer'`.
- Returns `{ ok: true }` when `requireWrite: true` and `membership.role === 'owner' | 'editor'`.
- Test proxy path classifier `classifyRouteAccess(pathname, isAuthenticated)`: verifies all protected prefixes redirect unauthenticated users to `/login?next=...` and `/login`, `/signup` redirect authenticated users to `/dashboard`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test src/lib/auth/context.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/auth/context.ts`, `src/lib/auth/actions.ts`, `src/proxy.ts`, `/auth/callback/route.ts`, and `/auth/signout/route.ts`**

Key security guarantees:
- `src/proxy.ts` refreshes cookies via `supabase.auth.getUser()`, enforces route redirects, and sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- `loginAction` checks rate limit, validates via `LoginSchema`, calls `signInWithPassword`, always returns generic `"Invalid email or password."` on auth failure, and redirects to `safeRedirectPath(next)`.
- `signupAction` checks rate limit, validates via `SignupSchema`, calls `signUp` with `emailRedirectTo` pointing to `${origin}/auth/callback`, returns `{ requiresEmailConfirmation: true, email }` when `data.user && !data.session`, or redirects to `/onboarding` when session is active.
- `/auth/callback` exchanges PKCE `code` via `exchangeCodeForSession`, syncs allowlisted Google `avatar_url` into `profiles` if present, and redirects to `/onboarding` if `!onboarding_completed` else `safeRedirectPath(next)`.
- `/auth/signout` exports ONLY `POST` (explicitly returns `405` on `GET`).

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx --test src/lib/auth/context.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth/context.ts src/lib/auth/actions.ts src/lib/auth/context.test.ts src/proxy.ts src/app/auth/callback/route.ts src/app/auth/signout/route.ts
git commit -m "feat(auth): add Next.js 16 proxy, server auth context, PKCE callback, and POST signout"
```

---

### Task 4: Authentic Brand Logo Resolver & DiceBear People Avatar System

**Files:**
- Create: `src/lib/brand/company-logos.ts`
- Create: `src/lib/brand/company-logos.test.ts`
- Create: `src/components/brand/CompanyAvatar.tsx`
- Create: `src/components/brand/UserAvatar.tsx`

**Interfaces:**
- Produces:
  - `KNOWN_BRAND_LOGOS`: maps normalized brand keys (`paypal`, `stripe`, `linear`, `figma`, `notion`, `anthropic`, `coinbase`, `airbnb`, `shopify`, `vercel`, `ycombinator`, `openai`, `cloudnest`, `acquiredflow`) to exact local `public/logos/*.svg` paths or `BrandMarks` keys (100% authentic official logos).
  - `ALLOWED_LOGO_TONES`: `['#09090B', '#1E293B', '#064E3B', '#3F3F46', '#44403C'] as const`
  - `sanitizeWebsiteDomain(raw: string | null | undefined): string | null`
  - `validateCompanyLogoUrl(url: string | null | undefined): string | null` (allows ONLY `/logos/*`, `https://www.google.com/s2/favicons?...`, or validated raster data/storage URLs — strictly rejects `.svg` uploads, `javascript:`, private IPs, localhost)
  - `computeCompanyInitials(name: string): string`
  - `resolveCompanyLogo(input: { name: string; websiteDomain?: string | null; logoUrl?: string | null }): { kind: 'local-svg' | 'brand-mark' | 'domain-favicon' | 'custom-image' | 'monogram'; src?: string; markKey?: 'cloudnest' | 'acquiredflow'; initials: string }`
  - `<CompanyAvatar name initial logoUrl websiteDomain logoTone size />` (renders official SVG/image strictly on crisp `#FFFFFF` with `#E4E4E7` hairline; monogram renders on `logoTone` with white mono initials)
  - `<UserAvatar seed fullName avatarUrl size />` (renders allowlisted Google photo with automatic fallback to local `@dicebear/core` + `@dicebear/collection` `notionists` illustrated people SVG!)

- [ ] **Step 1: Write failing tests in `src/lib/brand/company-logos.test.ts`**

Test assertions:
- `resolveCompanyLogo({ name: 'PayPal' })` → `{ kind: 'local-svg', src: '/logos/paypal-wordmark.svg', ... }`
- `resolveCompanyLogo({ name: 'Stripe', websiteDomain: 'stripe.com' })` → `{ kind: 'local-svg', src: '/logos/stripe.svg', ... }`
- `resolveCompanyLogo({ name: 'LatticeFlow Inc.' })` → `{ kind: 'monogram', initials: 'LF' }`
- `sanitizeWebsiteDomain`: accepts `https://www.PayPal.com/pricing` → `paypal.com`; rejects `localhost`, `127.0.0.1`, `169.254.169.254`, `http://10.0.0.1`, `javascript:alert(1)` → `null`.
- `validateCompanyLogoUrl`: rejects `data:image/svg+xml;base64,...`, `https://evil.com/x.svg`, `javascript:alert(1)`; accepts `/logos/stripe.svg` and valid `data:image/png;base64,...` within size limit.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test src/lib/brand/company-logos.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `company-logos.ts`, `CompanyAvatar.tsx`, and `UserAvatar.tsx`**

Verify every local SVG path referenced in `KNOWN_BRAND_LOGOS` exists on disk under `public/logos/`. Ensure `UserAvatar` generates `createAvatar(notionists, { seed, backgroundColor: ['f4f4f5', 'fafafa', 'e4e4e7'] }).toDataUri()` locally with zero external network calls.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx --test src/lib/brand/company-logos.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/brand/company-logos.ts src/lib/brand/company-logos.test.ts src/components/brand/CompanyAvatar.tsx src/components/brand/UserAvatar.tsx
git commit -m "feat(brand): add authentic local brand logo resolver and local DiceBear people avatars"
```

---

### Task 5: Harden All User-Facing `/api/*` Routes & Add `/api/companies` POST, `/api/onboarding`, `/api/profile`

**Files:**
- Modify: `src/app/api/companies/route.ts` (`GET` scoped by RLS + new `POST` with Zod + safe logo validation + optional cap_table seed)
- Modify: `src/app/api/dashboard/route.ts`
- Modify: `src/app/api/payments/route.ts`
- Modify: `src/app/api/captable/route.ts`
- Modify: `src/app/api/ledger/route.ts`
- Modify: `src/app/api/ledger/replay/route.ts`
- Modify: `src/app/api/evaluate/route.ts`
- Modify: `src/app/api/governance/route.ts`
- Modify: `src/app/api/governance/commitments/route.ts`
- Modify: `src/app/api/governance/commitments/[id]/route.ts`
- Modify: `src/app/api/governance/generate-probes/route.ts`
- Modify: `src/app/api/webhooks/stripe/route.ts` (switch import from legacy `@/lib/supabase` to `@/lib/supabase/admin`)
- Modify: `src/lib/supabase.ts` (remove unsafe dual-purpose service-role export or clearly deprecate so no user route uses it)
- Create: `src/app/api/onboarding/route.ts`
- Create: `src/app/api/profile/route.ts`
- Create: `src/app/api/companies/route.test.ts`

**Interfaces:**
- Consumes: Task 3 (`requireWorkspaceContext`), Task 4 (`sanitizeWebsiteDomain`, `validateCompanyLogoUrl`, `computeCompanyInitials`, `ALLOWED_LOGO_TONES`)
- Produces:
  - `POST /api/companies`: accepts `{ name, sector, stage, websiteDomain?, logoMode?, logoUrl?, logoTone?, initials?, capitalInvested?, ownershipPercent? }`, inserts into caller's `workspace.id`, returns `{ success: true, company }`.
  - `POST /api/onboarding`: updates caller's `profiles` (`full_name`, `role_title`, `avatar_initials`, `onboarding_completed = true`), updates caller's `workspaces` (`name`), and optionally creates first company.
  - `PATCH /api/profile`: updates caller's `full_name`, `role_title`, `workspace_name` (owner only for workspace rename).
  - All 11 existing user-facing routes return `401` unauthenticated, `403` on insufficient write role, and strictly query via `supabase` (RLS-backed SSR client) + sanitize errors (no raw DB messages leaked).

- [ ] **Step 1: Write failing tests in `src/app/api/companies/route.test.ts`**

Test `parseCreateCompanyInput(body)` validation:
- Accepts valid PayPal payload (`{ name: 'PayPal', sector: 'Fintech & Billing', stage: 'Growth / Public', websiteDomain: 'paypal.com', capitalInvested: 250000, ownershipPercent: 4.5 }`).
- Rejects empty company name, malicious `websiteDomain: '169.254.169.254'`, SVG `logoUrl`, negative `capitalInvested`, or `ownershipPercent > 100`.
- Rejects invalid `logoTone` hex not in `ALLOWED_LOGO_TONES`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test src/app/api/companies/route.test.ts`
Expected: FAIL.

- [ ] **Step 3: Refactor all 11 user-facing `/api/*` routes to `requireWorkspaceContext()` + create `/api/onboarding` & `/api/profile`**

Ensure:
- `GET /api/companies` returns `websiteDomain`, `logoUrl`, `logoTone`, `stage` alongside KPIs (and returns `companies: []` cleanly for a brand-new empty workspace!).
- `POST /api/companies` enforces `requireWrite: true`, validates inputs, inserts company scoped to `ctx.workspace.id`, and optionally inserts an initial `cap_table_holdings` row when `capitalInvested` or `ownershipPercent` is supplied.
- `GET/POST/DELETE /api/payments` verifies the target company exists in caller's workspace (via RLS-backed SSR client) and enforces `requireWrite: true` on `POST`/`DELETE`.
- `src/app/api/webhooks/stripe/route.ts` imports `supabaseAdmin` from `@/lib/supabase/admin`.
- Update `src/types/company.ts` to include optional `websiteDomain?: string | null`, `logoUrl?: string | null`, `logoTone?: string | null`, `stage?: string | null`.

- [ ] **Step 4: Run test suite to verify all API & webhook tests pass**

Run: `npm test`
Expected: PASS (all unit tests green, including existing Stripe webhook & landing tests).

- [ ] **Step 5: Commit**

```bash
git add src/app/api src/lib/supabase.ts src/types/company.ts
git commit -m "feat(api): enforce auth & RLS workspace isolation across all API routes and add onboarding/company creation endpoints"
```

---

### Task 6: Login (`/login`) & Sign Up (`/signup`) Pages (Venture Precision + Hallmark + Unslop + Impeccable)

**Files:**
- Create: `src/components/auth/AuthSplitShell.tsx`
- Create: `src/components/auth/GoogleOAuthButton.tsx`
- Create: `src/components/auth/LoginForm.tsx`
- Create: `src/components/auth/SignupForm.tsx`
- Modify: `src/app/(auth)/layout.tsx`
- Modify: `src/app/(auth)/login/page.tsx`
- Modify: `src/app/(auth)/signup/page.tsx`

**Interfaces:**
- Consumes: Task 3 (`loginAction`, `signupAction`, `resendVerificationAction`), Task 2 (`checkPasswordRules`, `createSupabaseBrowserClient`, `safeRedirectPath`), `MetricaLogo` from `src/components/brand/BrandMarks.tsx`
- Produces: Complete `/login` and `/signup` pages matching the approved visual preview (split light form + `#09090B` institutional telemetry ledger panel, exact `MetricaLogo`, Google SSO button, accessible email/password form, show/hide password toggle, live 4-rule strength checklist on signup, email-confirmation-pending screen when `requiresEmailConfirmation` is returned, zero slop tells).

- [ ] **Step 1: Read Impeccable `craft-floor.md` before UI edits**

Read `c:\Users\matub\OneDrive\Documents\Metrica\.agents\skills\impeccable\reference\craft-floor.md` to confirm zero craft violations.

- [ ] **Step 2: Build `AuthSplitShell.tsx`, `GoogleOAuthButton.tsx`, `LoginForm.tsx`, and `SignupForm.tsx`**

Follow the exact approved design from `auth-onboarding-design-preview.html`:
- Exact `MetricaLogo` from `BrandMarks.tsx`.
- `GoogleOAuthButton` calls `supabaseBrowser.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}` } })` with clear inline error handling if Google OAuth isn't configured yet.
- `LoginForm` uses `useActionState(loginAction, ...)` with accessible `role="alert"` error box and `?next=` propagation.
- `SignupForm` uses `useActionState(signupAction, ...)` with live 4-rule password checklist and clean Email Confirmation Pending state (with resend button).

- [ ] **Step 3: Wire `src/app/(auth)/layout.tsx`, `login/page.tsx`, and `signup/page.tsx`**

Server-check `getAuthContext()`: if already authenticated, redirect straight to `/dashboard` (or `/onboarding` if `!onboardingCompleted`). Pass validated `next` query param and any `?error=` callback message to the form.

- [ ] **Step 4: Verify TypeScript compilation (`npx tsc --noEmit`)**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/auth src/app/\(auth\)
git commit -m "feat(ui): build Venture Precision login and signup pages with Google OAuth and password strength validation"
```

---

### Task 7: 2-Step Onboarding Flow (`/onboarding`) & Enhanced Add Portfolio Company Modal

**Files:**
- Create: `src/components/modals/AddCompanyModal.tsx`
- Create: `src/components/onboarding/OnboardingWizard.tsx`
- Create: `src/app/(onboarding)/onboarding/page.tsx`

**Interfaces:**
- Consumes: Task 3 (`getAuthContext`, `signoutAction`), Task 4 (`CompanyAvatar`, `resolveCompanyLogo`, `ALLOWED_LOGO_TONES`), Task 5 (`POST /api/onboarding`, `POST /api/companies`)
- Produces:
  - `/onboarding` route: server-protected (`!user` → `/login`, `onboardingCompleted` → `/dashboard`). Renders 2-step wizard (Step 1: Full name, Role/title, Fund name; Step 2: Optional first portfolio company with live authentic brand/monogram preview OR *"Skip for now"* to enter the empty workspace).
  - `<AddCompanyModal isOpen onClose onCreated workspaceName />`: matches approved Tab 5 design (live identity preview strip on clean white `#FFFFFF` with **zero `"Brand matched"` pill**, 100% authentic local brand SVGs via `CompanyAvatar`, Auto-detect / Monogram / Safe PNG-JPG-WebP Upload modes, optional collapsible Initial Shareholder Position).

- [ ] **Step 1: Implement `src/components/modals/AddCompanyModal.tsx`**

Match approved Tab 5 preview strictly:
- Zero `"Brand matched"` green pill.
- Authentic logos always rendered on crisp `#FFFFFF` with `#E4E4E7` hairline (never tinted with monogram tone!).
- Raster upload client-side check (`image/png`, `image/jpeg`, `image/webp`, ≤ 1 MB, SVG rejected with clear message) + server-side validation on `POST /api/companies`.

- [ ] **Step 2: Implement `src/components/onboarding/OnboardingWizard.tsx` and `src/app/(onboarding)/onboarding/page.tsx`**

Header displays exact `MetricaLogo`, signed-in email, and POST `Sign out` form (`action={signoutAction}`). Step 2 allows adding a first company (with live `CompanyAvatar` preview) or clicking *"Skip for now"* to complete onboarding with 0 companies and open the empty dashboard.

- [ ] **Step 3: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/modals/AddCompanyModal.tsx src/components/onboarding src/app/\(onboarding\)
git commit -m "feat(onboarding): add 2-step onboarding flow and enhanced Add Portfolio Company modal"
```

---

### Task 8: Dynamic User Shell, Cache Isolation, Empty-State New-User Dashboard & Smart Landing CTAs

**Files:**
- Modify: `src/app/(dashboard)/layout.tsx` (Server Component enforcing `getAuthContext()` + `onboardingCompleted` check)
- Modify: `src/components/layout/DashboardShell.tsx` (accepts `initialAuth: AuthUserContext`)
- Modify: `src/context/DashboardContext.tsx` (remove hardcoded CloudNest fallback when `companies.length === 0`; add `auth`, `currentCompany: Company | null`, `refreshCompanies()`, `clearClientCaches()`, user-scoped `localStorage` key `metrica_tx_cache:${userId}:${workspaceId}`)
- Create: `src/context/dashboard-cache.test.ts`
- Create: `src/components/dashboard/EmptyWorkspaceDashboard.tsx`
- Create: `src/components/modals/WelcomeGuideModal.tsx` (one-time dismissible 3-step First-Run Instruction Modal shown on first arrival at `/dashboard`, persisted per `userId` in `localStorage` as `metrica_welcome_seen:<userId>`, with `Add first company` CTA and `Explore workspace` dismiss, plus reopen button on empty dashboard)
- Modify: `src/app/(dashboard)/dashboard/page.tsx` (render `<EmptyWorkspaceDashboard />` when `!isCompaniesLoading && companies.length === 0`, and handle 1 company with 0 payments gracefully!)
- Modify: `src/components/layout/LeftSidebar.tsx` (dynamic user name/role + DiceBear `UserAvatar` + Account popover with Settings & POST Sign Out + empty-state switcher with *"Add portfolio company"* button + `CompanyAvatar` in switcher!)
- Modify: `src/components/layout/TopBar.tsx` (dynamic DiceBear `UserAvatar` + Account popover + safe title when `currentCompany` is null)
- Modify: `src/app/(dashboard)/settings/page.tsx` (hydrate profile & workspace from real `auth` context and save via `PATCH /api/profile`)
- Modify: `src/app/page.tsx`, `src/components/landing/OrbitalHero.tsx`, `src/components/landing/V2ClosingFooter.tsx` (Smart Landing CTAs based on server auth state!)

**Interfaces:**
- Consumes: Task 3 (`AuthUserContext`, `getAuthContext`, `signoutAction`), Task 4 (`CompanyAvatar`, `UserAvatar`), Task 7 (`AddCompanyModal`)
- Produces: Fully authenticated multi-user dashboard shell with zero cross-user cache leaks, authentic empty-state new-user dashboard, dynamic Aris Vance vs. new-user profiles, and auth-aware landing page CTAs.

- [ ] **Step 1: Write failing tests in `src/context/dashboard-cache.test.ts`**

Test assertions:
- `getTransactionsCacheKey(userId, workspaceId)` scopes key uniquely per user + workspace (`metrica_tx_cache:<userId>:<workspaceId>`).
- `resolveCurrentCompany(companies, selectedId)` returns `null` when `companies` is `[]` (NEVER falls back to hardcoded `CloudNest Inc.`).
- `purgeMetricaClientStorage(storage)` removes all keys starting with `metrica_` (including legacy `metrica_transactions_cache`).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test src/context/dashboard-cache.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `DashboardContext`, Server `(dashboard)/layout.tsx`, `EmptyWorkspaceDashboard.tsx`, dynamic `LeftSidebar`/`TopBar`/`settings`, and Smart Landing CTAs**

Also check other dashboard sub-pages (`/comparison`, `/ai-screening`, `/ledger`, `/captable`, `/governance`, `/integrations`) for any direct `currentCompany.id` / `currentCompany.name` dereferences so they handle `currentCompany === null` safely without crashing when a brand-new user navigates around!

- [ ] **Step 4: Run full automated test suite + production build check**

Run: `npm test` and `npm run build`
Expected: All tests PASS and Next.js production build succeeds with 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/app/\(dashboard\) src/components/layout src/components/dashboard src/context src/app/page.tsx src/components/landing
git commit -m "feat(dashboard): wire dynamic auth shell, empty-state onboarding dashboard, and smart landing CTAs"
```

---

### Task 9: End-to-End Browser Verification, Hallmark/Unslop/Impeccable Polish & Focused Security Audit

**Files:**
- Modify: Any polish or security-remediation edits discovered during verification.

- [ ] **Step 1: Live end-to-end verification in Chrome (Desktop + Mobile)**

Start `npm run dev` and verify via the `browser` subagent:
1. Signed-out landing page (`/`) shows `Log in` + `Get Started` and smart CTAs pointing to `/signup` / `/login`; hitting `/dashboard` unauthenticated redirects to `/login?next=%2Fdashboard`.
2. Sign in as **Aris Vance** (`aris.vance@metrica.io`) → lands directly on `/dashboard` showing Aris's DiceBear avatar, *"Aris Vance · Lead Investor & General Partner"*, and all 8 live portfolio companies (CloudNest, QuickBill, etc.).
3. Sign out (POST) → verify `localStorage` is purged and `/dashboard` redirects back to `/login`.
4. Register a **brand-new user** on `/signup` → lands on `/onboarding` → complete Step 1 + click *"Skip for now"* on Step 2 → lands on **New-User Empty Dashboard** showing `$0` baseline, zero CloudNest data, Workspace readiness checklist, and user's DiceBear people avatar.
5. Open **Add portfolio company** modal → type `PayPal` (verify authentic official PayPal logo on crisp white, no green background, no `"Brand matched"` pill!) → add company → verify dashboard updates cleanly!
6. Verify mobile (`390px`) layout on `/login`, `/signup`, `/onboarding`, and empty `/dashboard`.

- [ ] **Step 2: Run Focused Security Audit (`security-audit` skill guidance mode)**

Audit every real trust boundary we introduced:
- Verify unauthenticated requests to `/api/companies`, `/api/dashboard`, `/api/payments`, `/api/captable`, `/api/ledger`, `/api/governance` all return `401`.
- Verify a newly registered user calling `/api/dashboard?company_id=a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11` (Aris Vance's CloudNest UUID) or `DELETE /api/payments` cannot read or delete any of Aris Vance's records.
- Verify `GET /auth/signout` returns `405` (CSRF protection).
- Verify `proxy.ts` security headers are present on responses.
- Verify no `SUPABASE_SERVICE_ROLE_KEY` leaks into `.next/static` client bundles.
- Fix any finding immediately and re-verify.

- [ ] **Step 3: Run final tests & build (`npm test && npm run build`) and commit any polish/fixes**

Run: `npm test` and `npm run build`
Expected: 100% green.

- [ ] **Step 4: Handoff Note for Email Confirmation Re-Enablement**

Remind the user when they finish testing new signups tonight, say the word and we will flip email confirmation back ON for `METRICA` (`vczhwdtjkoscfrcbyfqc`) via Composio (and share the exact Google OAuth callback URL `https://vczhwdtjkoscfrcbyfqc.supabase.co/auth/v1/callback` for Supabase Auth → Providers → Google).
