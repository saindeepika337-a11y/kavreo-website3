import type { Metadata } from "next";
import Contact from "@/components/sections/Contact";
import { contactInfo, getServices, getSettings } from "@/lib/content";
export const metadata: Metadata = { title: "Contact Us", description: "Tell Kavreo about your project and get a reply." };
export default async function Page() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  return <div className="pt-28"><Contact serviceNames={[...services.map((s) => s.title), "Not sure yet"]} contact={contactInfo(settings)} /></div>;
}
