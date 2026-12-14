import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Reveal from "@/components/ui/Reveal";
import { getPosts } from "@/lib/content";
export const metadata: Metadata = { title: "Blog", description: "Marketing, branding and web insights from Kavreo." };
export default async function Page() {
  const posts = await getPosts();
  return (<>
    <PageHeader title="Blog" text="Practical ideas on growing your business online." />
    <section className="container-x pb-24">
      {posts.length === 0 ? <p className="text-paper/60">No articles yet. Check back soon.</p> : (
        <ul className="grid gap-8 md:grid-cols-3">{posts.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.07}><li className="h-full"><Link href={`/blog/${p.slug}`} className="group block h-full overflow-hidden rounded-3xl border border-white/10 bg-navy-700/40 transition-colors hover:border-lime/60">
            <div className="relative aspect-video overflow-hidden bg-navy-700">{p.cover_url && <Image src={p.cover_url} alt={`Cover for ${p.title}`} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}</div>
            <div className="p-6">
              {p.published_at && <p className="text-xs text-paper/40">{new Date(p.published_at).toLocaleDateString("en-GB", { dateStyle: "long" })}</p>}
              <h2 className="mt-2 font-display text-xl font-semibold group-hover:text-lime">{p.title}</h2>
              {p.excerpt && <p className="mt-2 text-paper/60">{p.excerpt}</p>}
              <span className="mt-4 inline-block font-semibold text-lime">Read article →</span>
            </div></Link></li></Reveal>))}</ul>)}
    </section>
  </>);
}
