import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import Tilt from "@/components/ui/Tilt";
import WordReveal from "@/components/ui/WordReveal";
import { getProjects } from "@/lib/content";
export default async function Portfolio({ detailed = false }: { detailed?: boolean }) {
  const projects = await getProjects();
  const demo = projects.some((p) => p.is_demo);
  return (
    <section className="py-24" aria-labelledby="work-h">
      <div className="container-x">
        <WordReveal id="work-h" text="Our work" className="h-display text-4xl sm:text-5xl" />
        {demo && <Reveal><p className="mt-4 max-w-xl text-sm text-paper/50">Showcase projects that illustrate our process and deliverables.</p></Reveal>}
        {projects.length === 0 ? <p className="mt-10 text-paper/60">Projects coming soon.</p> : (
          <div className="mt-12 grid gap-8 md:grid-cols-6">
            {projects.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.05} className={i < 2 ? "md:col-span-3" : "md:col-span-2"}>
                <article className="group">
                  <Link href={`/portfolio/${p.slug}`} className="block">
                    <Tilt className="rounded-3xl">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl" style={{ background: `linear-gradient(135deg, ${p.accent}, #1B2438)` }}>
                        {p.cover_url && <Image src={p.cover_url} alt={`${p.title} preview`} fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                        {p.is_demo && <span className="absolute left-4 top-4 rounded-full bg-navy/80 px-3 py-1 text-xs backdrop-blur">Showcase</span>}
                        <span className="absolute bottom-4 right-4 translate-y-2 rounded-full bg-lime px-4 py-2 text-sm font-semibold text-navy opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">{detailed ? "View case study" : "View Project"} →</span>
                      </div>
                    </Tilt>
                    <p className="mt-5 text-sm text-lime">{p.category}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold group-hover:text-lime">{p.title}</h3>
                    <p className="mt-1 text-paper/60">{p.description}</p>
                  </Link>
                </article>
              </Reveal>))}
          </div>)}
      </div>
    </section>
  );
}
