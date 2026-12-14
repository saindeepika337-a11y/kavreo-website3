"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import Button from "@/components/ui/Button";
import HeroVideo from "@/components/ui/HeroVideo";
import Magnetic from "@/components/ui/Magnetic";
import { HERO_POSTER, HERO_VIDEO_DEFAULT } from "@/data/site";

const bars = [38, 52, 44, 68, 60, 82, 94];
const words = ["Your Vision.", "Our Strategy.", "Your Growth."];

export default function Hero({ videoUrl = HERO_VIDEO_DEFAULT }: { videoUrl?: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const py = useTransform(scrollY, [0, 600], [0, 120]);
  const mediaY = useTransform(scrollY, [0, 700], [0, 90]);
  return (
    <section data-testid="hero" className="relative flex min-h-[100svh] items-center overflow-hidden pb-24 pt-32 lg:pt-36">
      <motion.div aria-hidden style={{ y: reduce ? 0 : mediaY }} className="absolute inset-x-0 -top-10 bottom-0"><HeroVideo src={videoUrl} poster={HERO_POSTER} /></motion.div>
      <motion.div aria-hidden style={{ y: reduce ? 0 : py }} className="absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-brand/25 blur-3xl" />
      <span aria-hidden className="absolute right-[12%] top-[22%] hidden h-4 w-4 animate-drift rounded-full bg-lime/80 lg:block" />
      <span aria-hidden className="absolute bottom-[26%] left-[8%] hidden h-6 w-6 animate-drift rounded-md border border-lime/60 [animation-delay:2s] lg:block" />

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <motion.p initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-paper/80 backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping2 rounded-full bg-lime" /><span className="relative inline-flex h-2 w-2 rounded-full bg-lime" /></span>
            Digital growth partner for ambitious brands
          </motion.p>
          <h1 className="h-display text-5xl sm:text-7xl">
            {words.map((w, i) => (
              <span key={w} className="block overflow-hidden pb-1">
                <motion.span className={`block ${i === 1 ? "shimmer-text" : ""}`} initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}>{w}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-7 max-w-xl text-lg text-paper/75">
            We help startups and growing businesses turn digital opportunities into real business growth through strategic marketing, creative experiences and powerful websites.
          </motion.p>
          <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-9 flex flex-wrap gap-4">
            <Magnetic><Button href="/contact">Let&rsquo;s Grow Together</Button></Magnetic>
            <Magnetic><Button href="/portfolio" variant="ghost">Explore Our Work</Button></Magnetic>
          </motion.div>
        </div>
        {/* Illustrative dashboard; not real data */}
        <motion.div initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }} className="relative mx-auto w-full max-w-md" role="img" aria-label="Illustrative growth dashboard">
          <div className="animate-float rounded-3xl border border-white/10 bg-navy-700/90 p-6 shadow-2xl shadow-brand/30 backdrop-blur">
            <div className="flex items-center justify-between text-sm text-paper/60"><span>Campaign overview</span><span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs">Illustration</span></div>
            <div className="mt-6 flex h-40 items-end gap-3">
              {bars.map((h, i) => (
                <motion.div key={i} className={`flex-1 rounded-t-lg ${i === bars.length - 1 ? "bg-lime" : "bg-brand"}`} initial={reduce ? { height: `${h}%` } : { height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 0.8 + i * 0.07, duration: 0.7 }} />
              ))}
            </div>
            <svg viewBox="0 0 300 40" className="mt-5 w-full" aria-hidden>
              <path className={reduce ? "" : "animate-draw"} style={reduce ? undefined : { strokeDasharray: 400, strokeDashoffset: 400 }} d="M0 34 C40 30 60 14 100 20 S170 30 200 12 S270 4 300 2" fill="none" stroke="#A3E635" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
          <div className="absolute -left-6 -top-6 hidden animate-float rounded-2xl bg-lime px-4 py-3 font-display font-semibold text-navy shadow-xl [animation-delay:1s] sm:block">Leads &uarr;</div>
          <div className="absolute -bottom-6 -right-4 hidden animate-float rounded-2xl bg-brand px-4 py-3 font-display font-semibold shadow-xl [animation-delay:2s] sm:block">Conversions &uarr;</div>
        </motion.div>
      </div>
      <a href="#marquee" aria-label="Scroll down" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 md:block"><ChevronDown className="h-6 w-6 animate-bounce text-paper/60" /></a>
    </section>
  );
}
