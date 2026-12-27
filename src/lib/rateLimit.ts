/**
 * Fixed-window counter kept in memory. Each serverless instance has its own
 * counter and it resets on cold start, so this slows down abuse but is not a
 * hard limit. The hard limit is a rate limiting rule in Vercel Firewall
 * (see DEPLOY.md).
 */
export function createRateLimiter(limit: number, windowMs: number, maxKeys = 5000) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  /** Counts one attempt. Returns 0 if allowed, otherwise seconds until retry. */
  return function hit(key: string): number {
    const now = Date.now();
    const current = windows.get(key);

    if (current && current.resetAt > now) {
      if (current.count >= limit) {
        return Math.ceil((current.resetAt - now) / 1000);
      }
      current.count += 1;
      return 0;
    }

    if (windows.size >= maxKeys) {
      for (const [k, w] of windows) {
        if (w.resetAt <= now) windows.delete(k);
      }
      if (windows.size >= maxKeys) windows.clear();
    }
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return 0;
  };
}
