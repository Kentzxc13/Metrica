import test from "node:test";
import assert from "node:assert/strict";
import { parseCreateCompanyInput } from "./validation";

test("parseCreateCompanyInput accepts valid PayPal payload with optional cap table stake", () => {
  const res = parseCreateCompanyInput({
    name: "PayPal",
    sector: "Fintech & Billing",
    stage: "Growth / Public",
    websiteDomain: "https://www.paypal.com/us",
    capitalInvested: 250000,
    ownershipPercent: 4.5,
  });
  assert.equal(res.success, true);
  if (res.success) {
    assert.equal(res.data.name, "PayPal");
    assert.equal(res.data.websiteDomain, "paypal.com");
    assert.equal(res.data.initial, "PP");
    assert.equal(res.data.logoUrl, "/logos/paypal-wordmark.svg");
    assert.equal(res.data.capitalInvested, 250000);
    assert.equal(res.data.ownershipPercent, 4.5);
  }
});

test("parseCreateCompanyInput computes startup monogram and accepts valid logoTone", () => {
  const res = parseCreateCompanyInput({
    name: "LatticeFlow Inc.",
    sector: "Enterprise SaaS",
    stage: "Seed",
    logoMode: "monogram",
    logoTone: "#064E3B",
    initials: "LF",
  });
  assert.equal(res.success, true);
  if (res.success) {
    assert.equal(res.data.initial, "LF");
    assert.equal(res.data.logoTone, "#064E3B");
    assert.equal(res.data.logoUrl, null);
  }
});

test("parseCreateCompanyInput rejects SSRF domains, SVG uploads, invalid tones, and out-of-range stakes", () => {
  const badDomain = parseCreateCompanyInput({
    name: "Acme",
    sector: "Enterprise SaaS",
    websiteDomain: "169.254.169.254",
  });
  assert.equal(badDomain.success, false);

  const badSvg = parseCreateCompanyInput({
    name: "Acme",
    sector: "Enterprise SaaS",
    logoMode: "upload",
    logoUrl: "data:image/svg+xml;base64,PHN2Zz4=",
  });
  assert.equal(badSvg.success, false);

  const badTone = parseCreateCompanyInput({
    name: "Acme",
    sector: "Enterprise SaaS",
    logoTone: "#ff00ff",
  });
  assert.equal(badTone.success, false);

  const badEquity = parseCreateCompanyInput({
    name: "Acme",
    sector: "Enterprise SaaS",
    ownershipPercent: 150,
  });
  assert.equal(badEquity.success, false);
});
