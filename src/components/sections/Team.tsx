import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import Tilt from "@/components/ui/Tilt";
import { team } from "@/data/site";
export default function Team() {
  return (
    <section className="py-20" aria-labelledby="team-h">
      <div className="container-x">
        <Reveal><h2 id="team-h" className="h-display text-4xl sm:text-5xl">The skills behind your growth</h2><p className="mt-4 max-w-xl text-paper/70">A small, senior team covering strategy, creative, paid media and web, so nothing gets lost between agencies.</p></Reveal>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m, i) => (
            <Reveal key={m.role} delay={i * 0.07}><li><Tilt className="rounded-3xl"><div className="overflow-hidden rounded-3xl border border-white/10 bg-navy-700">
              <div className="relative aspect-square"><Image src={m.image} alt={`${m.role} avatar`} fill sizes="(min-width:1024px) 22vw, 50vw" className="object-cover" /></div>
              <div className="p-5"><h3 className="font-display text-lg font-semibold">{m.role}</h3><p className="mt-1 text-sm text-paper/60">{m.note}</p></div>
            </div></Tilt></li></Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
