import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminTables } from "@/lib/admin-config";
import { deleteRecord } from "../../actions";
import ConfirmButton from "@/components/admin/ConfirmButton";
export default async function List({ params, searchParams }: { params: { table: string }; searchParams: { error?: string } }) {
  const cfg = adminTables[params.table]; if (!cfg) notFound();
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from(params.table).select("*").order(cfg.order, { ascending: cfg.order === "sort" }).limit(300);
  const cell = (v: unknown) => (typeof v === "boolean" ? (v ? "Yes" : "No") : Array.isArray(v) ? v.join(", ") : String(v ?? ""));
  return (<div className="space-y-6">
    <div className="flex items-center justify-between"><h1 className="font-display text-3xl font-bold">{cfg.nav}</h1><Link href={`/admin/${params.table}/new`} className="rounded-full bg-lime px-5 py-2 font-semibold text-navy">Add {cfg.title.toLowerCase()}</Link></div>
    {searchParams.error && <p role="alert" className="text-red-400">{searchParams.error}</p>}
    <div className="overflow-x-auto rounded-2xl border border-white/10"><table className="w-full text-left text-sm">
      <thead className="bg-white/5"><tr>{cfg.listCols.map((c) => <th key={c} className="p-3 font-medium capitalize">{c.replace("_", " ")}</th>)}<th className="p-3" /></tr></thead>
      <tbody>{(data ?? []).length === 0 && <tr><td className="p-4 text-paper/60" colSpan={cfg.listCols.length + 1}>Nothing here yet.</td></tr>}
        {(data ?? []).map((r) => <tr key={r.id} className="border-t border-white/10">{cfg.listCols.map((c) => <td key={c} className="max-w-xs truncate p-3">{cell(r[c])}</td>)}
          <td className="flex justify-end gap-3 p-3"><Link href={`/admin/${params.table}/${r.id}`} className="text-lime">Edit</Link>
            <form action={deleteRecord.bind(null, params.table, r.id)}><ConfirmButton message="Delete this item permanently?" className="text-red-400">Delete</ConfirmButton></form></td></tr>)}</tbody></table></div></div>);
}
