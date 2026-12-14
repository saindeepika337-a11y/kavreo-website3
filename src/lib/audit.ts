import type { SupabaseClient, User } from "@supabase/supabase-js";
export async function logAudit(db: SupabaseClient, user: User, action: string, table: string, recordId?: string) {
  await db.from("audit_logs").insert({ actor_id: user.id, actor_email: user.email, action, table_name: table, record_id: recordId ?? null });
}
