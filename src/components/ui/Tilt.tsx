"use client";
import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
/** 3D hover tilt with a moving highlight. Disabled for reduced motion and touch (no hover) devices. */
export default function Tilt({ children, className = "", max = 8 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const move = (e: React.MouseEvent) => {
    const el = ref.current; if (!el || reduce) return;
    const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateY(${(x - 0.5) * max * 2}deg) rotateX(${(0.5 - y) * max * 2}deg) scale3d(1.02,1.02,1.02)`;
    el.style.setProperty("--mx", `${x * 100}%`); el.style.setProperty("--my", `${y * 100}%`);
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ""; };
  return (
    <div ref={ref} data-testid="tilt" onMouseMove={move} onMouseLeave={leave} className={`tilt relative transition-transform duration-200 ease-out will-change-transform ${className}`}>
      {children}
      <span aria-hidden className="tilt-glare pointer-events-none absolute inset-0 rounded-[inherit]" />
    </div>
  );
}
