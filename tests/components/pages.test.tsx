import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import seed from "@/data/seed.json";
vi.mock("next/navigation", async () => ({ usePathname: () => "/", notFound: () => { throw new Error("NEXT_NOT_FOUND"); } }));

import Home from "@/app/(site)/page";
import AboutPage from "@/app/(site)/about/page";
import ServicesPage from "@/app/(site)/services/page";
import ServicePage from "@/app/(site)/services/[slug]/page";
import PortfolioPage from "@/app/(site)/portfolio/page";
import ProjectPage from "@/app/(site)/portfolio/[slug]/page";
import PricingPage from "@/app/(site)/pricing/page";
import BlogPage from "@/app/(site)/blog/page";
import PostPage from "@/app/(site)/blog/[slug]/page";
import ContactPage from "@/app/(site)/contact/page";
import PrivacyPage from "@/app/(site)/privacy/page";
import TermsPage from "@/app/(site)/terms/page";
import NotFound from "@/app/(site)/not-found";
import Services from "@/components/sections/Services";
import Portfolio from "@/components/sections/Portfolio";
import Testimonials from "@/components/sections/Testimonials";

import { resolve } from "../resolve";
const r = async (node: Promise<React.ReactElement | null> | React.ReactElement | null) => render((await resolve(node)) as React.ReactElement);

describe("Home page", () => {
  it("contains every section, in order, with the hero video first", async () => {
    await r(Home());
    expect(screen.getByTestId("hero-video")).toHaveAttribute("src", "/videos/hero.mp4");
    const heads = screen.getAllByRole("heading").map((h) => h.getAttribute("aria-label") ?? h.textContent ?? "");
    const order = ["Your Vision.", "Five ways we help you grow", "Marketing that answers to your business goals", "Our work", "From first call to steady growth", "What we track for you", "Client feedback", "Ready to grow your business online?"];
    let last = -1; for (const o of order) { const i = heads.findIndex((h) => h.includes(o)); expect(i, o).toBeGreaterThan(last); last = i; }
    expect(screen.getByTestId("marquee")).toBeInTheDocument(); expect(screen.getAllByTestId("counter").length).toBe(4);
  });
  it("has exactly one h1", async () => { await r(Home()); expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1); });
  it("every image has alt text", async () => { const { container } = await r(Home()); const imgs = [...container.querySelectorAll("img")]; expect(imgs.length).toBeGreaterThan(10); for (const i of imgs) expect(i.hasAttribute("alt"), i.outerHTML.slice(0, 80)).toBe(true); });
});

describe("Services section", () => {
  it("says 'Five ways' matching the 5 services, each linking to its page with an illustration", async () => {
    await r(Services({}));
    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("aria-label", "Five ways we help you grow");
    for (const s of seed.services) { const a = screen.getByRole("link", { name: new RegExp(s.title) }); expect(a).toHaveAttribute("href", `/services/${s.slug}`); expect(within(a).getByAltText(`${s.title} illustration`)).toBeInTheDocument(); }
  });
  it("shows 4 chips per service on home and all items when full", async () => { const a = await r(Services({})); expect(a.container.querySelectorAll("ul li").length).toBe(4 + 4 + 4 + 4 + 4); a.unmount(); const b = await r(Services({ full: true })); expect(b.container.querySelectorAll("ul li").length).toBe(seed.services.reduce((n, s) => n + s.items.length, 0)); });
});

describe("Portfolio section", () => {
  it("shows 5 projects each with an image, category, title and link", async () => {
    const { container } = await r(Portfolio({}));
    expect(container.querySelectorAll("article")).toHaveLength(5);
    for (const p of seed.projects) { expect(screen.getByAltText(`${p.title} preview`)).toBeInTheDocument(); expect(screen.getByRole("link", { name: new RegExp(p.title.split(":")[0]) })).toHaveAttribute("href", `/portfolio/${p.slug}`); }
    expect(screen.queryByText(/Demo project/i)).toBeNull(); expect(screen.getAllByText("Showcase")).toHaveLength(5);
  });
  it("uses 'View case study' wording on the detailed list", async () => { await r(Portfolio({ detailed: true })); expect(screen.getAllByText(/View case study/)).toHaveLength(5); });
});

describe("Testimonials section", () => { it("renders the slider with a sample-feedback footnote", async () => { await r(Testimonials()); expect(screen.getByTestId("testimonial-slider")).toBeInTheDocument(); expect(screen.getByText("Sample feedback shown for preview.")).toBeInTheDocument(); }); });

describe("Service detail page", () => {
  it.each(seed.services.map((s) => [s.slug, s.title, s.items]) as [string, string, string[]][])("%s renders title, illustration, all items and other services", async (slug, title, items) => {
    await r(ServicePage({ params: { slug } }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title); expect(screen.getByAltText(`${title} illustration`)).toBeInTheDocument();
    for (const it of items) expect(screen.getByText(it)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: new RegExp(`Talk about ${title}`) })).toHaveAttribute("href", "/contact"); expect(screen.getAllByRole("link", { name: /./ }).filter((l) => l.getAttribute("href")?.startsWith("/services/")).length).toBe(4);
  });
  it("404s for an unknown slug", async () => { await expect(ServicePage({ params: { slug: "nope" } })).rejects.toThrow("NEXT_NOT_FOUND"); });
});

describe("Project (case study) page", () => {
  it.each(seed.projects.map((p) => [p.slug, p.title]))("%s renders cover, labelled sections and next link", async (slug, title) => {
    await r(ProjectPage({ params: { slug } })); expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title); expect(screen.getByAltText(`${title} preview`)).toBeInTheDocument();
    for (const l of ["The brief:", "Our approach:", "The outcome:"]) expect(screen.getByText(l)).toBeInTheDocument(); expect(screen.getByText(/^Next project:/)).toBeInTheDocument(); expect(screen.getByRole("link", { name: /Start a similar project/ })).toHaveAttribute("href", "/contact");
  });
  it("404s for an unknown slug", async () => { await expect(ProjectPage({ params: { slug: "nope" } })).rejects.toThrow("NEXT_NOT_FOUND"); });
});

describe("Blog", () => {
  it("lists 3 posts as cards with cover, date and excerpt, newest first as given", async () => {
    await r(BlogPage()); for (const p of seed.posts) { expect(screen.getByRole("link", { name: new RegExp(p.title.slice(0, 20)) })).toHaveAttribute("href", `/blog/${p.slug}`); expect(screen.getByAltText(`Cover for ${p.title}`)).toBeInTheDocument(); }
    expect(screen.getAllByText(/Read article/)).toHaveLength(3); expect(screen.getByText("18 November 2026")).toBeInTheDocument();
  });
  it.each(seed.posts.map((p) => [p.slug, p.title]))("post %s renders body paragraphs and related posts", async (slug, title) => { await r(PostPage({ params: { slug } })); expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title); expect(screen.getAllByText(/./, { selector: "article p" }).length).toBeGreaterThanOrEqual(5); expect(screen.getByText("Keep reading")).toBeInTheDocument(); });
  it("404s for an unknown post", async () => { await expect(PostPage({ params: { slug: "nope" } })).rejects.toThrow("NEXT_NOT_FOUND"); });
});

describe("Pricing page", () => {
  it("shows 3 priced packages, one 'Most popular', quotes CTA and an FAQ accordion", async () => {
    await r(PricingPage()); for (const p of seed.packages) expect(screen.getByRole("heading", { name: p.name })).toBeInTheDocument();
    expect(screen.getByText("From $1,200")).toBeInTheDocument(); expect(screen.getAllByText("Most popular")).toHaveLength(1); expect(screen.getAllByRole("link", { name: /Get a quote/ })).toHaveLength(3);
    expect(document.querySelectorAll("details")).toHaveLength(seed.faqs.length); expect(screen.getByText(/Prices are starting points/)).toBeInTheDocument();
  });
});

describe("About / Services / Portfolio / Contact / legal / 404 pages", () => {
  it("About shows the founder story, stats, 4 team cards and principles", async () => {
    await r(AboutPage()); expect(screen.getByText(/Too many small businesses pay for activity/)).toBeInTheDocument(); expect(screen.queryByText(/Placeholder/i)).toBeNull();
    for (const role of ["Strategy Lead", "Creative Director", "Performance Marketer", "Web Developer"]) expect(screen.getByRole("heading", { name: role })).toBeInTheDocument(); expect(screen.getAllByTestId("counter")).toHaveLength(4); expect(screen.getByAltText(/team workspace/)).toBeInTheDocument();
  });
  it("Services page includes the process", async () => { await r(ServicesPage()); expect(screen.getByText("From first call to steady growth")).toBeInTheDocument(); expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Services"); });
  it("Portfolio page lists all projects with a CTA", async () => { await r(PortfolioPage()); expect(screen.getAllByRole("article")).toHaveLength(5); expect(screen.getByText("Ready to grow your business online?")).toBeInTheDocument(); });
  it("Contact page renders the form and default email", async () => { await r(ContactPage()); expect(screen.getByRole("button", { name: "Get in Touch" })).toBeInTheDocument(); expect(screen.getByRole("link", { name: /@/ })).toHaveAttribute("href", expect.stringContaining("mailto:")); });
  it.each([["Privacy", PrivacyPage, /Your rights/], ["Terms", TermsPage, /Liability/]] as const)("%s page has real content, not a placeholder", (_n, Page, text) => { render(<Page />); expect(screen.getByRole("heading", { name: text })).toBeInTheDocument(); expect(screen.queryByText(/Placeholder page/i)).toBeNull(); expect(document.body.textContent!.length).toBeGreaterThan(1200); });
  it("custom 404 offers a way home", () => { render(<NotFound />); expect(screen.getByText("404")).toBeInTheDocument(); expect(screen.getByRole("link", { name: /Back to home/ })).toHaveAttribute("href", "/"); });
});
