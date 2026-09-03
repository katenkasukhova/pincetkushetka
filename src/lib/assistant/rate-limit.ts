type RateLimitOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

export function createRateLimiter({ limit, windowMs, now = Date.now }: RateLimitOptions) {
  const requests = new Map<string, number[]>();

  return {
    consume(key: string): RateLimitResult {
      const currentTime = now();
      const windowStart = currentTime - windowMs;
      const recentRequests = (requests.get(key) ?? []).filter((time) => time > windowStart);

      if (recentRequests.length >= limit) {
        const retryAfterMs = Math.max(0, recentRequests[0] + windowMs - currentTime);
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1_000)) };
      }

      recentRequests.push(currentTime);
      requests.set(key, recentRequests);
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
