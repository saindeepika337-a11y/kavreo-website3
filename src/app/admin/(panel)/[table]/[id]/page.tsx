import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminTables } from "@/lib/admin-config";
import { saveRecord } from "../../../actions";
export default async function Edit({ params, searchParams }: { params: { table: string; id: string }; searchParams: { error?: string } }) {
  const cfg = adminTables[params.table]; if (!cfg) notFound();
  const { supabase } = await requireAdmin();
  let row: Record<string, any> = {};
  if (params.id !== "new") { const { data } = await supabase.from(params.table).select("*").eq("id", params.id).maybeSingle(); if (!data) notFound(); row = data; }
  const box = "w-full rounded-lg border border-white/15 bg-navy px-3 py-2";
  return (<div className="max-w-2xl space-y-6">
    <Link href={`/admin/${params.table}`} className="text-sm text-lime">&larr; Back</Link>
    <h1 className="font-display text-3xl font-bold">{params.id === "new" ? "Add" : "Edit"} {cfg.title.toLowerCase()}</h1>
    {searchParams.error && <p role="alert" className="rounded-lg border border-red-400/50 p-3 text-red-400">{searchParams.error}</p>}
    <form action={saveRecord.bind(null, params.table, params.id)} className="space-y-5">
      {cfg.fields.map((f) => { const v = row[f.name];
        return (<div key={f.name}><label htmlFor={f.name} className="mb-1 block text-sm">{f.label}{f.required ? " *" : ""}</label>
          {f.type === "textarea" || f.type === "list" ? <textarea id={f.name} name={f.name} rows={f.type === "list" ? 6 : 5} defaultValue={f.type === "list" ? (v ?? []).join("\n") : v ?? ""} className={box} />
            : f.type === "bool" ? <input id={f.name} name={f.name} type="checkbox" defaultChecked={params.id === "new" ? Boolean(f.default) : Boolean(v)} className="h-5 w-5" />
            : <input id={f.name} name={f.name} type={f.type === "number" ? "number" : "text"} defaultValue={v ?? (f.default as string | undefined) ?? (f.type === "number" ? 0 : "")} className={box} />}
          {f.help && <p className="mt-1 text-xs text-paper/50">{f.help}</p>}</div>); })}
      <button className="rounded-full bg-lime px-8 py-3 font-semibold text-navy">Save</button>
    </form></div>);
}
