export type Field = { name: string; label: string; type: "text" | "textarea" | "number" | "bool" | "list" | "url" | "color"; required?: boolean; help?: string; default?: string | boolean };
export type TableCfg = { title: string; nav: string; fields: Field[]; listCols: string[]; order: string; slug?: string };
export const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const pub: Field = { name: "published", label: "Published (visible on website)", type: "bool", default: true };
const sort: Field = { name: "sort", label: "Sort order (low first)", type: "number" };
export const adminTables: Record<string, TableCfg> = {
  services: { title: "Service", nav: "Services", order: "sort", slug: "title", listCols: ["title", "published"], fields: [
    { name: "title", label: "Title", type: "text", required: true }, { name: "slug", label: "URL slug", type: "text", help: "Leave blank to generate from title" },
    { name: "icon", label: "Icon", type: "text", required: true, default: "target", help: "target, share, code, pen or megaphone" },
    { name: "summary", label: "Short summary", type: "textarea", required: true }, { name: "intro", label: "Intro paragraph", type: "textarea", required: true },
    { name: "items", label: "Included services (one per line)", type: "list" }, { name: "accent", label: "Accent color", type: "color", default: "#A3E635" }, sort, pub ] },
  packages: { title: "Package", nav: "Packages", order: "sort", listCols: ["name", "price", "published"], fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "price", label: "Price text", type: "text", required: true, help: "e.g. Custom quote" },
    { name: "period", label: "Period", type: "text", help: "e.g. month" }, { name: "description", label: "Description", type: "textarea" },
    { name: "features", label: "Features (one per line)", type: "list" }, { name: "highlighted", label: "Highlight this package", type: "bool" }, sort, pub ] },
  projects: { title: "Project", nav: "Portfolio", order: "sort", slug: "title", listCols: ["title", "category", "is_demo", "published"], fields: [
    { name: "title", label: "Title", type: "text", required: true }, { name: "slug", label: "URL slug", type: "text" }, { name: "category", label: "Category", type: "text", required: true },
    { name: "description", label: "Short description", type: "textarea", required: true }, { name: "body", label: "Case study text", type: "textarea", help: "Blank line = new paragraph" },
    { name: "cover_url", label: "Cover image URL", type: "url", help: "Upload in Media, then paste the URL" }, { name: "accent", label: "Accent color", type: "color", default: "#7547F5" },
    { name: "is_demo", label: "This is a demo project (not a real client)", type: "bool", default: true }, sort, pub ] },
  posts: { title: "Blog post", nav: "Blog", order: "updated_at", slug: "title", listCols: ["title", "published"], fields: [
    { name: "title", label: "Title", type: "text", required: true }, { name: "slug", label: "URL slug", type: "text" }, { name: "excerpt", label: "Excerpt", type: "textarea" },
    { name: "body", label: "Body", type: "textarea", required: true, help: "Plain text. Blank line = new paragraph" }, { name: "cover_url", label: "Cover image URL", type: "url" },
    { name: "published", label: "Published", type: "bool" } ] },
  testimonials: { title: "Testimonial", nav: "Testimonials", order: "updated_at", listCols: ["name", "company", "is_placeholder", "published"], fields: [
    { name: "quote", label: "Quote", type: "textarea", required: true }, { name: "name", label: "Client name", type: "text", required: true },
    { name: "company", label: "Company", type: "text" }, { name: "project_type", label: "Project type", type: "text" },
    { name: "avatar_url", label: "Photo URL (optional)", type: "text", help: "Upload in Media and paste the URL, or use /images/people/... for the bundled avatars" },
    { name: "is_placeholder", label: "Placeholder (not a real review)", type: "bool" }, { name: "published", label: "Published", type: "bool" } ] },
  faqs: { title: "Chatbot FAQ", nav: "Chatbot FAQs", order: "sort", listCols: ["question", "published"], fields: [
    { name: "question", label: "Question", type: "text", required: true }, { name: "answer", label: "Answer", type: "textarea", required: true },
    { name: "keywords", label: "Keywords", type: "text", help: "Words that should trigger this answer, space separated" }, sort, pub ] },
};
export const leadStatusLabel = (s: string) => s.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase());
