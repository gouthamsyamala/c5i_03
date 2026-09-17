// Simple in-memory per-IP rate limiter, consistent with the existing
// in-memory-Map pattern already used in lib/store.ts.
//
// Limits POST /api/issues to a fixed number of requests per minute per
// IP, to guard against a script bulk-submitting fraudulent cases to
// flood the Submitted column.

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;

const hits = new Map<string, number[]>();

export function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const window = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);

  if (window.length >= MAX_REQUESTS_PER_WINDOW) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - window[0])) / 1000);
    return { allowed: false, retryAfter };
  }

  window.push(now);
  hits.set(ip, window);
  return { allowed: true };
}
