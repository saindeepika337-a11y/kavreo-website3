// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
const createLead = vi.fn(); const insert = vi.fn();
let hasService = true;
vi.mock("@/lib/leads", () => ({ createLead: (...a: unknown[]) => createLead(...a) }));
vi.mock("@/lib/supabase/service", () => ({ get hasService() { return hasService; }, supabaseService: () => ({ from: () => ({ insert }) }) }));
let ip = 100;
const req = (body: unknown, raw = false) => new Request("http://x", { method: "POST", headers: { "x-forwarded-for": `10.1.0.${++ip}` }, body: raw ? (body as string) : JSON.stringify(body) });
beforeEach(() => { createLead.mockReset().mockResolvedValue({ id: "1" }); insert.mockReset().mockResolvedValue({}); hasService = true; });

const chat = { name: "Sam", business: "Shop", service: "Website Development", budget: "Under $500", email: "s@x.com", transcript: [{ from: "user", text: "hi" }] };
describe("POST /api/chat", () => {
  it("stores the lead with the transcript", async () => {
    const { POST } = await import("@/app/api/chat/route"); const r = await POST(req(chat)); expect(r.status).toBe(200);
    expect(createLead).toHaveBeenCalledWith(expect.objectContaining({ source: "chatbot", email: "s@x.com", phone: null }), chat.transcript);
  });
  it("503 when not configured", async () => { hasService = false; const { POST } = await import("@/app/api/chat/route"); expect((await POST(req(chat))).status).toBe(503); });
  it("400 when neither email nor phone is given", async () => { const { POST } = await import("@/app/api/chat/route"); const { email: _e, ...no } = chat; expect((await POST(req(no))).status).toBe(400); });
  it("400 on bad JSON", async () => { const { POST } = await import("@/app/api/chat/route"); expect((await POST(req("nope", true))).status).toBe(400); });
  it("500 when saving fails", async () => { createLead.mockRejectedValue(new Error("x")); const s = vi.spyOn(console, "error").mockImplementation(() => {}); const { POST } = await import("@/app/api/chat/route"); expect((await POST(req(chat))).status).toBe(500); s.mockRestore(); });
});
describe("POST /api/track", () => {
  it("records a valid page view and answers 204", async () => { const { POST } = await import("@/app/api/track/route"); const r = await POST(req({ type: "page_view", path: "/about" })); expect(r.status).toBe(204); expect(insert).toHaveBeenCalledWith({ type: "page_view", path: "/about" }); });
  it("ignores invalid events but still answers 204 (never breaks the page)", async () => { const { POST } = await import("@/app/api/track/route"); expect((await POST(req({ type: "x", path: "/" }))).status).toBe(204); expect(insert).not.toHaveBeenCalled(); });
  it("answers 204 and stores nothing when not configured", async () => { hasService = false; const { POST } = await import("@/app/api/track/route"); expect((await POST(req({ type: "page_view", path: "/" }))).status).toBe(204); expect(insert).not.toHaveBeenCalled(); });
  it("survives malformed bodies", async () => { const { POST } = await import("@/app/api/track/route"); expect((await POST(req("{{", true))).status).toBe(204); });
});
