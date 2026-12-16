import test from "node:test";
import assert from "node:assert/strict";
import {
  getTransactionsCacheKey,
  resolveCurrentCompany,
  purgeMetricaClientStorage,
} from "./dashboard-cache";
import type { Company } from "@/types/company";

test("getTransactionsCacheKey isolates browser cache per user and workspace", () => {
  const keyAris = getTransactionsCacheKey("user-aris", "ws-aris");
  const keyNew = getTransactionsCacheKey("user-maya", "ws-maya");
  assert.notEqual(keyAris, keyNew);
  assert.equal(keyAris, "metrica_tx_cache:user-aris:ws-aris");
});

test("resolveCurrentCompany returns null for empty workspace (never falls back to hardcoded CloudNest)", () => {
  assert.equal(resolveCurrentCompany([], "cloudnest"), null);
  assert.equal(resolveCurrentCompany([], ""), null);
});

test("resolveCurrentCompany finds selected company or first company when non-empty", () => {
  const companies = [
    { id: "c1", name: "PayPal" } as Company,
    { id: "c2", name: "LatticeFlow Inc." } as Company,
  ];
  assert.equal(resolveCurrentCompany(companies, "c2")?.id, "c2");
  assert.equal(resolveCurrentCompany(companies, "unknown")?.id, "c1");
});

test("purgeMetricaClientStorage removes legacy and scoped metrica keys without touching unrelated keys", () => {
  const store = new Map<string, string>([
    ["metrica_transactions_cache", "[1,2,3]"],
    ["metrica_tx_cache:u1:w1", "[4,5]"],
    ["other_app_key", "keep-me"],
  ]);
  const mockStorage = {
    get length() {
      return store.size;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(k: string) {
      store.delete(k);
    },
  };

  purgeMetricaClientStorage(mockStorage);
  assert.equal(store.has("metrica_transactions_cache"), false);
  assert.equal(store.has("metrica_tx_cache:u1:w1"), false);
  assert.equal(store.get("other_app_key"), "keep-me");
});
