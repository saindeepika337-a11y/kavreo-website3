import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const hasSupabase = Boolean(url && anon);
// Always fetch fresh data so admin changes show on the site immediately.
const noStore: typeof fetch = (i, init) => fetch(i, { ...init, cache: "no-store" });
export function supabasePublic() {
  return createClient(url!, anon!, { auth: { persistSession: false }, global: { fetch: noStore } });
}
