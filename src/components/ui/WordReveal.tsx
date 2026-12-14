"use client";
import { motion, useReducedMotion } from "framer-motion";
/** Heading that reveals word by word (masked slide-up) when scrolled into view. */
export default function WordReveal({ text, className = "", as: Tag = "h2", id }: { text: string; className?: string; as?: "h1" | "h2" | "h3"; id?: string }) {
  const reduce = useReducedMotion();
  const M = motion[Tag];
  return (
    <M id={id} className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span className="inline-block" initial={reduce ? false : { y: "110%" }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}>{w}&nbsp;</motion.span>
        </span>
      ))}
    </M>
  );
}
