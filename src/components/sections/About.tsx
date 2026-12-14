import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import Tilt from "@/components/ui/Tilt";
const blocks = [
  ["Who we are", "Kavreo is a digital growth partner for startups, small businesses, growing brands and e-commerce stores."],
  ["What we do", "We run performance marketing and social media, build websites, and create brand identities."],
  ["Our approach", "Strategy first, creative execution, clear reporting, and continuous optimization."],
  ["Our mission", "To help businesses build their online presence, attract customers and generate leads."],
  ["Our vision", "To be the digital growth partner small and growing businesses trust most."],
  ["Why we started Kavreo", "Too many small businesses pay for activity such as posts, clicks and reports without seeing growth. We started Kavreo to plan first, explain clearly and measure only what matters to the business."],
];
export default function About() {
  return (
    <section className="py-20"><div className="container-x grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
      <Reveal><Tilt className="rounded-3xl"><div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10"><Image src="/images/brand/about-collage.svg" alt="Kavreo team workspace: analytics, campaign creatives and a mobile site" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" priority /></div></Tilt></Reveal>
      <div className="grid gap-x-12 gap-y-9 md:grid-cols-2">
        {blocks.map(([t, d], i) => <Reveal key={t} delay={(i % 2) * 0.06}><h2 className="font-display text-2xl font-semibold text-lime">{t}</h2><p className="mt-2 max-w-md text-paper/75">{d}</p></Reveal>)}
      </div>
    </div></section>
  );
}
