import { describe, expect, it } from "vitest";
import seed from "@/data/seed.json";
import { matchFaq } from "@/lib/faq";
import type { Faq } from "@/types";
const faqs = seed.faqs as Faq[];
const ask = (q: string) => matchFaq(q, faqs)?.question;
describe("chatbot FAQ matching", () => {
  it.each([
    ["what is your pricing?", "How much does it cost?"], ["How much do you charge", "How much does it cost?"], ["what are your rates", "How much does it cost?"],
    ["what services do you offer", "What services does Kavreo offer?"], ["How long will it take", "How long does a project take?"], ["what is the timeline", "How long does a project take?"],
    ["who are your clients", "Who do you work with?"], ["I'd like to get started", "How do I get started?"], ["do you give a free consultation", "Do you offer a free consultation?"],
    ["can I use just one service", "Can I use only one service?"], ["will you send reports", "Will I get reports?"], ["Do you do ecommerce", "Who do you work with?"],
  ])("%s", (q, expected) => expect(ask(q)).toBe(expected));
  it("returns null for unrelated or empty input", () => { expect(ask("xyzzy plugh")).toBeUndefined(); expect(matchFaq("", faqs)).toBeNull(); expect(matchFaq("what is the", faqs)).toBeNull(); });
  it("is case-insensitive", () => expect(ask("PRICING")).toBe("How much does it cost?"));
});
