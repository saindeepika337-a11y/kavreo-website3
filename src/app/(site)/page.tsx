import Hero from "@/components/sections/Hero";
import Stats from "@/components/sections/Stats";
import Services from "@/components/sections/Services";
import WhyKavreo from "@/components/sections/WhyKavreo";
import Portfolio from "@/components/sections/Portfolio";
import Process from "@/components/sections/Process";
import Results from "@/components/sections/Results";
import Testimonials from "@/components/sections/Testimonials";
import CTA from "@/components/sections/CTA";
import Marquee from "@/components/ui/Marquee";
import { marquee } from "@/data/site";
import { getSettings } from "@/lib/content";
export default async function Home() {
  const s = await getSettings();
  return (<><Hero videoUrl={s.heroVideo} /><Marquee items={marquee} /><Stats /><Services /><WhyKavreo /><Portfolio /><Process /><Results /><Testimonials /><CTA /></>);
}
