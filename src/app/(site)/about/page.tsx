import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import About from "@/components/sections/About";
import Stats from "@/components/sections/Stats";
import Team from "@/components/sections/Team";
import WhyKavreo from "@/components/sections/WhyKavreo";
import CTA from "@/components/sections/CTA";
export const metadata: Metadata = { title: "About Us", description: "Learn who Kavreo is, how we work and why we started." };
export default function Page() {
  return (<><PageHeader title="About Kavreo" text="A digital growth partner built for startups and growing businesses." /><About /><Stats /><Team /><WhyKavreo /><CTA /></>);
}
