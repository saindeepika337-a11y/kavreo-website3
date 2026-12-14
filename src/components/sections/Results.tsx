"use client";
import { motion, useReducedMotion } from "framer-motion";
// Illustrative layout only. Replace with verified agency figures when available.
const metrics = [["Leads Generated", 72], ["Website Conversions", 58], ["Campaign Performance", 85], ["Audience Growth", 64], ["Website Engagement", 77]] as const;
export default function Results() {
  const reduce = useReducedMotion();
  return (
    <section className="py-24" aria-labelledby="res-h">
      <div className="container-x grid gap-12 lg:grid-cols-2">
        <div>
          <h2 id="res-h" className="h-display text-4xl sm:text-5xl">What we track for you</h2>
          <p className="mt-5 max-w-md text-paper/70">Every project reports on these five areas, so you always see what is working and what we will improve next.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-navy-700 p-7">
          <p className="mb-5 text-xs text-lime">Illustrative dashboard</p>
          <ul className="space-y-5">
            {metrics.map(([l, v], i) => (
              <li key={l}><div className="mb-2 flex justify-between text-sm"><span>{l}</span><span className="text-paper/50">Sample</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10"><motion.div data-testid="metric-bar" className="h-full rounded-full bg-gradient-to-r from-brand to-lime" initial={reduce ? { width: `${v}%` } : { width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.1 }} /></div></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
