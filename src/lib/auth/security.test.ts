import test from "node:test";
import assert from "node:assert/strict";
import {
  safeRedirectPath,
  checkPasswordRules,
  SignupSchema,
  LoginSchema,
  sanitizeGoogleAvatarUrl,
} from "./security";
import { checkAuthRateLimit, resetAuthRateLimits } from "./rate-limit";

test("safeRedirectPath accepts clean internal relative routes", () => {
  assert.equal(safeRedirectPath("/dashboard"), "/dashboard");
  assert.equal(safeRedirectPath("/ledger?company_id=abc&page=2"), "/ledger?company_id=abc&page=2");
  assert.equal(safeRedirectPath("/ai-screening"), "/ai-screening");
});

test("safeRedirectPath rejects open redirect vectors and falls back to /dashboard", () => {
  const malicious = [
    "//evil.com",
    "//evil.com/dashboard",
    "/\\evil.com",
    "/%2f%2fevil.com",
    "/%5cevil.com",
    "https://evil.com/dashboard",
    "http://evil.com",
    "javascript:alert(1)",
    "/dashboard\r\nSet-Cookie: a=b",
    "",
    null,
    undefined,
  ];
  for (const input of malicious) {
    assert.equal(
      safeRedirectPath(input),
      "/dashboard",
      `Expected malicious input ${JSON.stringify(input)} to fallback to /dashboard`
    );
  }
});

test("checkPasswordRules and SignupSchema enforce strong password policy", () => {
  const weak = checkPasswordRules("short1");
  assert.equal(weak.minLength, false);
  assert.equal(weak.mixedCase, false);
  assert.equal(weak.hasNumber, true);
  assert.equal(weak.hasSymbol, false);
  assert.equal(weak.score, 1);

  const strong = checkPasswordRules("Northstar2026!");
  assert.deepEqual(strong, {
    minLength: true,
    mixedCase: true,
    hasNumber: true,
    hasSymbol: true,
    score: 4,
  });

  const badRes = SignupSchema.safeParse({
    fullName: "Maya Lin",
    email: "maya@northstar.vc",
    password: "password123",
  });
  assert.equal(badRes.success, false);

  const goodRes = SignupSchema.safeParse({
    fullName: "Maya Lin",
    email: "MAYA@northstar.vc",
    password: "Northstar2026!",
  });
  assert.equal(goodRes.success, true);
  if (goodRes.success) {
    assert.equal(goodRes.data.email, "maya@northstar.vc");
  }
});

test("LoginSchema normalizes email and requires non-empty password", () => {
  const ok = LoginSchema.safeParse({
    email: "  Aris.Vance@Metrica.IO ",
    password: "any-password",
  });
  assert.equal(ok.success, true);
  if (ok.success) {
    assert.equal(ok.data.email, "aris.vance@metrica.io");
  }

  const bad = LoginSchema.safeParse({ email: "not-an-email", password: "" });
  assert.equal(bad.success, false);
});

test("sanitizeGoogleAvatarUrl allows only HTTPS Google avatar hosts", () => {
  assert.equal(
    sanitizeGoogleAvatarUrl("https://lh3.googleusercontent.com/a/ACg8ocK12345"),
    "https://lh3.googleusercontent.com/a/ACg8ocK12345"
  );
  assert.equal(sanitizeGoogleAvatarUrl("http://lh3.googleusercontent.com/a/x"), null);
  assert.equal(sanitizeGoogleAvatarUrl("https://evil.com/a.png"), null);
  assert.equal(sanitizeGoogleAvatarUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeGoogleAvatarUrl("data:image/svg+xml;base64,abc"), null);
});

test("checkAuthRateLimit enforces sliding window limit and recovers after expiry", () => {
  resetAuthRateLimits();
  const key = "login:127.0.0.1:test@example.com";
  let now = 100_000;

  for (let i = 0; i < 3; i++) {
    const r = checkAuthRateLimit(key, { limit: 3, windowMs: 60_000, now });
    assert.equal(r.allowed, true);
  }

  const blocked = checkAuthRateLimit(key, { limit: 3, windowMs: 60_000, now: now + 1000 });
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);

  const afterWindow = checkAuthRateLimit(key, { limit: 3, windowMs: 60_000, now: now + 61_000 });
  assert.equal(afterWindow.allowed, true);
});
