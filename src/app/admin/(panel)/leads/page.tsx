import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { LEAD_STATUSES } from "@/types";
import { leadStatusLabel } from "@/lib/admin-config";
export default async function Leads({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  const { supabase } = await requireAdmin();
  let q = supabase.from("leads").select("id,name,email,phone,service,status,source,follow_up_at,created_at").order("created_at", { ascending: false }).limit(200);
  const s = (searchParams.q ?? "").replace(/[^\w\s@.+-]/g, "").slice(0, 60);
  if (s) q = q.or(`name.ilike.%${s}%,email.ilike.%${s}%,business.ilike.%${s}%,phone.ilike.%${s}%`);
  if (searchParams.status && (LEAD_STATUSES as readonly string[]).includes(searchParams.status)) q = q.eq("status", searchParams.status);
  const { data } = await q;
  const box = "rounded-lg border border-white/15 bg-navy px-3 py-2";
  return (<div className="space-y-6"><h1 className="font-display text-3xl font-bold">Leads</h1>
    <form className="flex flex-wrap gap-3"><input name="q" defaultValue={searchParams.q} placeholder="Search name, email, phone, business" aria-label="Search" className={`${box} min-w-64`} />
      <select name="status" defaultValue={searchParams.status ?? ""} aria-label="Status" className={box}><option value="">All statuses</option>{LEAD_STATUSES.map((x) => <option key={x} value={x}>{leadStatusLabel(x)}</option>)}</select>
      <button className="rounded-full bg-lime px-5 font-semibold text-navy">Filter</button></form>
    <div className="overflow-x-auto rounded-2xl border border-white/10"><table className="w-full text-left text-sm">
      <thead className="bg-white/5"><tr>{["Name", "Contact", "Service", "Source", "Status", "Follow-up", "Received"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
      <tbody>{(data ?? []).length === 0 && <tr><td colSpan={7} className="p-4 text-paper/60">No leads found.</td></tr>}
        {(data ?? []).map((l) => <tr key={l.id} className="border-t border-white/10 hover:bg-white/5">
          <td className="p-3"><Link className="text-lime" href={`/admin/leads/${l.id}`}>{l.name}</Link></td><td className="p-3">{l.email ?? l.phone}</td><td className="p-3">{l.service}</td>
          <td className="p-3">{l.source}</td><td className="p-3">{leadStatusLabel(l.status)}</td><td className="p-3">{l.follow_up_at ?? "–"}</td><td className="p-3">{new Date(l.created_at).toLocaleDateString("en-GB")}</td></tr>)}</tbody></table></div></div>);
}
