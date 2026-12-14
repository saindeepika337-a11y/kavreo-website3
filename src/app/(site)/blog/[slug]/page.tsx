import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/ui/PageHeader";
import { getPost, getPosts } from "@/lib/content";
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getPost(params.slug); return p ? { title: p.title, description: p.excerpt ?? undefined, openGraph: { title: p.title, type: "article" } } : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const [p, all] = await Promise.all([getPost(params.slug), getPosts()]); if (!p) notFound();
  const more = all.filter((x) => x.slug !== p.slug).slice(0, 2);
  return (<>
    <PageHeader title={p.title} text={p.excerpt ?? ""} />
    <article className="container-x max-w-3xl pb-16">
      {p.published_at && <p className="mb-6 text-sm text-paper/50">{new Date(p.published_at).toLocaleDateString("en-GB", { dateStyle: "long" })}</p>}
      {p.cover_url && <div className="relative mb-10 aspect-video overflow-hidden rounded-3xl border border-white/10"><Image src={p.cover_url} alt={`Cover for ${p.title}`} fill sizes="(min-width:768px) 768px, 100vw" className="object-cover" priority /></div>}
      <div className="space-y-6 text-lg leading-relaxed text-paper/80">{p.body.split(/\n{2,}/).filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}</div>
    </article>
    {more.length > 0 && <section className="container-x max-w-3xl pb-24" aria-labelledby="more-posts"><h2 id="more-posts" className="font-display text-2xl font-semibold">Keep reading</h2>
      <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">{more.map((m) => <li key={m.slug}><Link href={`/blog/${m.slug}`} className="block py-5 font-semibold hover:text-lime">{m.title} →</Link></li>)}</ul></section>}
  </>);
}
