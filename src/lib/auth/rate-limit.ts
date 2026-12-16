interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
const MAX_BUCKETS = 5_000;

export interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
  now?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkAuthRateLimit(
  key: string,
  options: RateLimitOptions = {}
): RateLimitResult {
  const limit = options.limit ?? 8;
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const now = options.now ?? Date.now();
  const cutoff = now - windowMs;

  if (buckets.size > MAX_BUCKETS) {
    for (const [k, entry] of buckets.entries()) {
      if (entry.timestamps.every((t) => t <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  const existing = buckets.get(key) ?? { timestamps: [] };
  existing.timestamps = existing.timestamps.filter((t) => t > cutoff);

  if (existing.timestamps.length >= limit) {
    const oldest = existing.timestamps[0];
    const retryMs = Math.max(1000, oldest + windowMs - now);
    buckets.set(key, existing);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryMs / 1000),
    };
  }

  existing.timestamps.push(now);
  buckets.set(key, existing);

  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function resetAuthRateLimits(): void {
  buckets.clear();
}
