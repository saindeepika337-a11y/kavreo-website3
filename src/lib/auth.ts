import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
export async function requireAdmin() {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: p } = await supabase.from("profiles").select("role,email").eq("id", user.id).maybeSingle();
  if (!p || !["owner", "admin"].includes(p.role)) redirect("/admin/login?error=2");
  return { supabase, user, role: p.role as string };
}
