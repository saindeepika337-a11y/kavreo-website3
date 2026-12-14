import Button from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";
import Reveal from "@/components/ui/Reveal";
export default function CTA() {
  return (
    <section className="py-24"><div className="container-x"><Reveal>
      <div className="relative overflow-hidden rounded-[2rem] bg-brand p-10 sm:p-16">
        <div aria-hidden className="mesh absolute inset-0 opacity-70" />
        <span aria-hidden className="absolute -right-10 -top-10 h-48 w-48 animate-drift rounded-full bg-lime/30 blur-2xl" />
        <span aria-hidden className="absolute bottom-6 right-24 hidden h-14 w-14 animate-drift rounded-2xl border-2 border-white/40 [animation-delay:3s] sm:block" />
        <div className="relative">
          <h2 className="h-display max-w-2xl text-4xl sm:text-5xl">Ready to grow your business online?</h2>
          <p className="mt-4 max-w-lg text-white/80">Tell us about your goals. We will reply within one business day with next steps.</p>
          <div className="mt-8"><Magnetic><Button href="/contact">Let&rsquo;s Talk</Button></Magnetic></div>
        </div>
      </div>
    </Reveal></div></section>
  );
}
