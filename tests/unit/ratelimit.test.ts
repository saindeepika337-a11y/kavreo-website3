import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clientIp, rateLimit } from "@/lib/ratelimit";
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
describe("rateLimit", () => {
  it("allows up to max hits then blocks", () => { const k = "t1"; for (let i = 0; i < 3; i++) expect(rateLimit(k, 3, 1000)).toBe(true); expect(rateLimit(k, 3, 1000)).toBe(false); });
  it("keys are independent", () => { for (let i = 0; i < 2; i++) rateLimit("a", 2, 1000); expect(rateLimit("a", 2, 1000)).toBe(false); expect(rateLimit("b", 2, 1000)).toBe(true); });
  it("frees up after the window passes", () => { const k = "t3"; rateLimit(k, 1, 1000); expect(rateLimit(k, 1, 1000)).toBe(false); vi.advanceTimersByTime(1001); expect(rateLimit(k, 1, 1000)).toBe(true); });
});
describe("clientIp", () => {
  const r = (h: Record<string, string>) => new Request("http://x", { headers: h });
  it("uses the first x-forwarded-for entry", () => expect(clientIp(r({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("1.2.3.4"));
  it("falls back to unknown", () => expect(clientIp(r({}))).toBe("unknown"));
});
