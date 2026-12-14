/** Put your hero background video at public/videos/hero.mp4 (and optionally hero.webm). */
export const HERO_VIDEO_DEFAULT = "/videos/hero.mp4";
export const HERO_POSTER = "/images/brand/hero-poster.jpg";

export const site = {
  name: "Kavreo",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kavreo.com",
  tagline: "Your Vision. Our Strategy. Your Growth.",
  description: "Kavreo is a digital growth partner for startups and growing businesses: performance marketing, social media, websites and branding.",
  // Defaults are shown until you set real values in Admin > Settings or in .env. Replace before launch.
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@kavreo.com",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  socials: [
    { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://instagram.com/kavreo" },
    { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "https://facebook.com/kavreo" },
    { label: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "https://linkedin.com/company/kavreo" },
  ],
};
export const nav = [
  { label: "Home", href: "/" }, { label: "Services", href: "/services" },
  { label: "Our Work", href: "/portfolio" }, { label: "Pricing", href: "/pricing" }, { label: "Blog", href: "/blog" }, { label: "About Us", href: "/about" }, { label: "Contact", href: "/contact" },
];
export const why = [
  ["Strategy first", "We set goals and a plan before any budget is spent."],
  ["Customized solutions", "No packaged templates. Each plan fits your business and audience."],
  ["Creative execution", "Ads, posts and pages that look good and have a clear job."],
  ["Transparent communication", "You know what we are doing, why, and what it costs."],
  ["Data-driven decisions", "We change what the numbers tell us to change."],
  ["Business-focused", "We measure success by leads and growth, not vanity metrics."],
  ["Continuous optimization", "Launch is the start. We keep improving every month."],
];
export const steps = [
  ["Discover", "Understand the client's business, audience and goals."],
  ["Strategize", "Develop a customized digital growth strategy."],
  ["Create", "Build creative assets, campaigns and digital experiences."],
  ["Launch", "Execute campaigns and launch digital solutions."],
  ["Optimize", "Monitor performance, analyze data and improve results."],
];
export const budgets = ["Under $500", "$500 – $1,500", "$1,500 – $5,000", "$5,000+", "Not sure yet"];
export const marquee = ["Performance Marketing", "Social Media", "Influencer Marketing", "Websites", "Branding", "Lead Generation", "Google Ads", "Meta Ads", "Reels & Content"];
/** Working-method figures (not client results) so they are factual for any agency. */
export const stats = [
  { value: 5, suffix: "", label: "Core services under one roof" },
  { value: 5, suffix: "-step", label: "Process from discovery to optimization" },
  { value: 7, suffix: "", label: "Principles behind every plan" },
  { value: 24, suffix: "h", label: "Typical first reply to enquiries" },
];
export const team = [
  { role: "Strategy Lead", note: "Turns goals into a clear growth plan.", image: "/images/people/team-strategy.svg" },
  { role: "Creative Director", note: "Owns the look, feel and messaging.", image: "/images/people/team-creative.svg" },
  { role: "Performance Marketer", note: "Runs and optimizes paid campaigns.", image: "/images/people/team-performance.svg" },
  { role: "Web Developer", note: "Builds fast, responsive websites.", image: "/images/people/team-developer.svg" },
];
