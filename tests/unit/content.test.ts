import { afterEach, describe, expect, it, vi } from "vitest";
import seed from "@/data/seed.json";

afterEach(() => { vi.resetModules(); vi.doUnmock("@/lib/supabase/public"); });

/** Builds a chainable supabase-js double that resolves to `result`. */
function fakeSupabase(result: { data: unknown; error: unknown }, settings: { key: string; value: unknown }[] = []) {
  const chain: any = { select: () => chain, eq: () => chain, order: () => chain, then: (res: (v: unknown) => unknown) => Promise.resolve(result).then(res) };
  return { hasSupabase: true, supabasePublic: () => ({ from: (t: string) => (t === "settings" ? { select: () => Promise.resolve({ data: settings }) } : chain) }) };
}

describe("content loader without Supabase", () => {
  it("returns the bundled seed for every collection", async () => {
    const c = await import("@/lib/content");
    expect(await c.getServices()).toHaveLength(seed.services.length);
    expect(await c.getProjects()).toHaveLength(seed.projects.length);
    expect(await c.getTestimonials()).toHaveLength(seed.testimonials.length);
    expect(await c.getPosts()).toHaveLength(seed.posts.length);
    expect((await c.getPackages()).length).toBe(3);
  });
  it("finds items by slug and returns null when unknown", async () => {
    const c = await import("@/lib/content");
    expect((await c.getService("website-development"))?.title).toBe("Website Development");
    expect(await c.getService("nope")).toBeNull();
    expect(await c.getProject("nope")).toBeNull();
    expect(await c.getPost("nope")).toBeNull();
  });
  it("default settings carry the default hero video path and a contact email", async () => {
    const c = await import("@/lib/content");
    const s = await c.getSettings();
    expect(s.heroVideo).toBe("/videos/hero.mp4");
    expect(s.email).toContain("@");
    expect(s.chatWelcome.length).toBeGreaterThan(10);
  });
  it("serviceImage prefers the explicit image, else the slug illustration", async () => {
    const c = await import("@/lib/content");
    expect(c.serviceImage({ slug: "x", image: "/a.png" })).toBe("/a.png");
    expect(c.serviceImage({ slug: "x", image: null })).toBe("/images/services/x.svg");
  });
});

describe("content loader with Supabase", () => {
  it("uses database rows when present", async () => {
    vi.doMock("@/lib/supabase/public", () => fakeSupabase({ data: [{ slug: "db-one", title: "From DB" }], error: null }));
    const c = await import("@/lib/content");
    expect((await c.getServices())[0].slug).toBe("db-one");
  });
  it("falls back to seed when the table is EMPTY (no blank sections)", async () => {
    vi.doMock("@/lib/supabase/public", () => fakeSupabase({ data: [], error: null }));
    const c = await import("@/lib/content");
    expect(await c.getTestimonials()).toHaveLength(seed.testimonials.length);
    expect((await c.getPosts()).length).toBeGreaterThan(0);
  });
  it("falls back to seed on a database error", async () => {
    vi.doMock("@/lib/supabase/public", () => fakeSupabase({ data: null, error: { message: "boom" } }));
    const c = await import("@/lib/content");
    expect(await c.getProjects()).toHaveLength(seed.projects.length);
  });
  it("falls back to seed if the client throws", async () => {
    vi.doMock("@/lib/supabase/public", () => ({ hasSupabase: true, supabasePublic: () => { throw new Error("network"); } }));
    const c = await import("@/lib/content");
    expect(await c.getServices()).toHaveLength(seed.services.length);
  });
  it("settings: DB values override defaults, blank values do not", async () => {
    vi.doMock("@/lib/supabase/public", () => fakeSupabase({ data: [], error: null }, [{ key: "hero_video_url", value: "https://cdn.x/v.mp4" }, { key: "email", value: "   " }, { key: "whatsapp", value: "447700900123" }]));
    const c = await import("@/lib/content");
    const s = await c.getSettings();
    expect(s.heroVideo).toBe("https://cdn.x/v.mp4");
    expect(s.whatsapp).toBe("447700900123");
    expect(s.email).toContain("@");
  });
});
