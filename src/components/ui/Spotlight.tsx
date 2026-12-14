"use client";
import { useRef } from "react";
/** Wrapper that paints a soft light under the cursor. Pure CSS variables, no re-renders. */
export default function Spotlight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} data-testid="spotlight" className={`spotlight relative ${className}`}
      onMouseMove={(e) => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty("--sx", `${e.clientX - r.left}px`); el.style.setProperty("--sy", `${e.clientY - r.top}px`); }}>
      {children}
    </div>
  );
}
