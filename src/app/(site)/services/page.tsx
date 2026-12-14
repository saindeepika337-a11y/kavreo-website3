import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import Services from "@/components/sections/Services";
import Process from "@/components/sections/Process";
import CTA from "@/components/sections/CTA";
export const metadata: Metadata = { title: "Services", description: "Performance marketing, social media management, website development and branding from Kavreo." };
export default function Page() {
  return (<><PageHeader title="Services" text="Marketing, content, websites and branding, planned together." /><Services full /><Process /><CTA /></>);
}
