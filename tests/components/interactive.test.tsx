import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import seed from "@/data/seed.json";

let reduce = false; let pathname = "/";
vi.mock("framer-motion", async (orig) => ({ ...(await orig<typeof import("framer-motion")>()), useReducedMotion: () => reduce }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
import TestimonialSlider from "@/components/ui/TestimonialSlider";
import Contact from "@/components/sections/Contact";
import ChatWidget from "@/components/ui/ChatWidget";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import Track from "@/components/ui/Track";
import type { Service, Testimonial } from "@/types";

const services = seed.services as Service[];
const testimonials = seed.testimonials as Testimonial[];
beforeEach(() => { reduce = false; pathname = "/"; vi.unstubAllGlobals(); });

describe("TestimonialSlider", () => {
  it("shows the first testimonial with name, company and avatar", () => {
    render(<TestimonialSlider items={testimonials} />);
    expect(screen.getByText(new RegExp(testimonials[0].quote.slice(0, 30)))).toBeInTheDocument();
    expect(screen.getAllByText("Priya Nair").length).toBeGreaterThan(0); expect(screen.getByText(/Studio Hearth · Google Ads/)).toBeInTheDocument();
    expect(screen.getAllByAltText("Portrait of Priya Nair").length).toBeGreaterThan(0);
  });
  it("next / previous buttons move through items and wrap around", async () => {
    render(<TestimonialSlider items={testimonials} />);
    fireEvent.click(screen.getByLabelText("Next testimonial")); expect(await screen.findByText(/new website is quicker/, {}, { timeout: 2000 })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Previous testimonial")); expect(await screen.findByText(/explained every number/, {}, { timeout: 2000 })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Previous testimonial")); expect(await screen.findByText(/brand kit gave us/, {}, { timeout: 2000 })).toBeInTheDocument();
  });
  it("avatar tabs select a testimonial and mark it selected", async () => {
    render(<TestimonialSlider items={testimonials} />);
    const tab = screen.getByRole("tab", { name: "Show feedback from Amara Bello" }); fireEvent.click(tab);
    expect(await screen.findByText(/Instagram went from random/, {}, { timeout: 2000 })).toBeInTheDocument(); expect(tab).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("tab")).toHaveLength(4);
  });
  it("auto-advances", async () => { render(<TestimonialSlider items={testimonials} interval={150} />); expect(await screen.findByText(/new website is quicker/, {}, { timeout: 2500 })).toBeInTheDocument(); });
  it("pauses auto-advance while hovered", async () => {
    render(<TestimonialSlider items={testimonials} interval={150} />); fireEvent.mouseEnter(screen.getByTestId("testimonial-slider"));
    await new Promise((r) => setTimeout(r, 700)); expect(screen.getByText(/explained every number/)).toBeInTheDocument(); expect(screen.queryByText(/new website is quicker/)).toBeNull();
  });
  it("does not auto-advance for reduced motion", async () => { reduce = true; render(<TestimonialSlider items={testimonials} interval={100} />); await new Promise((r) => setTimeout(r, 500)); expect(screen.getByText(/explained every number/)).toBeInTheDocument(); });
  it("works with a single testimonial and no photo (initials)", () => { render(<TestimonialSlider items={[{ quote: "Great work overall, would hire again.", name: "Solo Client", company: null, project_type: null, is_placeholder: false }]} />); expect(screen.getAllByText("SC").length).toBeGreaterThan(0); });
});

describe("Contact form", () => {
  const props = { serviceNames: [...services.map((s) => s.title), "Not sure yet"], contact: { email: "hello@kavreo.com", whatsapp: "", socials: [{ label: "Instagram", href: "https://instagram.com/kavreo" }, { label: "Facebook", href: "" }] } };
  const fill = async (u: ReturnType<typeof userEvent.setup>) => {
    await u.type(screen.getByLabelText("Full name"), "Jane Doe"); await u.type(screen.getByLabelText("Business name"), "Acme Ltd"); await u.type(screen.getByLabelText("Email address"), "jane@acme.com");
    await u.type(screen.getByLabelText("Phone number"), "+44 7700 900123"); await u.selectOptions(screen.getByLabelText("Service required"), "Website Development");
    await u.selectOptions(screen.getByLabelText("Project budget"), "$500 – $1,500"); await u.type(screen.getByLabelText("Message"), "We need a brand new website.");
  };
  it("shows an error for every required field when submitted empty and sends nothing", async () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f); render(<Contact {...props} />); await userEvent.click(screen.getByRole("button", { name: "Get in Touch" }));
    for (const m of ["Enter your full name", "Enter your business name", "Enter your email", "Enter your phone number", "Choose a service", "Choose a budget range", "Tell us a little about your project"]) expect(await screen.findByText(m)).toBeInTheDocument();
    expect(f).not.toHaveBeenCalled();
  });
  it("validates email and phone formats and message length", async () => {
    const u = userEvent.setup(); render(<Contact {...props} />); await u.type(screen.getByLabelText("Email address"), "nope"); await u.type(screen.getByLabelText("Phone number"), "abc"); await u.type(screen.getByLabelText("Message"), "short");
    await u.click(screen.getByRole("button", { name: "Get in Touch" }));
    expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument(); expect(screen.getByText("Enter a valid phone number")).toBeInTheDocument(); expect(screen.getByText("Please write at least 10 characters")).toBeInTheDocument();
  });
  it("submits valid data as JSON to /api/contact, shows success and clears the form", async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) }); vi.stubGlobal("fetch", f); const u = userEvent.setup(); render(<Contact {...props} />); await fill(u);
    await u.click(screen.getByRole("button", { name: "Get in Touch" })); expect(await screen.findByText(/Thanks\. We have your message/)).toBeInTheDocument();
    const [url, init] = f.mock.calls[0]; expect(url).toBe("/api/contact"); expect(init.method).toBe("POST"); expect(JSON.parse(init.body)).toMatchObject({ name: "Jane Doe", business: "Acme Ltd", email: "jane@acme.com", service: "Website Development", budget: "$500 – $1,500" });
    expect(screen.getByLabelText("Full name")).toHaveValue("");
  });
  it("shows the server's error message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: "Too many requests. Please try again later." }) })); const u = userEvent.setup(); render(<Contact {...props} />); await fill(u);
    await u.click(screen.getByRole("button", { name: "Get in Touch" })); expect(await screen.findByText(/Too many requests/)).toBeInTheDocument(); expect(screen.queryByText(/Thanks\. We have your message/)).toBeNull();
  });
  it("on network failure shows a message plus an email fallback", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline"))); const u = userEvent.setup(); render(<Contact {...props} />); await fill(u);
    await u.click(screen.getByRole("button", { name: "Get in Touch" })); expect(await screen.findByText(/was not sent/)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "hello@kavreo.com" }).length).toBeGreaterThan(1);
  });
  it("disables the button while sending (no double submit)", async () => {
    let done!: (v: unknown) => void; vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise((r) => { done = r; }))); const u = userEvent.setup(); render(<Contact {...props} />); await fill(u);
    await u.click(screen.getByRole("button", { name: "Get in Touch" })); expect(await screen.findByRole("button", { name: "Sending…" })).toBeDisabled();
    await act(async () => { done({ ok: true, json: async () => ({}) }); });
  });
  it("lists all services plus 'Not sure yet' once, and all budgets", () => {
    render(<Contact {...props} />); const sel = screen.getByLabelText("Service required"); expect(within(sel).getAllByRole("option").map((o) => o.textContent)).toContain("Branding & Creative Design");
    expect(within(sel).getAllByText("Not sure yet").length).toBeGreaterThanOrEqual(1); expect(within(screen.getByLabelText("Project budget")).getAllByRole("option")).toHaveLength(6);
  });
  it("has a hidden honeypot field", () => { const { container } = render(<Contact {...props} />); const hp = container.querySelector('input[name="website"]')!; expect(hp).toHaveClass("hidden"); expect(hp).toHaveAttribute("tabindex", "-1"); });
  it("shows contact details only when set, and never developer hints", () => {
    render(<Contact {...props} />); expect(screen.getByRole("link", { name: /hello@kavreo.com/ })).toHaveAttribute("href", "mailto:hello@kavreo.com");
    expect(screen.queryByText(/WhatsApp/i)).toBeNull(); expect(screen.getByRole("link", { name: "Instagram" })).toBeInTheDocument(); expect(screen.queryByRole("link", { name: "Facebook" })).toBeNull();
    expect(document.body.textContent).not.toMatch(/NEXT_PUBLIC|set /); expect(screen.getByText(/reply within one business day/)).toBeInTheDocument();
  });
  it("builds a clean wa.me link from a formatted number", () => { render(<Contact {...props} contact={{ ...props.contact, whatsapp: "+44 (7700) 900-123" }} />); expect(screen.getByRole("link", { name: /Chat on WhatsApp/ })).toHaveAttribute("href", "https://wa.me/447700900123"); });
});

describe("ChatWidget", () => {
  const mk = (over = {}) => render(<ChatWidget welcome="Hi! I'm the Kavreo assistant." faqs={seed.faqs as never} services={services.map((s) => s.title)} whatsapp="" {...over} />);
  const open = async (u: ReturnType<typeof userEvent.setup>) => u.click(screen.getByRole("button", { name: "Open chat" }));
  const say = async (u: ReturnType<typeof userEvent.setup>, t: string) => { await u.type(screen.getByLabelText("Message"), t); await u.click(screen.getByRole("button", { name: "Send" })); };
  it("is closed initially, opens with the welcome message and closes", async () => {
    const u = userEvent.setup(); mk(); expect(screen.queryByRole("dialog")).toBeNull(); await open(u);
    expect(screen.getByRole("dialog", { name: "Kavreo assistant" })).toBeInTheDocument(); expect(screen.getByText("Hi! I'm the Kavreo assistant.")).toBeInTheDocument(); expect(screen.getByText("Automated chatbot")).toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: "Close chat panel" })); await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
  it("answers from the FAQ by keywords", async () => { const u = userEvent.setup(); mk(); await open(u); await say(u, "what is your pricing?"); expect(await screen.findByText(/Pricing depends on scope/)).toBeInTheDocument(); });
  it("answers the new FAQs (free consultation, reports)", async () => { const u = userEvent.setup(); mk(); await open(u); await say(u, "do you do a free consultation"); expect(await screen.findByText(/short introductory call/)).toBeInTheDocument(); await say(u, "will I get reports"); expect(await screen.findByText(/clear reports/)).toBeInTheDocument(); });
  it("falls back politely when it has no answer", async () => { const u = userEvent.setup(); mk(); await open(u); await say(u, "xyzzy plugh"); expect(await screen.findByText(/do not have an answer/)).toBeInTheDocument(); });
  it("'Our services' lists all five services", async () => { const u = userEvent.setup(); mk(); await open(u); await u.click(screen.getByRole("button", { name: "Our services" })); const t = (await screen.findByText(/We offer:/)).textContent!; for (const s of services) expect(t).toContain(s.title); });
  it("collects a lead step by step and posts it with the transcript", async () => {
    const f = vi.fn().mockResolvedValue({ ok: true }); vi.stubGlobal("fetch", f); const u = userEvent.setup(); mk(); await open(u);
    await u.click(screen.getByRole("button", { name: "Get a quote" })); await u.click(await screen.findByRole("button", { name: "Website Development" }));
    await say(u, "Acme Ltd"); await u.click(await screen.findByRole("button", { name: "$500 – $1,500" })); await say(u, "Jane"); await say(u, "jane@acme.com");
    expect(await screen.findByText(/Your details were sent/)).toBeInTheDocument();
    const [url, init] = f.mock.calls[0]; expect(url).toBe("/api/chat"); const body = JSON.parse(init.body);
    expect(body).toMatchObject({ service: "Website Development", business: "Acme Ltd", budget: "$500 – $1,500", name: "Jane", email: "jane@acme.com" }); expect(body.transcript.length).toBeGreaterThan(5);
  });
  it("detects a phone number as the contact method", async () => {
    const f = vi.fn().mockResolvedValue({ ok: true }); vi.stubGlobal("fetch", f); const u = userEvent.setup(); mk(); await open(u);
    await u.click(screen.getByRole("button", { name: "Get a quote" })); await u.click(await screen.findByRole("button", { name: "Branding & Creative Design" })); await say(u, "Orbit"); await u.click(await screen.findByRole("button", { name: "Under $500" })); await say(u, "Sam"); await say(u, "+44 7700 900123");
    await screen.findByText(/Your details were sent/); expect(JSON.parse(f.mock.calls[0][1].body)).toMatchObject({ phone: "+44 7700 900123" }); expect(JSON.parse(f.mock.calls[0][1].body).email).toBeUndefined();
  });
  it("rejects an invalid contact value without sending", async () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f); const u = userEvent.setup(); mk(); await open(u);
    await u.click(screen.getByRole("button", { name: "Get a quote" })); await u.click(await screen.findByRole("button", { name: "Website Development" })); await say(u, "Acme"); await u.click(await screen.findByRole("button", { name: "Not sure yet" })); await say(u, "Jo"); await say(u, "not valid");
    expect(await screen.findByText(/does not look like an email or phone/)).toBeInTheDocument(); expect(f).not.toHaveBeenCalled();
  });
  it("recovers gracefully when sending fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false })); const u = userEvent.setup(); mk(); await open(u);
    await u.click(screen.getByRole("button", { name: "Get a quote" })); await u.click(await screen.findByRole("button", { name: "Website Development" })); await say(u, "Acme"); await u.click(await screen.findByRole("button", { name: "Not sure yet" })); await say(u, "Jo"); await say(u, "jo@x.com");
    expect(await screen.findByText(/could not send that/)).toBeInTheDocument(); expect(screen.getByRole("button", { name: "Get a quote" })).toBeInTheDocument();
  });
  it("shows a WhatsApp link only when a number is configured", async () => { const u = userEvent.setup(); const { unmount } = mk(); await open(u); expect(screen.queryByText("Continue on WhatsApp")).toBeNull(); unmount(); mk({ whatsapp: "+44 7700 900123" }); await open(u); expect(screen.getByText("Continue on WhatsApp")).toHaveAttribute("href", "https://wa.me/447700900123"); });
});

describe("Navbar", () => {
  it("has all 7 main links, a CTA and a home logo link", () => {
    render(<Navbar services={services} />); const nav = screen.getByRole("navigation", { name: "Main" });
    for (const [l, h] of [["Home", "/"], ["Our Work", "/portfolio"], ["Pricing", "/pricing"], ["Blog", "/blog"], ["About Us", "/about"], ["Contact", "/contact"]]) expect(within(nav).getByRole("link", { name: l })).toHaveAttribute("href", h);
    expect(within(nav).getByRole("link", { name: /Services/ })).toHaveAttribute("href", "/services"); expect(screen.getByRole("link", { name: "Kavreo home" })).toHaveAttribute("href", "/"); expect(screen.getByRole("link", { name: /Let.s Talk/ })).toHaveAttribute("href", "/contact");
  });
  it("highlights the active page, including nested routes, and Home only on /", () => {
    pathname = "/services/website-development"; const { unmount } = render(<Navbar services={services} />); const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: /Services/ })).toHaveClass("text-lime"); expect(within(nav).getByRole("link", { name: "Home" })).not.toHaveClass("text-lime"); unmount();
    pathname = "/"; render(<Navbar services={services} />); expect(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Home" })).toHaveClass("text-lime");
  });
  it("services dropdown opens on keyboard focus, lists all services and closes on Escape", async () => {
    render(<Navbar services={services} />); const link = within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: /Services/ });
    fireEvent.focus(link); expect(link).toHaveAttribute("aria-expanded", "true"); for (const s of services) expect(await screen.findByRole("link", { name: s.title })).toHaveAttribute("href", `/services/${s.slug}`);
    fireEvent.keyDown(link, { key: "Escape" }); await waitFor(() => expect(link).toHaveAttribute("aria-expanded", "false"));
  });
  it("services dropdown opens on hover", async () => { render(<Navbar services={services} />); const link = within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: /Services/ }); fireEvent.mouseEnter(link.parentElement!); expect(await screen.findByRole("link", { name: "Performance Marketing" })).toBeInTheDocument(); });
  it("mobile menu toggles with correct aria state and shows all links", async () => {
    render(<Navbar services={services} />); const btn = screen.getByRole("button", { name: "Open menu" }); expect(btn).toHaveAttribute("aria-expanded", "false"); fireEvent.click(btn);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true"); const m = await screen.findByRole("navigation", { name: "Mobile" }); expect(within(m).getAllByRole("link")).toHaveLength(8);
    fireEvent.click(screen.getByRole("button", { name: "Close menu" })); await waitFor(() => expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull());
  });
  it("gets a solid background after scrolling", () => { render(<Navbar services={services} />); const h = screen.getByRole("banner"); expect(h.className).not.toContain("bg-navy/90"); Object.defineProperty(window, "scrollY", { value: 80, configurable: true }); fireEvent.scroll(window); expect(h.className).toContain("bg-navy/90"); Object.defineProperty(window, "scrollY", { value: 0, configurable: true }); });
});

describe("Footer, WhatsApp button, Track", () => {
  it("Footer links every page, service, legal page and contact method", () => {
    render(<Footer services={services} contact={{ email: "hello@kavreo.com", whatsapp: "447700900123", socials: [{ label: "LinkedIn", href: "https://linkedin.com/company/kavreo" }, { label: "Instagram", href: "" }] }} />);
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy"); expect(screen.getByRole("link", { name: /Terms/ })).toHaveAttribute("href", "/terms");
    for (const s of services) expect(screen.getByRole("link", { name: s.title })).toHaveAttribute("href", `/services/${s.slug}`);
    expect(screen.getByRole("link", { name: "hello@kavreo.com" })).toBeInTheDocument(); expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", "https://wa.me/447700900123"); expect(screen.getByRole("link", { name: "LinkedIn" })).toBeInTheDocument(); expect(screen.queryByRole("link", { name: "Instagram" })).toBeNull();
    expect(screen.getByRole("link", { name: /Back to top/ })).toHaveAttribute("href", "#main"); expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()} Kavreo`))).toBeInTheDocument();
  });
  it("Footer falls back to a contact-page link when no email is set", () => { render(<Footer services={services} contact={{ email: "", whatsapp: "", socials: [] }} />); expect(screen.getByRole("link", { name: "Send us a message" })).toHaveAttribute("href", "/contact"); });
  it("WhatsAppButton renders nothing without a number", () => { const { container } = render(<WhatsAppButton number="" />); expect(container).toBeEmptyDOMElement(); });
  it("WhatsAppButton links to wa.me with a prefilled message and records the click", () => {
    const beacon = vi.fn(); Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true }); render(<WhatsAppButton number="+44 7700 900123" />);
    const a = screen.getByRole("link", { name: /WhatsApp/ }); expect(a.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/447700900123\?text=/); expect(a).toHaveAttribute("rel", "noopener noreferrer"); fireEvent.click(a);
    expect(beacon).toHaveBeenCalledWith("/api/track", expect.stringContaining("whatsapp_click"));
  });
  it("Track reports a page view for the current path", () => { const beacon = vi.fn(); Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true }); pathname = "/pricing"; render(<Track />); expect(beacon).toHaveBeenCalledWith("/api/track", JSON.stringify({ type: "page_view", path: "/pricing" })); });
});
