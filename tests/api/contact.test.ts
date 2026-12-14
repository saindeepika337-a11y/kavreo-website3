// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const createLead = vi.fn();
let hasService = true;
vi.mock("@/lib/leads", () => ({ createLead: (...a: unknown[]) => createLead(...a) }));
vi.mock("@/lib/supabase/service", () => ({ get hasService() { return hasService; }, supabaseService: vi.fn() }));

const valid = { name: "Jane Doe", business: "Acme", email: "jane@acme.com", phone: "+44 7700 900123", service: "Website Development", budget: "$500 – $1,500", message: "We want a new website for our shop." };
let ip = 0;
const post = (body: unknown, raw = false) => new Request("http://localhost/api/contact", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${++ip}` }, body: raw ? (body as string) : JSON.stringify(body) });

beforeEach(() => { createLead.mockReset(); createLead.mockResolvedValue({ id: "1", emailed: false }); hasService = true; });

describe("POST /api/contact", () => {
  it("saves a valid lead and returns ok", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const r = await POST(post(valid)); expect(r.status).toBe(200); expect(await r.json()).toEqual({ ok: true });
    expect(createLead).toHaveBeenCalledWith(expect.objectContaining({ email: "jane@acme.com", source: "contact_form" }));
  });
  it("returns 503 with a friendly message when the backend is not configured", async () => {
    hasService = false; const { POST } = await import("@/app/api/contact/route");
    const r = await POST(post(valid)); expect(r.status).toBe(503); expect((await r.json()).error).toMatch(/not configured/i);
  });
  it("returns 400 for invalid JSON", async () => { const { POST } = await import("@/app/api/contact/route"); expect((await POST(post("{oops", true))).status).toBe(400); });
  it("returns 400 with a message for invalid fields and does not save", async () => {
    const { POST } = await import("@/app/api/contact/route"); const r = await POST(post({ ...valid, email: "bad" }));
    expect(r.status).toBe(400); expect((await r.json()).error).toBeTruthy(); expect(createLead).not.toHaveBeenCalled();
  });
  it("silently drops bots that fill the honeypot", async () => {
    const { POST } = await import("@/app/api/contact/route"); const r = await POST(post({ ...valid, website: "http://spam" }));
    expect(r.status).toBe(200); expect(createLead).not.toHaveBeenCalled();
  });
  it("returns 500 if saving fails", async () => {
    createLead.mockRejectedValue(new Error("db")); const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { POST } = await import("@/app/api/contact/route"); expect((await POST(post(valid))).status).toBe(500); spy.mockRestore();
  });
  it("rate limits the same IP after 5 submissions", async () => {
    const { POST } = await import("@/app/api/contact/route"); const same = () => new Request("http://x", { method: "POST", headers: { "x-forwarded-for": "9.9.9.9" }, body: JSON.stringify(valid) });
    for (let i = 0; i < 5; i++) expect((await POST(same())).status).toBe(200);
    expect((await POST(same())).status).toBe(429);
  });
});
