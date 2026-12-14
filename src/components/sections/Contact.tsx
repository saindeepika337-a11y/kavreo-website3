"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Clock, Mail, MessageCircle } from "lucide-react";
import { budgets } from "@/data/site";

type F = { website?: string; name: string; business: string; email: string; phone: string; service: string; budget: string; message: string };
const field = "w-full rounded-xl border border-white/15 bg-navy-800 px-4 py-3 text-paper placeholder:text-paper/40 focus:border-lime";
type Props = { serviceNames: string[]; contact: { email: string; whatsapp: string; socials: { label: string; href: string }[] } };
export default function Contact({ serviceNames, contact }: Props) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<F>();
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  const onSubmit = async (d: F) => {
    setState("idle");
    try { const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }); if (!r.ok) { const j = await r.json().catch(() => ({})); setMsg(j.error ?? ""); throw new Error(); } setState("ok"); reset(); } catch { setState("err"); }
  };
  const err = (m?: string) => m && <p role="alert" className="mt-1 text-sm text-red-400">{m}</p>;
  const wa = contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}` : "";
  return (
    <section className="py-20" aria-labelledby="contact-h">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h1 id="contact-h" className="h-display text-4xl sm:text-5xl">Let&rsquo;s Build Something That Grows.</h1>
          <p className="mt-5 max-w-md text-paper/70">Have a business idea or looking to grow your brand online? Let&rsquo;s talk about your next digital move.</p>
          <ul className="mt-8 space-y-3 text-paper/80">
            {contact.email && <li><a className="inline-flex items-center gap-2 hover:text-lime" href={`mailto:${contact.email}`}><Mail aria-hidden className="h-5 w-5" />{contact.email}</a></li>}
            {wa && <li><a className="inline-flex items-center gap-2 hover:text-lime" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden className="h-5 w-5" />Chat on WhatsApp</a></li>}
            <li className="inline-flex items-center gap-2 text-sm text-paper/60"><Clock aria-hidden className="h-5 w-5" />We reply within one business day</li>
            {contact.socials.filter((s) => s.href).map((s) => <li key={s.label}><a className="hover:text-lime" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
          </ul>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 rounded-3xl border border-white/10 bg-navy-700 p-6 sm:grid-cols-2 sm:p-8">
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register("website")} />
          <div><label htmlFor="name" className="mb-1 block text-sm">Full name</label><input id="name" className={field} autoComplete="name" {...register("name", { required: "Enter your full name", minLength: { value: 2, message: "Name is too short" } })} />{err(errors.name?.message)}</div>
          <div><label htmlFor="business" className="mb-1 block text-sm">Business name</label><input id="business" className={field} autoComplete="organization" {...register("business", { required: "Enter your business name" })} />{err(errors.business?.message)}</div>
          <div><label htmlFor="email" className="mb-1 block text-sm">Email address</label><input id="email" type="email" className={field} autoComplete="email" {...register("email", { required: "Enter your email", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" } })} />{err(errors.email?.message)}</div>
          <div><label htmlFor="phone" className="mb-1 block text-sm">Phone number</label><input id="phone" type="tel" className={field} autoComplete="tel" {...register("phone", { required: "Enter your phone number", pattern: { value: /^[+\d][\d\s()-]{6,}$/, message: "Enter a valid phone number" } })} />{err(errors.phone?.message)}</div>
          <div><label htmlFor="service" className="mb-1 block text-sm">Service required</label><select id="service" className={field} defaultValue="" {...register("service", { required: "Choose a service" })}><option value="" disabled>Select a service</option>{serviceNames.map((s) => <option key={s}>{s}</option>)}<option>Not sure yet</option></select>{err(errors.service?.message)}</div>
          <div><label htmlFor="budget" className="mb-1 block text-sm">Project budget</label><select id="budget" className={field} defaultValue="" {...register("budget", { required: "Choose a budget range" })}><option value="" disabled>Select a range</option>{budgets.map((b) => <option key={b}>{b}</option>)}</select>{err(errors.budget?.message)}</div>
          <div className="sm:col-span-2"><label htmlFor="message" className="mb-1 block text-sm">Message</label><textarea id="message" rows={5} className={field} {...register("message", { required: "Tell us a little about your project", minLength: { value: 10, message: "Please write at least 10 characters" } })} />{err(errors.message?.message)}</div>
          <div className="sm:col-span-2">
            <button disabled={isSubmitting} className="min-h-12 rounded-full bg-lime px-8 py-3 font-semibold text-navy transition-colors hover:bg-white disabled:opacity-60">{isSubmitting ? "Sending…" : "Get in Touch"}</button>
            <div aria-live="polite" className="mt-4 text-sm">
              {state === "ok" && <p className="text-lime">Thanks. We have your message and will reply soon.</p>}
              {state === "err" && <p className="text-red-400">{msg || "Your message was not sent. Please try again."}{contact.email && <> You can also email us at <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a>.</>}</p>}
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
