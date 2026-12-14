import { requireAdmin } from "@/lib/auth";
import { deleteMedia, uploadMedia } from "../../actions";
import ConfirmButton from "@/components/admin/ConfirmButton";
export default async function Media({ searchParams }: { searchParams: { error?: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("media").select("*").order("created_at", { ascending: false }).limit(100);
  return (<div className="space-y-6"><h1 className="font-display text-3xl font-bold">Media library</h1>
    {searchParams.error && <p role="alert" className="text-red-400">{searchParams.error}</p>}
    <form action={uploadMedia} className="flex flex-wrap items-center gap-3"><label htmlFor="file" className="sr-only">Image</label><input id="file" name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" required /><button className="rounded-full bg-lime px-5 py-2 font-semibold text-navy">Upload</button><span className="text-xs text-paper/50">PNG, JPG, WebP, GIF. Max 3.5 MB.</span></form>
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{(data ?? []).map((m) => <li key={m.id} className="space-y-2 rounded-2xl border border-white/10 p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={m.url} alt="" className="h-40 w-full rounded-lg object-cover" loading="lazy" />
      <input readOnly value={m.url} aria-label="Image URL" className="w-full rounded bg-navy px-2 py-1 text-xs" />
      <form action={deleteMedia.bind(null, m.id, m.path)}><ConfirmButton message="Delete this image?" className="text-sm text-red-400">Delete</ConfirmButton></form></li>)}</ul></div>);
}
