import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(rootDir, relPath), "utf8");
}

test("C1: /api/webhooks/stripe enforces strict HMAC verification and never falls back to companies[0]", () => {
  const src = readSrc("src/app/api/webhooks/stripe/route.ts");
  assert.ok(
    !src.includes("process.env.WEBHOOK_STRICT_MODE === 'true'"),
    "Webhook must always enforce strict signature verification, not opt-in WEBHOOK_STRICT_MODE"
  );
  assert.ok(
    src.includes("parseStripeEvent(rawBody, signature, webhookSecret, true)"),
    "Webhook must invoke parseStripeEvent with strict=true"
  );
  assert.ok(
    src.includes("status: 401"),
    "Webhook must reject missing/invalid signatures with 401"
  );
  assert.ok(
    !src.includes("error.message"),
    "Webhook must not leak raw database error.message to callers"
  );
  assert.ok(
    fs.existsSync(path.join(rootDir, "src/app/api/webhooks/stripe/simulate/route.ts")),
    "Authenticated /api/webhooks/stripe/simulate route must exist for StripeSimulatorModal"
  );
});

test("I1: /api/dashboard and /api/evaluate do not return hardcoded CloudNest fallbacks", () => {
  const dashSrc = readSrc("src/app/api/dashboard/route.ts");
  assert.ok(
    !dashSrc.includes("revenue: 54798"),
    "/api/dashboard must not return hardcoded 54798 CloudNest fallback"
  );
  assert.ok(
    dashSrc.includes("status: 404"),
    "/api/dashboard must return 404 when company is not found in caller workspace"
  );

  const evalSrc = readSrc("src/app/api/evaluate/route.ts");
  assert.ok(
    !evalSrc.includes("|| 'CloudNest Inc.'"),
    "/api/evaluate must not fall back to hardcoded CloudNest Inc."
  );
  assert.ok(
    !evalSrc.includes("|| comps[0]"),
    "/api/evaluate must not fall back to comps[0]"
  );

  const dashPage = readSrc("src/app/(dashboard)/dashboard/page.tsx");
  assert.ok(
    !dashPage.includes("Welcome back, Aris"),
    "Dashboard page must not hardcode Welcome back, Aris"
  );
});

test("I2: (dashboard)/layout.tsx keys DashboardShell by userId:workspaceId to prevent stale state", () => {
  const layoutSrc = readSrc("src/app/(dashboard)/layout.tsx");
  assert.ok(
    layoutSrc.includes("key={`${auth.user.id}:${auth.workspace.id}`}"),
    "DashboardShell must be keyed by user.id:workspace.id"
  );
});

test("I3: /api/payments and /api/governance/commitments enforce explicit workspace scoping without companies[0] fallback", () => {
  const paySrc = readSrc("src/app/api/payments/route.ts");
  assert.ok(
    !paySrc.includes("companyUuid = companies[0].id"),
    "POST /api/payments must not fall back to companies[0].id"
  );
  assert.ok(
    !paySrc.includes("inMemoryProcessedIds.add(normalizedPaymentId)"),
    "POST /api/payments must never store unscoped normalizedPaymentId in memory"
  );
  assert.ok(
    paySrc.includes("status: 404"),
    "DELETE /api/payments must return 404 when target payment is not found or blocked by RLS"
  );

  const govCommitSrc = readSrc("src/app/api/governance/commitments/route.ts");
  assert.ok(
    !govCommitSrc.includes("companies[0]"),
    "POST /api/governance/commitments must not fall back to companies[0]"
  );
});

test("I4: signupAction does not enumerate existing accounts and uses account-level rate limit bucket", () => {
  const actionsSrc = readSrc("src/lib/auth/actions.ts");
  assert.ok(
    !actionsSrc.includes('includes("already registered")'),
    "signupAction must not branch on already registered to prevent account enumeration"
  );
  assert.ok(
    actionsSrc.includes("login:acct:"),
    "loginAction must enforce an account-level rate-limit bucket resistant to X-Forwarded-For spoofing"
  );
});

test("I5: API routes do not leak raw database error.message details", () => {
  const ledgerSrc = readSrc("src/app/api/ledger/route.ts");
  assert.ok(
    !ledgerSrc.includes("details: error.message"),
    "/api/ledger must not return raw error.message details"
  );
  const evalSrc = readSrc("src/app/api/evaluate/route.ts");
  assert.ok(
    !evalSrc.includes("err.message"),
    "/api/evaluate must not return raw exception messages"
  );
});

test("I6: src/proxy.ts copies refreshed cookies onto redirect responses and sets Secure cookie options", () => {
  const proxySrc = readSrc("src/proxy.ts");
  assert.ok(
    proxySrc.includes("withCopiedCookies") && proxySrc.includes(".cookies.getAll()"),
    "proxy.ts must copy refreshed cookies onto redirect responses"
  );
  assert.ok(
    proxySrc.includes('process.env.NODE_ENV === "production"'),
    "proxy.ts must set Secure cookie option in production"
  );

  const authShellSrc = readSrc("src/components/auth/AuthSplitShell.tsx");
  assert.ok(
    !authShellSrc.includes("HTTP-only"),
    "AuthSplitShell copy must accurately reflect @supabase/ssr signed cookies rather than claiming HTTP-only"
  );
});
