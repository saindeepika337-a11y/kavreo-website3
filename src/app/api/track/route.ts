import { NextResponse } from "next/server";
import { trackSchema } from "@/lib/validation";
import { hasService, supabaseService } from "@/lib/supabase/service";
import { clientIp, rateLimit } from "@/lib/ratelimit";
export async function POST(req: Request) {
  if (!hasService || !rateLimit(`track:${clientIp(req)}`, 60, 60_000)) return new NextResponse(null, { status: 204 });
  try { const p = trackSchema.safeParse(JSON.parse(await req.text())); if (p.success) await supabaseService().from("analytics_events").insert(p.data); } catch { /* ignore */ }
  return new NextResponse(null, { status: 204 });
}
