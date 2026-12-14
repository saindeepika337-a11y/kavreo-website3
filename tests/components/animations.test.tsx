import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let reduce = false, inView = true;
vi.mock("framer-motion", async (orig) => ({ ...(await orig<typeof import("framer-motion")>()), useReducedMotion: () => reduce, useInView: () => inView }));
import Counter from "@/components/ui/Counter";
import Tilt from "@/components/ui/Tilt";
import Magnetic from "@/components/ui/Magnetic";
import Spotlight from "@/components/ui/Spotlight";
import Marquee from "@/components/ui/Marquee";
import WordReveal from "@/components/ui/WordReveal";
import ScrollProgress from "@/components/ui/ScrollProgress";
import Avatar from "@/components/ui/Avatar";
import Results from "@/components/sections/Results";
import Process from "@/components/sections/Process";
import Stats from "@/components/sections/Stats";
import { stats } from "@/data/site";

beforeEach(() => { reduce = false; inView = true; });
afterEach(() => vi.useRealTimers());

describe("Counter", () => {
  it("counts up from 0 to the target when in view", () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
    render(<Counter value={24} suffix="h" duration={1} />);
    expect(screen.getByTestId("counter")).toHaveTextContent("0h");
    act(() => { vi.advanceTimersByTime(500); }); const mid = parseInt(screen.getByTestId("counter").textContent!);
    expect(mid).toBeGreaterThan(0); expect(mid).toBeLessThan(24);
    act(() => { vi.advanceTimersByTime(1000); }); expect(screen.getByTestId("counter")).toHaveTextContent("24h");
  });
  it("stays at 0 until scrolled into view", () => { inView = false; vi.useFakeTimers({ toFake: ["requestAnimationFrame", "performance"] }); render(<Counter value={9} />); act(() => { vi.advanceTimersByTime(3000); }); expect(screen.getByTestId("counter")).toHaveTextContent("0"); });
  it("shows the final value immediately for reduced motion", () => { reduce = true; render(<Counter value={7} suffix="x" />); expect(screen.getByTestId("counter")).toHaveTextContent("7x"); });
  it("exposes the final value to screen readers", () => { render(<Counter value={5} suffix="-step" />); expect(screen.getByTestId("counter")).toHaveAttribute("aria-label", "5-step"); });
});

describe("Stats section", () => { it("renders every stat with its label", () => { render(<Stats />); for (const s of stats) expect(screen.getByText(s.label)).toBeInTheDocument(); expect(screen.getAllByTestId("counter")).toHaveLength(stats.length); }); });

describe("Tilt", () => {
  const rect = { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON() {} } as DOMRect;
  it("tilts toward the cursor and resets on leave", () => {
    render(<Tilt><p>card</p></Tilt>); const el = screen.getByTestId("tilt"); vi.spyOn(el, "getBoundingClientRect").mockReturnValue(rect);
    fireEvent.mouseMove(el, { clientX: 200, clientY: 0 }); expect(el.style.transform).toContain("perspective"); expect(el.style.transform).toMatch(/rotateY\(8deg\)/); expect(el.style.transform).toMatch(/rotateX\(8deg\)/);
    expect(el.style.getPropertyValue("--mx")).toBe("100%"); fireEvent.mouseLeave(el); expect(el.style.transform).toBe("");
  });
  it("does nothing for reduced motion", () => { reduce = true; render(<Tilt>x</Tilt>); const el = screen.getByTestId("tilt"); vi.spyOn(el, "getBoundingClientRect").mockReturnValue(rect); fireEvent.mouseMove(el, { clientX: 50, clientY: 50 }); expect(el.style.transform).toBe(""); });
  it("renders its children", () => { render(<Tilt><button>inside</button></Tilt>); expect(screen.getByRole("button", { name: "inside" })).toBeInTheDocument(); });
});

describe("Magnetic", () => {
  it("pulls toward the cursor, then releases", () => {
    render(<Magnetic strength={0.5}><a href="/x">go</a></Magnetic>); const el = screen.getByTestId("magnetic");
    vi.spyOn(el, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON() {} } as DOMRect);
    fireEvent.mouseMove(el, { clientX: 100, clientY: 50 }); expect(el.style.transform).toBe("translate(25px, 0px)"); fireEvent.mouseLeave(el); expect(el.style.transform).toBe("");
  });
  it("disabled for reduced motion", () => { reduce = true; render(<Magnetic>x</Magnetic>); fireEvent.mouseMove(screen.getByTestId("magnetic"), { clientX: 10, clientY: 10 }); expect(screen.getByTestId("magnetic").style.transform).toBe(""); });
});

describe("Spotlight", () => { it("sets cursor CSS variables", () => { render(<Spotlight>x</Spotlight>); const el = screen.getByTestId("spotlight"); vi.spyOn(el, "getBoundingClientRect").mockReturnValue({ left: 10, top: 20, width: 1, height: 1, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} } as DOMRect); fireEvent.mouseMove(el, { clientX: 110, clientY: 70 }); expect(el.style.getPropertyValue("--sx")).toBe("100px"); expect(el.style.getPropertyValue("--sy")).toBe("50px"); }); });

describe("Marquee", () => {
  it("shows every service once to assistive tech and duplicates the row for a seamless loop", () => {
    render(<Marquee items={["Ads", "Web", "Brand"]} />);
    expect(screen.getByRole("region", { name: "Our services" })).toBeInTheDocument(); expect(screen.getAllByText("Ads")).toHaveLength(2);
    expect(document.querySelectorAll('ul[aria-hidden="true"]')).toHaveLength(1); expect(screen.getByTestId("marquee").querySelector(".marquee-track")).toBeInTheDocument();
  });
});

describe("WordReveal", () => {
  it("exposes the full sentence as the accessible name and splits visual words", () => {
    render(<WordReveal text="Five ways we help" className="x" />); const h = screen.getByRole("heading", { level: 2 }); expect(h).toHaveAttribute("aria-label", "Five ways we help"); expect(h.querySelectorAll("span[aria-hidden]")).toHaveLength(4);
  });
  it("supports h1 and ids", () => { render(<WordReveal text="Hi there" as="h1" id="x" />); expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("id", "x"); });
});

describe("ScrollProgress", () => { it("renders a decorative progress bar", () => { render(<ScrollProgress />); expect(screen.getByTestId("scroll-progress")).toHaveAttribute("aria-hidden", "true"); }); });

describe("Avatar", () => {
  it("shows the portrait with descriptive alt", () => { render(<Avatar name="Priya Nair" src="/images/people/priya.svg" />); expect(screen.getByAltText("Portrait of Priya Nair")).toBeInTheDocument(); });
  it("falls back to initials with no image", () => { render(<Avatar name="Daniel Okafor" />); expect(screen.getByText("DO")).toBeInTheDocument(); });
});

describe("Results & Process", () => {
  it("Results renders 5 tracked metrics with widths set", () => { render(<Results />); expect(screen.getAllByTestId("metric-bar")).toHaveLength(5); expect(screen.getByText("Illustrative dashboard")).toBeInTheDocument(); });
  it("Results bars are full-width immediately for reduced motion", () => { reduce = true; render(<Results />); expect((screen.getAllByTestId("metric-bar")[0] as HTMLElement).style.width).toBe("72%"); });
  it("Process lists the 5 steps in order with numbers", () => { render(<Process />); const items = screen.getAllByRole("listitem"); expect(items).toHaveLength(5); ["Discover", "Strategize", "Create", "Launch", "Optimize"].forEach((s, i) => expect(items[i]).toHaveTextContent(s)); });
});
