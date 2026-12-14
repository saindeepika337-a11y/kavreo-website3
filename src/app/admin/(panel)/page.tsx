import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { LEAD_STATUSES } from "@/types";
import { leadStatusLabel } from "@/lib/admin-config";
export default async function Overview() {
  const { supabase } = await requireAdmin();
  const count = async (q: any) => (await q).count ?? 0;
  const head = { count: "exact" as const, head: true };
  const today = new Date().toISOString().slice(0, 10), since = new Date(Date.now() - 30 * 864e5).toISOString();
  const [total, fresh, due, views, byStatus, recent] = await Promise.all([
    count(supabase.from("leads").select("*", head)), count(supabase.from("leads").select("*", head).eq("status", "new")),
    count(supabase.from("leads").select("*", head).lte("follow_up_at", today).not("status", "in", "(converted,lost)")),
    count(supabase.from("analytics_events").select("*", head).eq("type", "page_view").gte("created_at", since)),
    Promise.all(LEAD_STATUSES.map((s) => count(supabase.from("leads").select("*", head).eq("status", s)))),
    supabase.from("leads").select("id,name,service,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const card = (l: string, v: number) => <div className="rounded-2xl border border-white/10 bg-navy-700 p-5"><p className="text-sm text-paper/60">{l}</p><p className="font-display text-3xl font-bold text-lime">{v}</p></div>;
  return (<div className="space-y-8"><h1 className="font-display text-3xl font-bold">Overview</h1>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{card("Total leads", total)}{card("New leads", fresh)}{card("Follow-ups due", due)}{card("Page views (30 days)", views)}</div>
    <div><h2 className="mb-3 font-display text-xl font-semibold">Pipeline</h2><div className="flex flex-wrap gap-3">{LEAD_STATUSES.map((s, i) => <Link key={s} href={`/admin/leads?status=${s}`} className="rounded-full border border-white/15 px-4 py-2 text-sm hover:border-lime">{leadStatusLabel(s)}: {byStatus[i]}</Link>)}</div></div>
    <div><h2 className="mb-3 font-display text-xl font-semibold">Recent leads</h2>
      <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">{(recent.data ?? []).length === 0 && <li className="p-4 text-paper/60">No leads yet.</li>}
        {(recent.data ?? []).map((l) => <li key={l.id}><Link href={`/admin/leads/${l.id}`} className="flex justify-between gap-3 p-4 hover:bg-white/5"><span>{l.name} <span className="text-paper/50">· {l.service}</span></span><span className="text-sm text-lime">{leadStatusLabel(l.status)}</span></Link></li>)}</ul></div></div>);
}
