import { z } from "zod";
const phone = z.string().trim().regex(/^[+\d][\d\s()-]{6,19}$/, "Enter a valid phone number");
export const leadSchema = z.object({
  name: z.string().trim().min(2).max(100), business: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(200), phone, service: z.string().trim().min(1).max(100),
  budget: z.string().trim().min(1).max(60), message: z.string().trim().min(10).max(3000),
});
export const chatLeadSchema = z.object({
  name: z.string().trim().min(1).max(100), business: z.string().trim().max(150).optional(),
  service: z.string().trim().max(100).optional(), budget: z.string().trim().max(60).optional(),
  email: z.string().trim().email().max(200).optional().or(z.literal("")), phone: phone.optional().or(z.literal("")),
  transcript: z.array(z.object({ from: z.enum(["bot", "user"]), text: z.string().max(600) })).max(60),
}).refine((d) => d.email || d.phone, { message: "Email or phone required" });
export const trackSchema = z.object({ type: z.enum(["page_view", "whatsapp_click"]), path: z.string().max(200).startsWith("/") });
