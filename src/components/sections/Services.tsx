import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Spotlight from "@/components/ui/Spotlight";
import WordReveal from "@/components/ui/WordReveal";
import { ServiceIcon } from "@/lib/icons";
import { getServices, serviceImage } from "@/lib/content";
const NUM = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
export default async function Services({ full = false }: { full?: boolean }) {
  const services = await getServices();
  const count = NUM[services.length] ?? String(services.length);
  return (
    <section className="py-24" aria-labelledby="services-h">
      <div className="container-x">
        <WordReveal id="services-h" text={`${count} ways we help you grow`} className="h-display max-w-2xl text-4xl sm:text-5xl" />
        <Spotlight className="mt-14 divide-y divide-white/10 border-y border-white/10">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={i * 0.05}>
              <Link href={`/services/${s.slug}`} className="group grid items-center gap-6 py-9 transition-colors hover:bg-white/[0.03] md:grid-cols-[auto_1fr_1.2fr_11rem] md:px-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl transition-transform group-hover:-rotate-6" style={{ background: s.accent + "22", color: s.accent }}><ServiceIcon name={s.icon} className="h-7 w-7" /></span>
                <div>
                  <h3 className="font-display text-2xl font-semibold group-hover:text-lime">{s.title}</h3>
                  <p className="mt-2 max-w-sm text-paper/60">{s.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 font-semibold text-lime">Explore Service<ArrowUpRight aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
                </div>
                <ul className="flex flex-wrap gap-2 text-sm text-paper/70">{(full ? s.items : s.items.slice(0, 4)).map((it) => <li key={it} className="rounded-full border border-white/10 px-3 py-1">{it}</li>)}</ul>
                <div className="relative hidden aspect-[12/7] overflow-hidden rounded-xl md:block"><Image src={serviceImage(s)} alt={`${s.title} illustration`} fill sizes="176px" className="object-cover transition-transform duration-500 group-hover:scale-110" /></div>
              </Link>
            </Reveal>
          ))}
        </Spotlight>
      </div>
    </section>
  );
}
