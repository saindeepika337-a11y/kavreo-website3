import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import { getProject, getProjects } from "@/lib/content";
import { splitLabel } from "@/lib/text";
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProject(params.slug); return p ? { title: p.title, description: p.description } : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const [p, all] = await Promise.all([getProject(params.slug), getProjects()]); if (!p) notFound();
  const i = all.findIndex((x) => x.slug === p.slug), next = all[(i + 1) % all.length];
  return (<>
    <PageHeader title={p.title} text={p.description} />
    <article className="container-x max-w-3xl pb-24">
      <p className="mb-6 text-sm text-lime">{p.category}{p.is_demo ? " · Showcase project" : ""}</p>
      {p.cover_url && <div className="relative mb-10 aspect-[4/3] overflow-hidden rounded-3xl border border-white/10"><Image src={p.cover_url} alt={`${p.title} preview`} fill sizes="(min-width:768px) 768px, 100vw" className="object-cover" priority /></div>}
      <div className="space-y-6 text-lg text-paper/80">{(p.body ?? "").split(/\n{2,}/).filter(Boolean).map((t, k) => { const [l, r] = splitLabel(t); return <p key={k}>{l && <strong className="mr-1 text-paper">{l}:</strong>}{r}</p>; })}</div>
      <div className="mt-12 flex flex-wrap items-center gap-6"><Button href="/contact">Start a similar project</Button>{next && next.slug !== p.slug && <Link href={`/portfolio/${next.slug}`} className="font-semibold text-lime underline-offset-4 hover:underline">Next project: {next.title} →</Link>}</div>
    </article>
  </>);
}
