import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireIntersect } from "../setup";

let reduce = false;
vi.mock("framer-motion", async (orig) => ({ ...(await orig<typeof import("framer-motion")>()), useReducedMotion: () => reduce }));
import HeroVideo from "@/components/ui/HeroVideo";

const SRC = "/videos/hero.mp4", POSTER = "/images/brand/hero-poster.jpg";
beforeEach(() => { reduce = false; delete (navigator as unknown as { connection?: unknown }).connection; });

describe("HeroVideo: background video", () => {
  it("renders the video with the correct source and poster", () => {
    render(<HeroVideo src={SRC} poster={POSTER} />);
    const v = screen.getByTestId("hero-video") as HTMLVideoElement;
    expect(v).toHaveAttribute("src", SRC); expect(v).toHaveAttribute("poster", POSTER);
  });
  it("has every attribute browsers need to autoplay silently: autoplay, muted, loop, playsinline", () => {
    render(<HeroVideo src={SRC} poster={POSTER} />);
    const v = screen.getByTestId("hero-video") as HTMLVideoElement;
    expect(v).toHaveAttribute("autoplay"); expect(v).toHaveAttribute("loop"); expect(v).toHaveAttribute("playsinline");
    expect(v.muted).toBe(true); expect(v).toHaveAttribute("preload", "auto"); expect(v.controls).toBe(false);
  });
  it("is decorative: hidden from assistive tech", () => {
    render(<HeroVideo src={SRC} poster={POSTER} />);
    expect(screen.getByTestId("hero-media")).toHaveAttribute("aria-hidden", "true");
  });
  it("always renders the poster image underneath (section never empty)", () => {
    const { container } = render(<HeroVideo src={SRC} poster={POSTER} />);
    const img = container.querySelector("img")!; expect(img).toHaveAttribute("src", POSTER); expect(img).toHaveAttribute("alt", "");
  });
  it("fades the video in only after it has loaded", () => {
    render(<HeroVideo src={SRC} poster={POSTER} />);
    const v = screen.getByTestId("hero-video"); expect(v.className).toContain("opacity-0");
    fireEvent.loadedData(v); expect(v.className).toContain("opacity-60");
  });
  it("also reveals on canplay", () => { render(<HeroVideo src={SRC} poster={POSTER} />); const v = screen.getByTestId("hero-video"); fireEvent.canPlay(v); expect(v.className).toContain("opacity-60"); });
  it("includes a readability scrim over the video", () => {
    const { container } = render(<HeroVideo src={SRC} poster={POSTER} />);
    expect(container.querySelectorAll(".bg-gradient-to-b, .bg-gradient-to-r").length).toBe(2);
  });
});

describe("HeroVideo: failure and accessibility fallbacks", () => {
  it("removes the video if the file is missing/broken, keeping poster + mesh", () => {
    const { container } = render(<HeroVideo src="/videos/missing.mp4" poster={POSTER} />);
    fireEvent.error(screen.getByTestId("hero-video"));
    expect(screen.queryByTestId("hero-video")).toBeNull(); expect(container.querySelector("img")).toBeInTheDocument(); expect(container.querySelector(".mesh")).toBeInTheDocument();
  });
  it("does not render a video when no src is configured", () => { render(<HeroVideo src="" poster={POSTER} />); expect(screen.queryByTestId("hero-video")).toBeNull(); expect(screen.getByTestId("hero-media")).toBeInTheDocument(); });
  it("skips the video for visitors who prefer reduced motion", () => { reduce = true; render(<HeroVideo src={SRC} poster={POSTER} />); expect(screen.queryByTestId("hero-video")).toBeNull(); });
  it("skips the video when Data Saver is on", async () => {
    (navigator as unknown as { connection: unknown }).connection = { saveData: true };
    await act(async () => { render(<HeroVideo src={SRC} poster={POSTER} />); });
    expect(screen.queryByTestId("hero-video")).toBeNull();
  });
});

describe("HeroVideo: playback control", () => {
  it("plays when scrolled into view and pauses when scrolled away", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(); const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    render(<HeroVideo src={SRC} poster={POSTER} />); const v = screen.getByTestId("hero-video");
    act(() => fireIntersect(v, true)); expect(play).toHaveBeenCalledTimes(1);
    act(() => fireIntersect(v, false)); expect(pause).toHaveBeenCalledTimes(1);
    act(() => fireIntersect(v, true)); expect(play).toHaveBeenCalledTimes(2);
  });
  it("does not crash or leak an unhandled rejection when autoplay is blocked", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(new DOMException("blocked", "NotAllowedError"));
    const unhandled = vi.fn(); process.on("unhandledRejection", unhandled);
    render(<HeroVideo src={SRC} poster={POSTER} />); act(() => fireIntersect(screen.getByTestId("hero-video"), true));
    await new Promise((r) => setTimeout(r, 20)); process.off("unhandledRejection", unhandled);
    expect(unhandled).not.toHaveBeenCalled(); expect(screen.getByTestId("hero-video")).toBeInTheDocument();
  });
  it("plays directly when IntersectionObserver is unavailable", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(); const orig = globalThis.IntersectionObserver;
    // @ts-expect-error simulate old browser
    delete globalThis.IntersectionObserver; render(<HeroVideo src={SRC} poster={POSTER} />); globalThis.IntersectionObserver = orig;
    expect(play).toHaveBeenCalled();
  });
  it("accepts an external CDN video URL (Admin > Settings)", () => { render(<HeroVideo src="https://cdn.example.com/hero.webm" poster={POSTER} />); expect(screen.getByTestId("hero-video")).toHaveAttribute("src", "https://cdn.example.com/hero.webm"); });
});
