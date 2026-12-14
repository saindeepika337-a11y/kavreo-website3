"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import type { Testimonial } from "@/types";

/** Auto-rotating testimonial carousel with avatar tabs. Pauses on hover/focus; no auto-advance for reduced motion. */
export default function TestimonialSlider({ items, interval = 7000 }: { items: Testimonial[]; interval?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const n = items.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  useEffect(() => { if (paused || reduce || n < 2) return; const t = setInterval(() => setI((x) => (x + 1) % n), interval); return () => clearInterval(t); }, [paused, reduce, n, interval]);
  const t = items[i]!;
  return (
    <div data-testid="testimonial-slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
      <div className="relative min-h-[17rem] rounded-3xl border border-white/10 bg-navy-700/60 p-8 sm:p-12">
        <Quote aria-hidden className="absolute right-8 top-8 h-14 w-14 text-lime/20" />
        <AnimatePresence mode="wait">
          <motion.figure key={i} initial={reduce ? false : { opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, x: -30 }} transition={{ duration: 0.4 }} aria-live={paused ? "polite" : "off"}>
            <blockquote className="font-display text-2xl leading-snug sm:text-3xl">&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption className="mt-8 flex items-center gap-4">
              <Avatar name={t.name} src={t.avatar_url} size={56} />
              <span><span className="block font-semibold">{t.name}</span><span className="block text-sm text-paper/60">{[t.company, t.project_type].filter(Boolean).join(" · ")}</span></span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div>
        <div role="tablist" aria-label="Choose a testimonial" className="flex flex-wrap gap-3">
          {items.map((x, k) => (
            <button key={k} role="tab" aria-selected={k === i} aria-label={`Show feedback from ${x.name}`} onClick={() => setI(k)} className={`rounded-full p-1 transition-all ${k === i ? "scale-110 ring-2 ring-lime" : "opacity-50 hover:opacity-100"}`}><Avatar name={x.name} src={x.avatar_url} size={52} /></button>
          ))}
        </div>
        <div className="mt-6 flex items-center gap-3">
          <button aria-label="Previous testimonial" onClick={() => go(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 hover:border-lime hover:text-lime"><ChevronLeft aria-hidden className="h-5 w-5" /></button>
          <button aria-label="Next testimonial" onClick={() => go(1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 hover:border-lime hover:text-lime"><ChevronRight aria-hidden className="h-5 w-5" /></button>
          <span className="ml-2 text-sm text-paper/50" aria-hidden>{i + 1} / {n}</span>
        </div>
      </div>
    </div>
  );
}
