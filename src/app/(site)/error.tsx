"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (<section className="grid min-h-[60vh] place-items-center pt-32 text-center"><div className="container-x"><h1 className="font-display text-3xl font-semibold">Something went wrong</h1><p className="mt-3 text-paper/70">Please try again. If it keeps happening, contact us.</p><button onClick={reset} className="mt-6 rounded-full bg-lime px-6 py-3 font-semibold text-navy">Try again</button></div></section>);
}
