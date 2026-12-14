import { requireAdmin } from "@/lib/auth";
export default async function Logs() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100);
  return (<div className="space-y-6"><h1 className="font-display text-3xl font-bold">Activity logs</h1>
    <div className="overflow-x-auto rounded-2xl border border-white/10"><table className="w-full text-left text-sm"><thead className="bg-white/5"><tr>{["When", "Who", "Action", "Where", "Record"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
      <tbody>{(data ?? []).map((r) => <tr key={r.id} className="border-t border-white/10"><td className="p-3">{new Date(r.created_at).toLocaleString("en-GB")}</td><td className="p-3">{r.actor_email}</td><td className="p-3">{r.action}</td><td className="p-3">{r.table_name}</td><td className="max-w-40 truncate p-3">{r.record_id}</td></tr>)}</tbody></table></div></div>);
}
