import type { Faq } from "@/types";
const STOP = new Set("the and for are you your yours what whats how does did can could would should will with this that have has had from about into our out any all get got let its it's who why when where which there their them then than also just not but too very more some tell please want need like know say said does".split(" "));
const tokens = (s: string) => s.toLowerCase().split(/[^a-z0-9$]+/).filter((w) => w.length > 2 && !STOP.has(w));
/** Whole-word match with light stemming (price ~ pricing, report ~ reports). */
const same = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));
/** Returns the best FAQ for a question, or null. Keyword hits count double; question-text hits count once. */
export function matchFaq(q: string, faqs: Faq[]): Faq | null {
  const words = tokens(q); if (words.length === 0) return null;
  let best: Faq | null = null, top = 0;
  for (const f of faqs) {
    const kw = tokens(f.keywords ?? ""), qs = tokens(f.question);
    const score = words.reduce((n, w) => n + (kw.some((k) => same(w, k)) ? 2 : qs.some((k) => same(w, k)) ? 1 : 0), 0);
    if (score > top) { top = score; best = f; }
  }
  return best;
}
