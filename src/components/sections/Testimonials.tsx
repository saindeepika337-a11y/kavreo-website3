import Reveal from "@/components/ui/Reveal";
import TestimonialSlider from "@/components/ui/TestimonialSlider";
import { getTestimonials } from "@/lib/content";
export default async function Testimonials() {
  const items = await getTestimonials();
  if (items.length === 0) return null;
  const sample = items.some((t) => t.is_placeholder);
  return (
    <section className="bg-navy-800 py-24" aria-labelledby="t-h">
      <div className="container-x">
        <Reveal><h2 id="t-h" className="h-display mb-12 text-4xl sm:text-5xl">Client feedback</h2></Reveal>
        <Reveal><TestimonialSlider items={items} /></Reveal>
        {sample && <p className="mt-8 text-xs text-paper/40">Sample feedback shown for preview.</p>}
      </div>
    </section>
  );
}
