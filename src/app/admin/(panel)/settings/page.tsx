import { requireAdmin } from "@/lib/auth";
import { saveSettings } from "../../actions";
export default async function Settings({ searchParams }: { searchParams: { error?: string; saved?: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("settings").select("key,value");
  const m = Object.fromEntries((data ?? []).map((r) => [r.key, String(r.value ?? "")]));
  const box = "w-full rounded-lg border border-white/15 bg-navy px-3 py-2";
  const f: [string, string, string?][] = [["whatsapp", "WhatsApp number (with country code, digits only)"], ["email", "Public contact email"], ["instagram", "Instagram URL"], ["facebook", "Facebook URL"], ["linkedin", "LinkedIn URL"], ["hero_video_url", "Hero video URL", "Optional. Use a small compressed MP4 (under ~5 MB). Shown on desktop only."], ["chat_welcome", "Chatbot welcome message"]];
  return (<div className="max-w-2xl space-y-6"><h1 className="font-display text-3xl font-bold">Settings</h1>
    {searchParams.error && <p role="alert" className="text-red-400">{searchParams.error}</p>}{searchParams.saved && <p className="text-lime">Saved.</p>}
    <form action={saveSettings} className="space-y-5">{f.map(([k, l, h]) => <div key={k}><label htmlFor={k} className="mb-1 block text-sm">{l}</label><input id={k} name={k} defaultValue={m[k] ?? ""} className={box} />{h && <p className="mt-1 text-xs text-paper/50">{h}</p>}</div>)}
      <button className="rounded-full bg-lime px-8 py-3 font-semibold text-navy">Save settings</button></form></div>);
}
