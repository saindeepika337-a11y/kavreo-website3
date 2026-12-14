import { hasSupabase, supabasePublic } from "@/lib/supabase/public";
import { site, HERO_VIDEO_DEFAULT } from "@/data/site";
import seed from "@/data/seed.json";
import type { Faq, Pkg, Post, Project, Service, Settings, Testimonial } from "@/types";

type Query = { eq: (c: string, v: unknown) => Query; order: (c: string, o?: { ascending: boolean }) => Query };

// Public content is read from Supabase (published rows only, enforced by RLS).
// The bundled seed content is used when Supabase is not configured, unreachable, or the table is
// still empty, so a section on the public site is never blank.
export async function rows<T>(table: string, fallback: T[], shape?: (q: Query) => Query): Promise<T[]> {
  if (!hasSupabase) return fallback;
  try {
    let q = supabasePublic().from(table).select("*") as unknown as Query;
    if (shape) q = shape(q);
    const { data, error } = (await (q as unknown as Promise<{ data: T[] | null; error: unknown }>));
    return error || !data || data.length === 0 ? fallback : data;
  } catch { return fallback; }
}
const pub = (b: Query) => b.eq("published", true).order("sort");
export const getServices = () => rows<Service>("services", seed.services as Service[], pub);
export const getPackages = () => rows<Pkg>("packages", seed.packages as Pkg[], pub);
export const getProjects = () => rows<Project>("projects", seed.projects as Project[], pub);
export const getFaqs = () => rows<Faq>("faqs", seed.faqs as Faq[], pub);
export const getPosts = () => rows<Post>("posts", seed.posts as Post[], (b) => b.eq("published", true).order("published_at", { ascending: false }));
export const getTestimonials = () => rows<Testimonial>("testimonials", seed.testimonials as Testimonial[], (b) => b.eq("published", true));
export const getService = async (slug: string) => (await getServices()).find((s) => s.slug === slug) ?? null;
export const getProject = async (slug: string) => (await getProjects()).find((s) => s.slug === slug) ?? null;
export const getPost = async (slug: string) => (await getPosts()).find((s) => s.slug === slug) ?? null;
/** Cover image for a service: explicit image first, otherwise the generated illustration for its slug. */
export const serviceImage = (s: Pick<Service, "slug" | "image">) => s.image || `/images/services/${s.slug}.svg`;

export async function getSettings(): Promise<Settings> {
  const base: Settings = {
    whatsapp: site.whatsapp, email: site.email, instagram: site.socials[0].href, facebook: site.socials[1].href, linkedin: site.socials[2].href,
    heroVideo: HERO_VIDEO_DEFAULT, chatWelcome: "Hi! I'm the Kavreo assistant (an automated bot, not a person). How can I help?",
  };
  if (!hasSupabase) return base;
  try {
    const { data } = await supabasePublic().from("settings").select("key,value");
    const m: Record<string, unknown> = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
    const s = (k: string, d: string) => (typeof m[k] === "string" && (m[k] as string).trim() ? (m[k] as string) : d);
    return { whatsapp: s("whatsapp", base.whatsapp), email: s("email", base.email), instagram: s("instagram", base.instagram), facebook: s("facebook", base.facebook), linkedin: s("linkedin", base.linkedin), heroVideo: s("hero_video_url", HERO_VIDEO_DEFAULT), chatWelcome: s("chat_welcome", base.chatWelcome) };
  } catch { return base; }
}
export const contactInfo = (s: Settings) => ({ email: s.email, whatsapp: s.whatsapp, socials: [{ label: "Instagram", href: s.instagram }, { label: "Facebook", href: s.facebook }, { label: "LinkedIn", href: s.linkedin }] });
