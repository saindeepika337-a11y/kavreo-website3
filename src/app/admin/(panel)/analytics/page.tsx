import { requireAdmin } from "@/lib/auth";
export default async function Analytics() {
  const { supabase } = await requireAdmin();
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data } = await supabase.from("analytics_events").select("type,path,created_at").gte("created_at", since).limit(10000);
  const ev = data ?? [], tally = (f: (e: (typeof ev)[number]) => string) => { const m: Record<string, number> = {}; ev.forEach((e) => { const k = f(e); m[k] = (m[k] ?? 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const views = ev.filter((e) => e.type === "page_view");
  const byPath = (() => { const m: Record<string, number> = {}; views.forEach((e) => { m[e.path ?? ""] = (m[e.path ?? ""] ?? 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 10); })();
  const byDay = tally((e) => e.type === "page_view" ? e.created_at.slice(0, 10) : "").filter(([k]) => k).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14);
  const T = ({ t, rows }: { t: string; rows: [string, number][] }) => <div><h2 className="mb-2 font-display text-xl font-semibold">{t}</h2><ul className="divide-y divide-white/10 rounded-2xl border border-white/10">{rows.length === 0 && <li className="p-3 text-paper/60">No data yet.</li>}{rows.map(([k, v]) => <li key={k} className="flex justify-between p-3"><span>{k}</span><span className="text-lime">{v}</span></li>)}</ul></div>;
  return (<div className="max-w-3xl space-y-8"><h1 className="font-display text-3xl font-bold">Analytics (last 30 days)</h1>
    <p className="text-sm text-paper/60">Basic first-party counts. No personal data is stored. Bots and ad-blockers can affect numbers.</p>
    <T t="Events" rows={tally((e) => e.type)} /><T t="Top pages" rows={byPath} /><T t="Page views by day" rows={byDay} /></div>);
}
