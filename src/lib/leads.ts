import { supabaseService } from "@/lib/supabase/service";
import { notifyLead, type LeadInput } from "@/lib/email";
export async function createLead(input: LeadInput, transcript?: unknown[]) {
  const db = supabaseService();
  const { data, error } = await db.from("leads").insert(input).select("id").single();
  if (error) throw error;
  if (transcript) await db.from("chat_sessions").insert({ lead_id: data.id, transcript });
  const emailed = await notifyLead(input);
  return { id: data.id as string, emailed };
}
