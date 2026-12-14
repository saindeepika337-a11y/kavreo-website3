"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import { adminTables, slugify, type Field } from "@/lib/admin-config";
import { logAudit } from "@/lib/audit";
import { rateLimit } from "@/lib/ratelimit";
import { supabaseServer } from "@/lib/supabase/server";
import { LEAD_STATUSES } from "@/types";

function parse(fields: Field[], fd: FormData) {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const raw = fd.get(f.name); const s = typeof raw === "string" ? raw.trim() : "";
    if (s.length > 20000) throw new Error(`${f.label} is too long`);
    if (f.type === "bool") { out[f.name] = raw === "on"; continue; }
    if (f.type === "number") { const n = s === "" ? 0 : Number(s); if (!Number.isFinite(n)) throw new Error(`${f.label} must be a number`); out[f.name] = Math.trunc(n); continue; }
    if (f.type === "list") { out[f.name] = s.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 50); continue; }
    if (f.required && !s) throw new Error(`${f.label} is required`);
    if (s && f.type === "url" && !/^(https:\/\/|\/)/.test(s)) throw new Error(`${f.label} must start with https:// or /`);
    if (s && f.type === "color" && !/^#[0-9a-fA-F]{6}$/.test(s)) throw new Error(`${f.label} must be a hex color like #7547F5`);
    out[f.name] = s === "" ? (f.type === "color" ? "#7547F5" : null) : s;
  }
  return out;
}

export async function saveRecord(table: string, id: string, fd: FormData) {
  const { supabase, user } = await requireAdmin();
  const cfg = adminTables[table]; if (!cfg) throw new Error("Unknown table");
  let err = "";
  try {
    const data = parse(cfg.fields, fd);
    if (cfg.slug) { const slug = slugify(String(data.slug ?? "") || String(data[cfg.slug] ?? "")); if (!slug) throw new Error("Could not create a URL slug"); data.slug = slug; }
    data.updated_at = new Date().toISOString();
    if (table === "posts") {
      let prev: string | null = null;
      if (id !== "new") { const { data: e } = await supabase.from("posts").select("published_at").eq("id", id).maybeSingle(); prev = e?.published_at ?? null; }
      data.published_at = data.published ? prev ?? new Date().toISOString() : null;
    }
    const q = id === "new" ? supabase.from(table).insert(data).select("id").single() : supabase.from(table).update(data).eq("id", id).select("id").single();
    const { data: row, error } = await q;
    if (error) err = error.message; else await logAudit(supabase, user, id === "new" ? "create" : "update", table, row.id);
  } catch (e) { err = (e as Error).message; }
  if (err) redirect(`/admin/${table}/${id}?error=${encodeURIComponent(err)}`);
  revalidatePath("/", "layout"); redirect(`/admin/${table}`);
}
export async function deleteRecord(table: string, id: string) {
  const { supabase, user } = await requireAdmin();
  if (!adminTables[table]) throw new Error("Unknown table");
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (!error) await logAudit(supabase, user, "delete", table, id);
  revalidatePath("/", "layout"); redirect(`/admin/${table}${error ? "?error=" + encodeURIComponent(error.message) : ""}`);
}

export async function updateLead(id: string, fd: FormData) {
  const { supabase, user } = await requireAdmin();
  const status = String(fd.get("status")); const fu = String(fd.get("follow_up_at") ?? "");
  if (!(LEAD_STATUSES as readonly string[]).includes(status)) redirect(`/admin/leads/${id}?error=Invalid+status`);
  if (fu && !/^\d{4}-\d{2}-\d{2}$/.test(fu)) redirect(`/admin/leads/${id}?error=Invalid+date`);
  const { error } = await supabase.from("leads").update({ status, follow_up_at: fu || null }).eq("id", id);
  if (!error) await logAudit(supabase, user, "update", "leads", id);
  redirect(`/admin/leads/${id}${error ? "?error=" + encodeURIComponent(error.message) : "?saved=1"}`);
}
export async function addNote(id: string, fd: FormData) {
  const { supabase, user } = await requireAdmin();
  const note = String(fd.get("note") ?? "").trim().slice(0, 3000);
  if (note) { await supabase.from("lead_notes").insert({ lead_id: id, author_id: user.id, note }); await logAudit(supabase, user, "note", "leads", id); }
  redirect(`/admin/leads/${id}`);
}
export async function deleteLead(id: string) {
  const { supabase, user } = await requireAdmin();
  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (!error) await logAudit(supabase, user, "delete", "leads", id);
  redirect("/admin/leads");
}

export async function saveSettings(fd: FormData) {
  const { supabase, user } = await requireAdmin();
  const urlKeys = ["instagram", "facebook", "linkedin", "hero_video_url"];
  const rows: { key: string; value: string }[] = []; let err = "";
  for (const k of ["whatsapp", "email", "instagram", "facebook", "linkedin", "hero_video_url", "chat_welcome"]) {
    let v = String(fd.get(k) ?? "").trim().slice(0, 500);
    if (k === "whatsapp") v = v.replace(/\D/g, "");
    if (urlKeys.includes(k) && v && !/^(https:\/\/|\/)/.test(v)) err = `${k} must start with https:// or /`;
    if (k === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) err = "Invalid email address";
    rows.push({ key: k, value: v });
  }
  if (!err) { const { error } = await supabase.from("settings").upsert(rows); if (error) err = error.message; else await logAudit(supabase, user, "update", "settings"); }
  revalidatePath("/", "layout"); redirect(`/admin/settings?${err ? "error=" + encodeURIComponent(err) : "saved=1"}`);
}

const IMG: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
export async function uploadMedia(fd: FormData) {
  const { supabase, user } = await requireAdmin();
  let err = ""; const f = fd.get("file");
  if (!(f instanceof File) || f.size === 0) err = "Choose an image";
  else if (!IMG[f.type]) err = "Only PNG, JPG, WebP or GIF images are allowed";
  else if (f.size > 3.5 * 1024 * 1024) err = "Maximum size is 3.5 MB";
  else {
    const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${IMG[f.type]}`; // server-generated name, never the user's
    const up = await supabase.storage.from("media").upload(path, f, { contentType: f.type });
    if (up.error) err = up.error.message;
    else { const { data } = supabase.storage.from("media").getPublicUrl(path); const ins = await supabase.from("media").insert({ path, url: data.publicUrl }); if (ins.error) err = ins.error.message; else await logAudit(supabase, user, "upload", "media", path); }
  }
  redirect(`/admin/media${err ? "?error=" + encodeURIComponent(err) : ""}`);
}
export async function deleteMedia(id: string, path: string) {
  const { supabase, user } = await requireAdmin();
  await supabase.storage.from("media").remove([path]);
  await supabase.from("media").delete().eq("id", id);
  await logAudit(supabase, user, "delete", "media", path);
  redirect("/admin/media");
}

export async function logout() { await supabaseServer().auth.signOut(); redirect("/admin/login"); }
export async function login(fd: FormData) {
  const ip = headers().get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!rateLimit(`login:${ip}`, 8, 10 * 60_000)) redirect("/admin/login?error=3");
  const supabase = supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email: String(fd.get("email") ?? "").trim(), password: String(fd.get("password") ?? "") });
  if (error) redirect("/admin/login?error=1");
  const { data: { user } } = await supabase.auth.getUser();
  const { data: p } = user ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle() : { data: null };
  if (!p) { await supabase.auth.signOut(); redirect("/admin/login?error=2"); }
  redirect("/admin");
}
