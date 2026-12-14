import { NextResponse } from "next/server";
import { chatLeadSchema } from "@/lib/validation";
import { createLead } from "@/lib/leads";
import { hasService } from "@/lib/supabase/service";
import { clientIp, rateLimit } from "@/lib/ratelimit";
export async function POST(req: Request) {
  if (!hasService) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  if (!rateLimit(`chat:${clientIp(req)}`, 5, 10 * 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  let body: unknown; try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  const p = chatLeadSchema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  const { transcript, email, phone, ...rest } = p.data;
  try { await createLead({ ...rest, email: email || null, phone: phone || null, message: "Lead captured by the website chatbot.", source: "chatbot" }, transcript); return NextResponse.json({ ok: true }); }
  catch (e) { console.error("chat lead", e); return NextResponse.json({ error: "Could not save" }, { status: 500 }); }
}
