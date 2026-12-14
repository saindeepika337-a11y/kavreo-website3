"use client";
import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, X } from "lucide-react";
import { budgets } from "@/data/site";
import { matchFaq } from "@/lib/faq";
import type { Faq } from "@/types";

// Rule-based assistant (NOT AI). Answers from editable FAQs and collects lead details step by step.
type Msg = { from: "bot" | "user"; text: string };
type Step = "menu" | "service" | "business" | "budget" | "name" | "contact" | "done";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, PHONE = /^[+\d][\d\s()-]{6,19}$/;

export default function ChatWidget({ welcome, faqs, services, whatsapp }: { welcome: string; faqs: Faq[]; services: string[]; whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: welcome }]);
  const [step, setStep] = useState<Step>("menu");
  const [lead, setLead] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, open]);
  const wa = whatsapp.replace(/\D/g, "");

  const match = (q: string) => matchFaq(q, faqs);
  const push = (...m: Msg[]) => setMsgs((x) => [...x, ...m]);

  async function submit(final: Record<string, string>, all: Msg[]) {
    setBusy(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...final, transcript: all.slice(-40) }) });
      if (!r.ok) throw new Error();
      push({ from: "bot", text: "Thanks! Your details were sent to the Kavreo team. They will contact you soon." }); setStep("done");
    } catch { push({ from: "bot", text: "Sorry, I could not send that. Please use the contact form or WhatsApp instead." }); setStep("menu"); }
    setBusy(false);
  }

  function handle(input: string) {
    const v = input.trim(); if (!v || busy) return;
    const u: Msg = { from: "user", text: v }; setText("");
    const bot = (t: string, next?: Step) => { push(u, { from: "bot", text: t }); if (next) setStep(next); };
    if (step === "menu" || step === "done") {
      if (v === "Our services") return bot(`We offer: ${services.join(", ")}. Which one are you interested in? Choose "Get a quote" to tell us about your project.`);
      if (v === "Get a quote") { push(u, { from: "bot", text: "Great. Which service do you need?" }); setStep("service"); return; }
      const f = match(v);
      return bot(f ? f.answer : "I do not have an answer for that. You can choose Get a quote, message us on WhatsApp, or use the contact form.");
    }
    if (step === "service") { setLead({ ...lead, service: v }); return bot("What is your business name?", "business"); }
    if (step === "business") { setLead({ ...lead, business: v }); return bot("What is your approximate budget?", "budget"); }
    if (step === "budget") { setLead({ ...lead, budget: v }); return bot("What is your name?", "name"); }
    if (step === "name") { setLead({ ...lead, name: v }); return bot("Share an email or phone number so the team can reach you. This is voluntary, and only used to reply to your enquiry.", "contact"); }
    if (step === "contact") {
      if (!EMAIL.test(v) && !PHONE.test(v)) return bot("That does not look like an email or phone number. Please try again.");
      const final = { ...lead, ...(EMAIL.test(v) ? { email: v } : { phone: v }) };
      const all = [...msgs, u]; push(u); submit(final, all);
    }
  }
  const chips = step === "menu" || step === "done" ? ["Our services", "Get a quote"] : step === "service" ? services : step === "budget" ? budgets : [];
  return (
    <div className="fixed bottom-5 left-5 z-40">
      {open && (
        <div role="dialog" aria-label="Kavreo assistant" className="mb-3 flex h-[30rem] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy-800 shadow-2xl">
          <div className="flex items-center justify-between bg-brand px-4 py-3"><div><p className="font-display font-semibold">Kavreo Assistant</p><p className="text-xs text-white/70">Automated chatbot</p></div>
            <button aria-label="Close chat panel" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {msgs.map((m, i) => <p key={i} className={`max-w-[85%] rounded-2xl px-3 py-2 ${m.from === "bot" ? "bg-white/10" : "ml-auto bg-lime text-navy"}`}>{m.text}</p>)}
            {chips.length > 0 && <div className="flex flex-wrap gap-2">{chips.map((c) => <button key={c} onClick={() => handle(c)} className="rounded-full border border-lime/60 px-3 py-1.5 text-lime hover:bg-lime hover:text-navy">{c}</button>)}</div>}
            {wa && <a className="inline-block text-lime underline" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">Continue on WhatsApp</a>}
            <div ref={end} />
          </div>
          {step !== "service" && step !== "budget" && (
            <form onSubmit={(e) => { e.preventDefault(); handle(text); }} className="flex gap-2 border-t border-white/10 p-3">
              <label htmlFor="chat-in" className="sr-only">Message</label>
              <input id="chat-in" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Type here…" className="min-w-0 flex-1 rounded-full bg-navy px-4 py-2 text-sm" />
              <button disabled={busy} aria-label="Send" className="grid h-10 w-10 place-items-center rounded-full bg-lime text-navy"><Send className="h-4 w-4" /></button>
            </form>)}
        </div>)}
      <button onClick={() => setOpen(!open)} aria-label={open ? "Close chat" : "Open chat"} aria-expanded={open} className="grid h-14 w-14 place-items-center rounded-full bg-brand shadow-xl transition-transform hover:scale-105"><MessageSquare aria-hidden className="h-6 w-6" /></button>
    </div>
  );
}
