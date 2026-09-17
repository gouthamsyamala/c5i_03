import { describe, it, expect } from "vitest";
import { checkRateLimit } from "./rateLimit";

describe("checkRateLimit", () => {
  it("allows the first 20 requests from an IP, then blocks the 21st", () => {
    const ip = "203.0.113.42";
    let lastResult: ReturnType<typeof checkRateLimit> | undefined;

    for (let i = 0; i < 20; i++) {
      lastResult = checkRateLimit(ip);
      expect(lastResult.allowed).toBe(true);
    }

    const blocked = checkRateLimit(ip);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
  });

  it("tracks separate IPs independently", () => {
    const a = checkRateLimit("203.0.113.1");
    const b = checkRateLimit("203.0.113.2");
    expect(a.allowed).toBe(true);
    expect(b.allowed).toBe(true);
  });
});
