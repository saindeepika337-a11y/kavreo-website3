import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { nav, site } from "@/data/site";
import type { Service } from "@/types";
type Contact = { email: string; whatsapp: string; socials: { label: string; href: string }[] };
export default function Footer({ services, contact }: { services: Service[]; contact: Contact }) {
  const wa = contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}` : "";
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-navy-800">
      <div aria-hidden className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 select-none font-display text-[22vw] font-bold leading-none text-white/[0.04]">KAVREO</div>
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-4">
        <div><Logo /><p className="mt-4 max-w-xs text-sm text-paper/60">{site.description}</p></div>
        <div><h2 className="font-display font-semibold">Navigate</h2><ul className="mt-4 space-y-2 text-sm text-paper/70">{nav.map((n) => <li key={n.href}><Link className="hover:text-lime" href={n.href}>{n.label}</Link></li>)}</ul></div>
        <div><h2 className="font-display font-semibold">Services</h2><ul className="mt-4 space-y-2 text-sm text-paper/70">{services.map((s) => <li key={s.slug}><Link className="hover:text-lime" href={`/services/${s.slug}`}>{s.title}</Link></li>)}</ul></div>
        <div><h2 className="font-display font-semibold">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm text-paper/70">
            <li>{contact.email ? <a className="hover:text-lime" href={`mailto:${contact.email}`}>{contact.email}</a> : <Link className="hover:text-lime" href="/contact">Send us a message</Link>}</li>
            {wa && <li><a className="hover:text-lime" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
            {contact.socials.filter((s) => s.href).map((s) => <li key={s.label}><a className="hover:text-lime" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
          </ul></div>
      </div>
      <div className="container-x relative flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-paper/50">
        <p>&copy; {new Date().getFullYear()} Kavreo. All rights reserved.</p>
        <p className="flex flex-wrap gap-5"><a href="#main" className="hover:text-lime">Back to top ↑</a><Link href="/privacy" className="hover:text-lime">Privacy Policy</Link><Link href="/terms" className="hover:text-lime">Terms &amp; Conditions</Link></p>
      </div>
    </footer>
  );
}
