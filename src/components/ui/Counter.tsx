"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
/** Counts from 0 to `value` once, when scrolled into view. Shows the final value immediately for reduced-motion users. */
export default function Counter({ value, suffix = "", duration = 1.6 }: { value: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) { setN(value); return; }
    if (!inView) return;
    let raf = 0; const t0 = performance.now();
    const tick = (now: number) => { const p = Math.min((now - t0) / (duration * 1000), 1); setN(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, value, duration]);
  return <span ref={ref} data-testid="counter" aria-label={`${value}${suffix}`}>{n}{suffix}</span>;
}
