import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/validation";
import { createLead } from "@/lib/leads";
import { hasService } from "@/lib/supabase/service";
import { clientIp, rateLimit } from "@/lib/ratelimit";
export async function POST(req: Request) {
  if (!hasService) return NextResponse.json({ error: "The enquiry system is not configured yet." }, { status: 503 });
  if (!rateLimit(`lead:${clientIp(req)}`, 5, 10 * 60_000)) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: silently drop bots
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  try { await createLead({ ...parsed.data, source: "contact_form" }); return NextResponse.json({ ok: true }); }
  catch (e) { console.error("createLead", e); return NextResponse.json({ error: "Could not save your enquiry." }, { status: 500 }); }
}
