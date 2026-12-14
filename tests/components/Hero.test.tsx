import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
let reduce = false;
vi.mock("framer-motion", async (orig) => ({ ...(await orig<typeof import("framer-motion")>()), useReducedMotion: () => reduce }));
import Hero from "@/components/sections/Hero";
beforeEach(() => { reduce = false; });

describe("Hero section", () => {
  it("shows the brand headline as a single h1", () => {
    render(<Hero />);
    const h1 = screen.getByRole("heading", { level: 1 }); expect(h1).toHaveTextContent("Your Vision."); expect(h1).toHaveTextContent("Our Strategy."); expect(h1).toHaveTextContent("Your Growth.");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
  it("uses the default hero video path when none is passed", () => { render(<Hero />); expect(screen.getByTestId("hero-video")).toHaveAttribute("src", "/videos/hero.mp4"); });
  it("uses the video URL given from Admin > Settings", () => { render(<Hero videoUrl="/videos/custom.mp4" />); expect(screen.getByTestId("hero-video")).toHaveAttribute("src", "/videos/custom.mp4"); });
  it("keeps all content readable and the video decorative with reduced motion", () => {
    reduce = true; render(<Hero />); expect(screen.queryByTestId("hero-video")).toBeNull(); expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument(); expect(screen.getByTestId("hero-media")).toBeInTheDocument();
  });
  it("has working calls to action", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: /Let.s Grow Together/ })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /Explore Our Work/ })).toHaveAttribute("href", "/portfolio");
  });
  it("labels the dashboard graphic as an illustration, not real data", () => { render(<Hero />); expect(screen.getByRole("img", { name: /illustrative growth dashboard/i })).toBeInTheDocument(); expect(screen.getByText("Illustration")).toBeInTheDocument(); });
  it("scroll cue targets an element that exists on the home page (#marquee)", async () => {
    const { default: Marquee } = await import("@/components/ui/Marquee");
    render(<><Hero /><Marquee items={["A", "B"]} /></>);
    const href = screen.getByRole("link", { name: /scroll down/i }).getAttribute("href")!; expect(document.querySelector(href)).not.toBeNull();
  });
});
