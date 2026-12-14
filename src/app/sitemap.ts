import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getPosts, getProjects, getServices } from "@/lib/content";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [s, p, b] = await Promise.all([getServices(), getProjects(), getPosts()]);
  const paths = ["", "/about", "/services", "/portfolio", "/pricing", "/blog", "/contact", ...s.map((x) => `/services/${x.slug}`), ...p.map((x) => `/portfolio/${x.slug}`), ...b.map((x) => `/blog/${x.slug}`)];
  return paths.map((x) => ({ url: `${site.url}${x}`, lastModified: new Date() }));
}
