import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import Portfolio from "@/components/sections/Portfolio";
import CTA from "@/components/sections/CTA";
export const metadata: Metadata = { title: "Our Work", description: "Sample projects across websites, ad campaigns, social media and branding." };
export default function Page() {
  return (<><PageHeader title="Our Work" text="Websites, campaigns, content and brands." /><Portfolio detailed /><CTA /></>);
}
