import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  KNOWN_BRAND_LOGOS,
  ALLOWED_LOGO_TONES,
  sanitizeWebsiteDomain,
  validateCompanyLogoUrl,
  computeCompanyInitials,
  resolveCompanyLogo,
} from "./company-logos";

test("all local SVG assets in KNOWN_BRAND_LOGOS exist on disk", () => {
  for (const [brand, entry] of Object.entries(KNOWN_BRAND_LOGOS)) {
    if (entry.kind === "local-svg" && entry.src) {
      const fullPath = join(process.cwd(), "public", entry.src.replace(/^\//, ""));
      assert.equal(
        existsSync(fullPath),
        true,
        `Missing authentic logo asset for ${brand}: ${fullPath}`
      );
    }
  }
});

test("resolveCompanyLogo matches official local assets for PayPal, Stripe, Linear, CloudNest", () => {
  const paypal = resolveCompanyLogo({ name: "PayPal" });
  assert.equal(paypal.kind, "local-svg");
  assert.equal(paypal.src, "/logos/paypal-wordmark.svg");

  const stripe = resolveCompanyLogo({ name: "Stripe", websiteDomain: "stripe.com" });
  assert.equal(stripe.kind, "local-svg");
  assert.equal(stripe.src, "/logos/stripe.svg");

  const linear = resolveCompanyLogo({ name: "Linear" });
  assert.equal(linear.kind, "local-svg");
  assert.equal(linear.src, "/logos/linear.svg");

  const cloudnest = resolveCompanyLogo({ name: "CloudNest Inc." });
  assert.equal(cloudnest.kind, "brand-mark");
  assert.equal(cloudnest.markKey, "cloudnest");

  for (const [companyName, expectedMark] of [
    ["PayLoop Platform", "payloop"],
    ["NimbusPay Gateway", "nimbuspay"],
    ["QuickBill SaaS", "quickbill"],
    ["CyberShield", "cybershield"],
    ["FlowOps", "flowops"],
    ["DataSync", "datasync"],
    ["PulseAI", "pulseai"],
    ["Metrica Platform", "metrica"],
  ] as const) {
    const res = resolveCompanyLogo({ name: companyName });
    assert.equal(res.kind, "brand-mark", `${companyName} should resolve to a brand-mark`);
    assert.equal(res.markKey, expectedMark);
  }
});

test("resolveCompanyLogo falls back to clean startup monogram when unknown and no domain", () => {
  const startup = resolveCompanyLogo({ name: "LatticeFlow Inc." });
  assert.equal(startup.kind, "monogram");
  assert.equal(startup.initials, "LF");

  assert.equal(computeCompanyInitials("QuickBill SaaS"), "QB");
  assert.equal(computeCompanyInitials("Acme"), "AC");
});

test("sanitizeWebsiteDomain accepts valid public hostnames and blocks SSRF/private/malicious values", () => {
  assert.equal(sanitizeWebsiteDomain("https://www.PayPal.com/us/home"), "paypal.com");
  assert.equal(sanitizeWebsiteDomain("stripe.com"), "stripe.com");
  assert.equal(sanitizeWebsiteDomain("app.linear.app/team"), "app.linear.app");

  const malicious = [
    "localhost",
    "localhost:3000",
    "127.0.0.1",
    "169.254.169.254",
    "http://10.0.0.1/admin",
    "192.168.1.1",
    "[::1]",
    "javascript:alert(1)",
    "file:///etc/passwd",
    "notadomain",
    "",
  ];
  for (const input of malicious) {
    assert.equal(
      sanitizeWebsiteDomain(input),
      null,
      `Expected ${JSON.stringify(input)} to be rejected`
    );
  }
});

test("validateCompanyLogoUrl allows safe local SVGs and raster images, rejects SVG uploads and XSS", () => {
  assert.equal(validateCompanyLogoUrl("/logos/stripe.svg"), "/logos/stripe.svg");
  assert.equal(
    validateCompanyLogoUrl("https://www.google.com/s2/favicons?domain=datadog.com&sz=128"),
    "https://www.google.com/s2/favicons?domain=datadog.com&sz=128"
  );
  assert.equal(
    validateCompanyLogoUrl("data:image/png;base64,iVBORw0KGgo="),
    "data:image/png;base64,iVBORw0KGgo="
  );

  // Blocked XSS / SSRF / arbitrary vectors
  assert.equal(validateCompanyLogoUrl("data:image/svg+xml;base64,PHN2Zz4="), null);
  assert.equal(validateCompanyLogoUrl("https://evil.com/payload.svg"), null);
  assert.equal(validateCompanyLogoUrl("javascript:alert(1)"), null);
  assert.equal(validateCompanyLogoUrl("/logos/../etc/passwd"), null);
  assert.ok(ALLOWED_LOGO_TONES.includes("#09090B"));
});
