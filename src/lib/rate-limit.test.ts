import { beforeEach, describe, expect, it } from "vitest";
import { rateLimit, resetRateLimits } from "./rate-limit";

describe("rateLimit", () => {
  beforeEach(() => resetRateLimits());

  it("permite até o limite e depois bloqueia", () => {
    for (let i = 0; i < 3; i++) {
      expect(rateLimit("chave-a", 3, 60_000).allowed).toBe(true);
    }
    const blocked = rateLimit("chave-a", 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("separa contadores por chave", () => {
    rateLimit("chave-a", 1, 60_000);
    expect(rateLimit("chave-a", 1, 60_000).allowed).toBe(false);
    expect(rateLimit("chave-b", 1, 60_000).allowed).toBe(true);
  });
});
