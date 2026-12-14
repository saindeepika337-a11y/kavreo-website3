import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import Process from "@/components/sections/Process";
import { ServiceIcon } from "@/lib/icons";
import { getService, getServices, serviceImage } from "@/lib/content";
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const s = await getService(params.slug); return s ? { title: s.title, description: s.summary } : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const [s, all] = await Promise.all([getService(params.slug), getServices()]); if (!s) notFound();
  const others = all.filter((x) => x.slug !== s.slug);
  return (<>
    <PageHeader title={s.title} text={s.intro} />
    <section className="pb-20"><div className="container-x grid gap-10 lg:grid-cols-[1.1fr_1fr]">
      <Reveal><div className="relative aspect-[12/7] overflow-hidden rounded-3xl border border-white/10"><Image src={serviceImage(s)} alt={`${s.title} illustration`} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" priority /></div></Reveal>
      <div>
        <span className="grid h-16 w-16 place-items-center rounded-2xl" style={{ background: s.accent + "22", color: s.accent }}><ServiceIcon name={s.icon} className="h-8 w-8" /></span>
        <h2 className="mt-6 font-display text-2xl font-semibold">What is included</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">{s.items.map((it, i) => <Reveal key={it} delay={i * 0.04}><li className="flex items-center gap-3 rounded-2xl border border-white/10 px-5 py-4"><Check aria-hidden className="h-5 w-5 shrink-0 text-lime" />{it}</li></Reveal>)}</ul>
        <div className="mt-8"><Button href="/contact">Talk about {s.title}</Button></div>
      </div>
    </div></section>
    <Process />
    <section className="py-20" aria-labelledby="more-h"><div className="container-x">
      <h2 id="more-h" className="font-display text-3xl font-semibold">Other services</h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{others.map((o) => <li key={o.slug}><Link href={`/services/${o.slug}`} className="group flex h-full items-center gap-3 rounded-2xl border border-white/10 p-5 transition-colors hover:border-lime"><span style={{ color: o.accent }}><ServiceIcon name={o.icon} className="h-6 w-6" /></span><span className="font-semibold group-hover:text-lime">{o.title}</span></Link></li>)}</ul>
    </div></section>
  </>);
}
