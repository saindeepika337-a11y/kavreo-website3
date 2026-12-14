import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { LEAD_STATUSES } from "@/types";
import { leadStatusLabel } from "@/lib/admin-config";
import { addNote, deleteLead, updateLead } from "../../../actions";
import ConfirmButton from "@/components/admin/ConfirmButton";
export default async function Lead({ params, searchParams }: { params: { id: string }; searchParams: { error?: string; saved?: string } }) {
  const { supabase } = await requireAdmin();
  const { data: l } = await supabase.from("leads").select("*").eq("id", params.id).maybeSingle(); if (!l) notFound();
  const { data: notes } = await supabase.from("lead_notes").select("id,note,created_at").eq("lead_id", params.id).order("created_at", { ascending: false });
  const box = "w-full rounded-lg border border-white/15 bg-navy px-3 py-2";
  const rows: [string, string | null][] = [["Email", l.email], ["Phone", l.phone], ["Business", l.business], ["Service", l.service], ["Budget", l.budget], ["Source", l.source], ["Received", new Date(l.created_at).toLocaleString("en-GB")]];
  return (<div className="max-w-3xl space-y-8">
    <Link href="/admin/leads" className="text-sm text-lime">&larr; All leads</Link>
    <h1 className="font-display text-3xl font-bold">{l.name}</h1>
    {searchParams.error && <p role="alert" className="text-red-400">{searchParams.error}</p>}{searchParams.saved && <p className="text-lime">Saved.</p>}
    <dl className="grid gap-3 rounded-2xl border border-white/10 p-5 sm:grid-cols-2">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-xs text-paper/50">{k}</dt><dd>{v}</dd></div>)}
      {l.message && <div className="sm:col-span-2"><dt className="text-xs text-paper/50">Message</dt><dd className="whitespace-pre-wrap">{l.message}</dd></div>}</dl>
    <form action={updateLead.bind(null, l.id)} className="grid gap-4 rounded-2xl border border-white/10 p-5 sm:grid-cols-3">
      <div><label htmlFor="status" className="mb-1 block text-sm">Status</label><select id="status" name="status" defaultValue={l.status} className={box}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{leadStatusLabel(s)}</option>)}</select></div>
      <div><label htmlFor="fu" className="mb-1 block text-sm">Follow-up date</label><input id="fu" name="follow_up_at" type="date" defaultValue={l.follow_up_at ?? ""} className={box} /></div>
      <div className="flex items-end"><button className="rounded-full bg-lime px-6 py-2.5 font-semibold text-navy">Update</button></div></form>
    <section><h2 className="mb-3 font-display text-xl font-semibold">Private notes</h2>
      <form action={addNote.bind(null, l.id)} className="mb-4 space-y-3"><label htmlFor="note" className="sr-only">Note</label><textarea id="note" name="note" rows={3} required maxLength={3000} className={box} /><button className="rounded-full border border-lime px-5 py-2 text-lime">Add note</button></form>
      <ul className="space-y-3">{(notes ?? []).map((n) => <li key={n.id} className="rounded-xl bg-white/5 p-4"><p className="whitespace-pre-wrap">{n.note}</p><p className="mt-2 text-xs text-paper/40">{new Date(n.created_at).toLocaleString("en-GB")}</p></li>)}</ul></section>
    <form action={deleteLead.bind(null, l.id)}><ConfirmButton message="Delete this lead and its notes permanently?" className="text-sm text-red-400">Delete lead</ConfirmButton></form></div>);
}
