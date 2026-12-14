import { describe, expect, it } from "vitest";
import { chatLeadSchema, leadSchema, trackSchema } from "@/lib/validation";

const good = { name: "Jane Doe", business: "Acme Ltd", email: "jane@acme.com", phone: "+44 7700 900123", service: "Website Development", budget: "$500 – $1,500", message: "We need a new website for our shop." };

describe("leadSchema (contact form)", () => {
  it("accepts a complete valid enquiry", () => expect(leadSchema.safeParse(good).success).toBe(true));
  it("trims whitespace", () => expect(leadSchema.parse({ ...good, name: "  Jane  " }).name).toBe("Jane"));
  it.each([
    ["name too short", { name: "J" }], ["missing business", { business: "" }], ["bad email", { email: "not-an-email" }],
    ["bad phone (letters)", { phone: "abcdefg" }], ["phone too short", { phone: "+12" }], ["missing service", { service: "" }],
    ["missing budget", { budget: "" }], ["message under 10 chars", { message: "too short" }],
    ["message over 3000 chars", { message: "x".repeat(3001) }],
  ])("rejects: %s", (_n, patch) => expect(leadSchema.safeParse({ ...good, ...patch }).success).toBe(false));
  it("rejects a missing field entirely", () => { const { email: _e, ...rest } = good; expect(leadSchema.safeParse(rest).success).toBe(false); });
});

describe("chatLeadSchema (chatbot)", () => {
  const base = { name: "Sam", transcript: [{ from: "bot" as const, text: "Hi" }, { from: "user" as const, text: "Hello" }] };
  it("accepts email only", () => expect(chatLeadSchema.safeParse({ ...base, email: "s@x.com" }).success).toBe(true));
  it("accepts phone only", () => expect(chatLeadSchema.safeParse({ ...base, phone: "+44 7700 900123" }).success).toBe(true));
  it("requires email or phone", () => expect(chatLeadSchema.safeParse(base).success).toBe(false));
  it("treats empty-string contact as missing", () => expect(chatLeadSchema.safeParse({ ...base, email: "", phone: "" }).success).toBe(false));
  it("rejects an unknown transcript speaker", () => expect(chatLeadSchema.safeParse({ ...base, email: "s@x.com", transcript: [{ from: "admin", text: "x" }] }).success).toBe(false));
  it("caps transcript length at 60 messages", () => expect(chatLeadSchema.safeParse({ ...base, email: "s@x.com", transcript: Array(61).fill({ from: "user", text: "x" }) }).success).toBe(false));
});

describe("trackSchema", () => {
  it("accepts page_view with a path", () => expect(trackSchema.safeParse({ type: "page_view", path: "/about" }).success).toBe(true));
  it("accepts whatsapp_click", () => expect(trackSchema.safeParse({ type: "whatsapp_click", path: "/" }).success).toBe(true));
  it("rejects arbitrary event types", () => expect(trackSchema.safeParse({ type: "hack", path: "/" }).success).toBe(false));
  it("rejects paths that do not start with /", () => expect(trackSchema.safeParse({ type: "page_view", path: "http://evil" }).success).toBe(false));
});
