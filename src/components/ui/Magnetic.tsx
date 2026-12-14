"use client";
import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
/** Wraps a button/link so it gently follows the cursor when near. */
export default function Magnetic({ children, strength = 0.3, className = "" }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const move = (e: React.MouseEvent) => {
    const el = ref.current; if (!el || reduce) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * strength}px, ${(e.clientY - (r.top + r.height / 2)) * strength}px)`;
  };
  return <span ref={ref} data-testid="magnetic" onMouseMove={move} onMouseLeave={() => { if (ref.current) ref.current.style.transform = ""; }} className={`inline-block transition-transform duration-200 ease-out ${className}`}>{children}</span>;
}
