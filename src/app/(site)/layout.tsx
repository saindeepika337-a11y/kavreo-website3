import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import ChatWidget from "@/components/ui/ChatWidget";
import Track from "@/components/ui/Track";
import ScrollProgress from "@/components/ui/ScrollProgress";
import { contactInfo, getFaqs, getServices, getSettings } from "@/lib/content";
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services, faqs] = await Promise.all([getSettings(), getServices(), getFaqs()]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-lime focus:px-4 focus:py-2 focus:text-navy">Skip to content</a>
      <ScrollProgress />
      <Navbar services={services} />
      <main id="main">{children}</main>
      <Footer services={services} contact={contactInfo(settings)} />
      <ChatWidget welcome={settings.chatWelcome} faqs={faqs} services={services.map((s) => s.title)} whatsapp={settings.whatsapp} />
      <WhatsAppButton number={settings.whatsapp} />
      <Track />
    </>
  );
}
