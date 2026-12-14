import Reveal from "@/components/ui/Reveal";
import Counter from "@/components/ui/Counter";
import { stats } from "@/data/site";
export default function Stats() {
  return (
    <section className="py-16" aria-label="Kavreo at a glance">
      <div className="container-x grid grid-cols-2 gap-y-10 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08}>
            <div className="border-l border-white/15 pl-6">
              <p className="h-display text-5xl text-lime sm:text-6xl"><Counter value={s.value} suffix={s.suffix} /></p>
              <p className="mt-2 max-w-[14rem] text-sm text-paper/60">{s.label}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
