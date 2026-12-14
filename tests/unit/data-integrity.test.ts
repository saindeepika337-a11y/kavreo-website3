import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import seed from "@/data/seed.json";
import { HERO_POSTER, HERO_VIDEO_DEFAULT, marquee, nav, stats, steps, team, why } from "@/data/site";

const pub = (p: string) => path.join(process.cwd(), "public", p);
const exists = (p: string) => fs.existsSync(pub(p));

describe("nothing is empty", () => {
  it("has 5 services, each with full copy and an icon", () => {
    expect(seed.services).toHaveLength(5);
    for (const s of seed.services) { expect(s.title && s.summary && s.intro && s.icon && s.slug).toBeTruthy(); expect(s.items.length).toBeGreaterThanOrEqual(4); }
  });
  it("has 3 priced packages with features and exactly one highlighted", () => {
    expect(seed.packages).toHaveLength(3);
    for (const p of seed.packages) { expect(p.price).toMatch(/\$/); expect(p.features.length).toBeGreaterThanOrEqual(3); expect(p.description).toBeTruthy(); }
    expect(seed.packages.filter((p) => p.highlighted)).toHaveLength(1);
  });
  it("has 5 projects with multi-paragraph case studies", () => {
    expect(seed.projects).toHaveLength(5);
    for (const p of seed.projects) { expect(p.body!.split(/\n{2,}/).length).toBeGreaterThanOrEqual(4); expect(p.cover_url).toBeTruthy(); }
  });
  it("has 4 testimonials with quote, name, company and avatar", () => {
    expect(seed.testimonials).toHaveLength(4);
    for (const t of seed.testimonials) { expect(t.quote.length).toBeGreaterThan(40); expect(t.name && t.company && t.project_type && t.avatar_url).toBeTruthy(); }
  });
  it("has 3 blog posts with body, excerpt, cover and a valid date", () => {
    expect(seed.posts).toHaveLength(3);
    for (const p of seed.posts) { expect(p.body.split(/\n{2,}/).length).toBeGreaterThanOrEqual(4); expect(p.excerpt && p.cover_url).toBeTruthy(); expect(Number.isNaN(Date.parse(p.published_at))).toBe(false); }
  });
  it("has no grammar slips such as \"a independent\" / \"a organi\"", () => { const all = JSON.stringify(seed); expect(all).not.toMatch(/\ba (independent|organi[sz]|inspir|enquir|average|easy|own)\b/i); });
  it("has FAQs with keywords so the chatbot can match them", () => { expect(seed.faqs.length).toBeGreaterThanOrEqual(8); for (const f of seed.faqs) expect(f.keywords).toBeTruthy(); });
  it("has process, principles, stats, team and marquee content", () => {
    expect(steps).toHaveLength(5); expect(why).toHaveLength(7); expect(stats).toHaveLength(4); expect(team).toHaveLength(4); expect(marquee.length).toBeGreaterThanOrEqual(5);
  });
  it("contains no leftover placeholder / TODO / dev wording in visible copy", () => {
    const strings: string[] = []; const walk = (v: unknown): void => { if (typeof v === "string") strings.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
    walk([seed, team, why, steps, stats]); const blob = strings.join("\n");
    for (const bad of [/placeholder/i, /lorem/i, /todo/i, /demo:/i, /not a real client/i, /edit in admin/i, /NEXT_PUBLIC/]) expect(blob).not.toMatch(bad);
  });
});

describe("unique identifiers", () => {
  it.each([["services", seed.services], ["projects", seed.projects], ["posts", seed.posts]] as const)("%s have unique slugs", (_n, list) => { const s = list.map((x) => x.slug); expect(new Set(s).size).toBe(s.length); for (const x of s) expect(x).toMatch(/^[a-z0-9-]+$/); });
});

describe("every referenced static asset exists on disk", () => {
  const refs: [string, string][] = [
    ...seed.services.map((s): [string, string] => [`service ${s.slug}`, s.image]),
    ...seed.projects.map((p): [string, string] => [`project ${p.slug}`, p.cover_url!]),
    ...seed.testimonials.map((t): [string, string] => [`testimonial ${t.name}`, t.avatar_url]),
    ...seed.posts.map((p): [string, string] => [`post ${p.slug}`, p.cover_url]),
    ...team.map((m): [string, string] => [`team ${m.role}`, m.image]),
    ["hero poster", HERO_POSTER], ["hero video", HERO_VIDEO_DEFAULT], ["og image", "/images/brand/og-image.png"], ["favicon", "/images/brand/icon.svg"], ["logo", "/logo/kavreo-logo.svg"], ["about collage", "/images/brand/about-collage.svg"],
  ];
  it.each(refs)("%s", (_n, p) => { expect(p.startsWith("/")).toBe(true); expect(exists(p)).toBe(true); expect(fs.statSync(pub(p)).size).toBeGreaterThan(200); });
  it("all generated SVGs are well-formed and have a viewBox", () => {
    const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".svg") ? [path.join(d, e.name)] : []));
    const files = walk(pub("images")); expect(files.length).toBeGreaterThanOrEqual(25);
    for (const f of files) { const x = fs.readFileSync(f, "utf8"); expect(x).toMatch(/^<svg[^>]+viewBox=/); expect(x.trim().endsWith("</svg>")).toBe(true); expect(new DOMParser().parseFromString(x, "image/svg+xml").querySelector("parsererror")).toBeNull(); }
  });
  it("hero video is a real, reasonably small MP4 (ftyp box)", () => {
    const f = pub(HERO_VIDEO_DEFAULT); const buf = fs.readFileSync(f);
    expect(buf.subarray(4, 8).toString()).toBe("ftyp"); expect(fs.statSync(f).size).toBeLessThan(15 * 1024 * 1024);
  });
});

describe("navigation", () => {
  it("lists Home, Services, Our Work, Pricing, Blog, About Us, Contact", () => expect(nav.map((n) => n.label)).toEqual(["Home", "Services", "Our Work", "Pricing", "Blog", "About Us", "Contact"]));
  it("every nav target has a page file", () => { for (const n of nav) { const rel = n.href === "/" ? "page.tsx" : `${n.href.slice(1)}/page.tsx`; expect(fs.existsSync(path.join(process.cwd(), "src/app/(site)", rel))).toBe(true); } });
});
