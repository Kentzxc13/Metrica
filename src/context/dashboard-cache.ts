import type { Company } from "@/types/company";

export const LEGACY_TRANSACTIONS_CACHE_KEY = "metrica_transactions_cache";

export function getTransactionsCacheKey(
  userId: string,
  workspaceId: string
): string {
  return `metrica_tx_cache:${userId}:${workspaceId}`;
}

export function getWelcomeGuideStorageKey(userId: string): string {
  return `metrica_welcome_seen:${userId}`;
}

export function resolveCurrentCompany(
  companies: Company[],
  selectedCompanyId: string
): Company | null {
  if (!Array.isArray(companies) || companies.length === 0) {
    return null;
  }
  const target = selectedCompanyId.trim().toLowerCase();
  if (!target) return companies[0];

  return (
    companies.find(
      (c) =>
        c.id.toLowerCase() === target ||
        c.name.toLowerCase().includes(target)
    ) ?? companies[0]
  );
}

export interface MinimalStorage {
  readonly length: number;
  key(index: number): string | null;
  removeItem(key: string): void;
}

/**
 * Purges all Metrica client-side cache entries (legacy + user-scoped)
 * so signing out or switching accounts can never flash another tenant's data.
 */
export function purgeMetricaClientStorage(
  storage: MinimalStorage | null | undefined,
  options?: { preserveWelcomeSeen?: boolean }
): void {
  if (!storage) return;
  const keysToRemove: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key) continue;
    if (
      options?.preserveWelcomeSeen &&
      key.startsWith("metrica_welcome_seen:")
    ) {
      continue;
    }
    if (key.startsWith("metrica_")) {
      keysToRemove.push(key);
    }
  }
  for (const key of keysToRemove) {
    storage.removeItem(key);
  }
}
