"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

type Props = { src: string; poster: string; className?: string };
type NetInfo = { saveData?: boolean };

/**
 * Full-bleed looping background video.
 * - The poster image + animated mesh always render underneath, so the section is never empty,
 *   even while the video loads, if the file is missing, or if autoplay is blocked.
 * - Video is muted/looping/inline (required for autoplay on iOS/Android/Chrome/Safari).
 * - Skipped for visitors who prefer reduced motion or have Data Saver on.
 * - Paused automatically when scrolled out of view to save battery and CPU.
 */
export default function HeroVideo({ src, poster, className = "" }: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saveData, setSaveData] = useState(false);

  useEffect(() => { setSaveData(!!(navigator as Navigator & { connection?: NetInfo }).connection?.saveData); }, []);

  const enabled = !!src && !failed && !reduce && !saveData;

  useEffect(() => {
    const v = ref.current;
    if (!enabled || !v) return;
    const play = () => { const p = v.play(); if (p && typeof p.catch === "function") p.catch(() => { /* autoplay blocked: poster stays visible */ }); };
    if (typeof IntersectionObserver === "undefined") { play(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); else v.pause(); }, { threshold: 0.1 });
    io.observe(v);
    return () => io.disconnect();
  }, [enabled, src]);

  return (
    <div aria-hidden data-testid="hero-media" className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="mesh absolute inset-0" />
      {enabled && (
        <video
          ref={ref}
          data-testid="hero-video"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${ready ? "opacity-60" : "opacity-0"}`}
          src={src}
          poster={poster}
          autoPlay muted loop playsInline preload="auto"
          onLoadedData={() => setReady(true)}
          onCanPlay={() => setReady(true)}
          onError={() => setFailed(true)}
        />
      )}
      {/* readability scrim: keeps white text legible over any video */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy/70 via-navy/40 to-navy" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy/80 via-navy/30 to-transparent" />
    </div>
  );
}
