"use client";
import { motion, useReducedMotion } from "framer-motion";
import Reveal from "@/components/ui/Reveal";
import { steps } from "@/data/site";
export default function Process() {
  const reduce = useReducedMotion();
  const line = { initial: reduce ? false : { scale: 0 }, whileInView: { scale: 1 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1] } } as const;
  return (
    <section className="bg-navy-800 py-24" aria-labelledby="process-h">
      <div className="container-x">
        <Reveal><h2 id="process-h" className="h-display text-4xl sm:text-5xl">From first call to steady growth</h2></Reveal>
        <ol className="relative mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
          <div aria-hidden className="absolute left-5 top-0 h-full w-px bg-white/10 md:left-0 md:top-5 md:h-px md:w-full" />
          <motion.div aria-hidden {...line} style={{ originY: 0 }} className="absolute left-5 top-0 h-full w-px bg-lime md:hidden" />
          <motion.div aria-hidden {...line} style={{ originX: 0 }} className="absolute left-0 top-5 hidden h-px w-full bg-lime md:block" />
          {steps.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.12}>
              <li className="group relative pl-14 md:pl-0 md:pt-14">
                <span className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full bg-lime font-display font-bold text-navy transition-transform group-hover:scale-110">
                  <span aria-hidden className="absolute inset-0 animate-ping2 rounded-full bg-lime/40 [animation-delay:var(--d)]" style={{ ["--d" as string]: `${i * 0.4}s` }} />
                  <span className="relative">{i + 1}</span>
                </span>
                <h3 className="font-display text-xl font-semibold">{t}</h3><p className="mt-2 text-sm text-paper/60">{d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
