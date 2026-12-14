import Reveal from "@/components/ui/Reveal";
import { why } from "@/data/site";
export default function WhyKavreo() {
  return (
    <section className="bg-paper py-24 text-navy" aria-labelledby="why-h">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.4fr]">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="why-h" className="h-display text-4xl sm:text-5xl">Marketing that answers to your business goals</h2>
          <p className="mt-5 max-w-md text-navy/70">Seven principles shape how we work with every client.</p>
        </Reveal>
        <ol className="space-y-3">
          {why.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.04}>
              <li className="group flex gap-5 rounded-2xl border-l-4 border-brand bg-white px-6 py-5 shadow-sm transition-all duration-300 hover:translate-x-2 hover:border-lime hover:shadow-lg" style={{ marginLeft: (i % 2) * 24 }}>
                <span aria-hidden className="font-display text-2xl font-bold text-brand/30 transition-colors group-hover:text-brand">{String(i + 1).padStart(2, "0")}</span>
                <div><h3 className="font-display text-xl font-semibold">{t}</h3><p className="mt-1 text-navy/70">{d}</p></div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
