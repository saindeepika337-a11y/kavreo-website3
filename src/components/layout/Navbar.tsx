"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { nav } from "@/data/site";
import type { Service } from "@/types";

export default function Navbar({ services }: { services: Service[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const path = usePathname();
  useEffect(() => { const f = () => setScrolled(window.scrollY > 24); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { setOpen(false); setDd(false); }, [path]);
  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  const link = (href: string) => `text-sm font-medium transition-colors hover:text-lime ${active(href) ? "text-lime" : "text-paper/80"}`;
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? "bg-navy/90 py-3 shadow-lg shadow-black/20 backdrop-blur" : "py-5"}`}>
      <div className="container-x flex items-center justify-between">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {nav.map((n) => n.label === "Services" ? (
            <div key={n.href} className="relative" onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)} onFocus={() => setDd(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDd(false); }} onKeyDown={(e) => { if (e.key === "Escape") setDd(false); }}>
              <Link href={n.href} aria-haspopup="menu" aria-expanded={dd} className={`${link(n.href)} inline-flex items-center gap-1`}>Services<ChevronDown aria-hidden className="h-4 w-4" /></Link>
              <AnimatePresence>{dd && (
                <motion.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="absolute left-0 top-full w-72 pt-3">
                  <div className="rounded-2xl border border-white/10 bg-navy-800 p-2 shadow-xl">
                    {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className="block rounded-xl px-4 py-3 text-sm text-paper/80 hover:bg-white/5 hover:text-lime">{s.title}</Link></li>)}
                  </div>
                </motion.ul>)}</AnimatePresence>
            </div>
          ) : <Link key={n.href} href={n.href} className={link(n.href)}>{n.label}</Link>)}
        </nav>
        <Link href="/contact" className="hidden rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-white lg:inline-block">Let&rsquo;s Talk</Link>
        <button className="grid h-11 w-11 place-items-center rounded-full border border-white/20 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} aria-controls="mobile-nav">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>{open && (
        <motion.nav id="mobile-nav" aria-label="Mobile" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden lg:hidden">
          <div className="container-x flex flex-col gap-1 pb-6 pt-4">
            {nav.map((n) => <Link key={n.href} href={n.href} className="rounded-xl px-3 py-3 text-lg font-medium hover:bg-white/5">{n.label}</Link>)}
            <Link href="/contact" className="mt-3 rounded-full bg-lime px-6 py-3 text-center font-semibold text-navy">Let&rsquo;s Talk</Link>
          </div>
        </motion.nav>)}</AnimatePresence>
    </header>
  );
}
