import type { Metadata } from "next";
import { Check } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import Tilt from "@/components/ui/Tilt";
import { getFaqs, getPackages } from "@/lib/content";
export const metadata: Metadata = { title: "Pricing & Packages", description: "Kavreo service packages for startups and growing businesses." };
export default async function Page() {
  const [pkgs, faqs] = await Promise.all([getPackages(), getFaqs()]);
  return (<>
    <PageHeader title="Packages" text="Pick a starting point. Every plan is tailored to your goals and budget." />
    <section className="pb-20"><div className="container-x grid gap-6 md:grid-cols-3">
      {pkgs.length === 0 && <p className="text-paper/60">Packages coming soon.</p>}
      {pkgs.map((p, i) => (
        <Reveal key={p.name} delay={i * 0.06} className="h-full"><Tilt className="h-full rounded-3xl"><div className={`relative flex h-full flex-col rounded-3xl border p-8 ${p.highlighted ? "border-lime bg-navy-700 shadow-2xl shadow-lime/10" : "border-white/10"}`}>
          {p.highlighted && <span className="absolute -top-3 left-8 rounded-full bg-lime px-3 py-1 text-xs font-bold text-navy">Most popular</span>}
          <h2 className="font-display text-2xl font-semibold">{p.name}</h2>
          <p className="mt-3 font-display text-3xl text-lime">{p.price}<span className="text-base text-paper/50">{p.period ? ` / ${p.period}` : ""}</span></p>
          {p.description && <p className="mt-3 text-paper/60">{p.description}</p>}
          <ul className="mt-6 flex-1 space-y-3">{p.features.map((f) => <li key={f} className="flex gap-2"><Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-lime" />{f}</li>)}</ul>
          <div className="mt-8"><Button href="/contact" variant={p.highlighted ? "lime" : "ghost"}>Get a quote</Button></div>
        </div></Tilt></Reveal>))}
    </div>
    <p className="container-x mt-8 text-sm text-paper/50">Prices are starting points. Final quotes depend on scope and ad spend is paid separately to the platforms.</p>
    </section>
    <section className="pb-24" aria-labelledby="faq-h"><div className="container-x max-w-3xl">
      <h2 id="faq-h" className="font-display text-3xl font-semibold">Common questions</h2>
      <div className="mt-6 divide-y divide-white/10 border-y border-white/10">{faqs.map((f) => (
        <details key={f.question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:hidden">{f.question}<span aria-hidden className="text-lime transition-transform group-open:rotate-45">+</span></summary><p className="mt-3 text-paper/70">{f.answer}</p></details>))}</div>
    </div></section>
  </>);
}
