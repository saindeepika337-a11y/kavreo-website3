/** Infinite horizontal ticker. Pure CSS; pauses on hover; static for reduced motion (see globals.css). */
export default function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="marquee-row flex shrink-0 items-center gap-10 pr-10">
      {items.map((t) => (<li key={t} className="flex items-center gap-10 whitespace-nowrap font-display text-2xl font-semibold text-paper/80 sm:text-3xl"><span>{t}</span><span aria-hidden className="text-lime">✦</span></li>))}
    </ul>
  );
  return (
    <div id="marquee" data-testid="marquee" className="marquee group relative overflow-hidden border-y border-white/10 bg-navy-800 py-6" role="region" aria-label="Our services">
      <div className="marquee-track flex w-max">{row(false)}{row(true)}</div>
    </div>
  );
}
