const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export type LeadInput = { name: string; email?: string | null; phone?: string | null; business?: string | null; service?: string | null; budget?: string | null; message?: string | null; source: string };
// Sends via Resend REST API when RESEND_API_KEY and NOTIFY_EMAIL_TO are set. Never throws.
export async function notifyLead(l: LeadInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY, to = process.env.NOTIFY_EMAIL_TO;
  if (!key || !to) return false;
  const rows = Object.entries({ Name: l.name, Email: l.email, Phone: l.phone, Business: l.business, Service: l.service, Budget: l.budget, Source: l.source, Message: l.message })
    .filter(([, v]) => v).map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join("");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "Kavreo <onboarding@resend.dev>", to: to.split(",").map((s) => s.trim()), ...(l.email ? { reply_to: l.email } : {}), subject: `New enquiry: ${l.name}`, html: rows }),
    });
    if (!r.ok) { console.error("Resend failed", r.status, await r.text()); return false; }
    return true;
  } catch (e) { console.error("Resend error", e); return false; }
}
