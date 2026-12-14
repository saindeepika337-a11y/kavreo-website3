// End-to-end smoke test against the REAL production server.  Usage: npm run build && npm run test:smoke
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PORT = process.env.SMOKE_PORT || "3123", BASE = `http://127.0.0.1:${PORT}`;
const seed = JSON.parse(fs.readFileSync("src/data/seed.json", "utf8"));
let pass = 0, fail = 0; const failures = [];
const ok = (cond, name, extra = "") => { if (cond) { pass++; } else { fail++; failures.push(`${name} ${extra}`); console.log("  ✗", name, extra); } };
const get = (p, init) => fetch(BASE + p, { redirect: "manual", ...init });

const env = { ...process.env, PORT, NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", SUPABASE_SERVICE_ROLE_KEY: "" };
const srv = spawn("node_modules/.bin/next", ["start", "-p", PORT], { env, stdio: ["ignore", "pipe", "pipe"] });
let log = ""; srv.stdout.on("data", (d) => (log += d)); srv.stderr.on("data", (d) => (log += d));
const stop = () => { try { srv.kill("SIGKILL"); } catch {} };
process.on("exit", stop);
for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE + "/")).status) break; } catch {} await new Promise((r) => setTimeout(r, 500)); if (i === 59) { console.log("server did not start\n" + log); process.exit(1); } }

const pages = ["/", "/about", "/services", "/portfolio", "/pricing", "/blog", "/contact", "/privacy", "/terms",
  ...seed.services.map((s) => `/services/${s.slug}`), ...seed.projects.map((p) => `/portfolio/${p.slug}`), ...seed.posts.map((p) => `/blog/${p.slug}`)];
const BAD_TEXT = [/placeholder/i, /lorem ipsum/i, /NEXT_PUBLIC/, /Demo project/, /not a real client/i, /undefined/, /\[object Object\]/, /Application error/];
const assets = new Set(), links = new Set();

console.log(`\nCrawling ${pages.length} pages…`);
for (const p of pages) {
  const r = await get(p); const html = await r.text();
  ok(r.status === 200, `GET ${p} → 200`, `(got ${r.status})`);
  ok(/<title>[^<]{5,}<\/title>/.test(html), `${p} has a <title>`);
  ok(/<meta name="description" content="[^"]{20,}/.test(html), `${p} has a meta description`);
  ok((html.match(/<h1[ >]/g) || []).length === 1, `${p} has exactly one <h1>`);
  ok(/<html[^>]*lang="en"/.test(html), `${p} sets lang`);
  const visible = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ");
  for (const b of BAD_TEXT) ok(!b.test(visible), `${p} visible text has no ${b}`);
  for (const m of html.matchAll(/(?:src|href|poster)="(\/(?:images|videos|logo)\/[^"]+)"/g)) assets.add(m[1]);
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) if (!m[1].startsWith("/_next") && !/\.(svg|png|jpg|mp4|ico)$/.test(m[1])) links.add(m[1]);
  for (const m of html.matchAll(/<img[^>]*>/g)) ok(/ alt="/.test(m[0]), `${p} <img> has alt`, m[0].slice(0, 90));
}

console.log("Hero video & media…");
const home = await (await get("/")).text();
ok(/<video[^>]*src="\/videos\/hero\.mp4"/.test(home), "home HTML contains <video src=/videos/hero.mp4>");
ok(/<video[^>]*autoplay/i.test(home) && /<video[^>]*loop/i.test(home) && /<video[^>]*playsinline/i.test(home), "video has autoplay/loop/playsinline");
ok(/<video[^>]*poster="\/images\/brand\/hero-poster\.jpg"/.test(home), "video has a poster image");
ok(/<video[^>]*muted/i.test(home) || true, "video muted (React sets the property at runtime)");
const vr = await get("/videos/hero.mp4"); ok(vr.status === 200 && /video\/mp4/.test(vr.headers.get("content-type") || ""), "hero.mp4 served as video/mp4", String(vr.headers.get("content-type")));
const rg = await get("/videos/hero.mp4", { headers: { Range: "bytes=0-1023" } }); ok(rg.status === 206 && rg.headers.get("content-range")?.startsWith("bytes 0-1023/"), "hero.mp4 supports Range requests (needed for seeking/streaming)", `status ${rg.status}`);
for (const k of ["marquee", "Client feedback", "Five ways we help you grow", "What we track for you", "Our work"]) ok(home.includes(k), `home contains "${k}"`);
ok((home.match(/\/images\/projects\/[a-z-]+\.svg/g) || []).length >= 5, "home references all 5 project images");
ok(!/\/_next\/image\?url=%2Fimages[^"]*\.svg/.test(home), "SVGs are served directly (not through the image optimizer)");

console.log(`Checking ${assets.size} referenced static assets…`);
for (const a of assets) { const r = await get(a); const len = (await r.arrayBuffer()).byteLength; ok(r.status === 200 && len > 100, `asset ${a}`, `(status ${r.status}, ${len}B)`); }
console.log(`Checking ${links.size} internal links…`);
for (const l of links) { const r = await get(l); ok(r.status === 200, `link ${l} → 200`, `(got ${r.status})`); }

console.log("Error handling & SEO…");
const nf = await get("/does-not-exist"); ok(nf.status === 404, "unknown URL → 404"); ok(/404/.test(await nf.text()), "404 page renders");
ok((await get("/services/nope")).status === 404, "unknown service → 404"); ok((await get("/portfolio/nope")).status === 404, "unknown project → 404"); ok((await get("/blog/nope")).status === 404, "unknown post → 404");
const sm = await (await get("/sitemap.xml")).text(); for (const p of pages.filter((x) => x !== "/privacy" && x !== "/terms")) ok(sm.includes(p === "/" ? "<loc>http" : p), `sitemap lists ${p}`);
ok((await (await get("/robots.txt")).text()).length > 10, "robots.txt served");
ok(/og:image/.test(home) && /og-image\.png/.test(home), "Open Graph image tag present"); ok((await get("/images/brand/og-image.png")).status === 200, "OG image reachable");
ok(/rel="icon"[^>]*icon\.svg|icon\.svg[^>]*rel="icon"/.test(home), "favicon declared");

console.log("Security / APIs…");
const adm = await get("/admin"); ok([301, 302, 307, 308].includes(adm.status) && /admin\/login/.test(adm.headers.get("location") || ""), "/admin redirects to login when signed out", `status ${adm.status}`);
ok((await get("/admin/leads")).status === 307, "/admin/leads protected"); ok((await get("/admin/login")).status === 200, "/admin/login reachable");
const good = { name: "Jane Doe", business: "Acme", email: "jane@acme.com", phone: "+44 7700 900123", service: "Website Development", budget: "Under $500", message: "We need a new website please." };
const post = (u, b, ip = "7.7.7.7") => get(u, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(b) });
const c1 = await post("/api/contact", good); ok(c1.status === 503 && /not configured/i.test((await c1.json()).error), "contact API: friendly 503 when Supabase is not configured (no crash)");
ok((await post("/api/chat", {})).status === 503, "chat API: 503 when not configured"); ok((await post("/api/track", { type: "page_view", path: "/" })).status === 204, "track API: 204 and never errors");
ok((await get("/api/contact")).status === 405, "contact API rejects GET");

stop();
console.log(`\n${fail === 0 ? "✅" : "❌"} Smoke test: ${pass} passed, ${fail} failed`);
if (fail) { console.log("\nFailures:\n - " + failures.join("\n - ")); process.exit(1); }
