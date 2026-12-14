import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
afterEach(() => { cleanup(); vi.useRealTimers(); });

// jsdom lacks these browser APIs
if (typeof window !== "undefined") {
  window.matchMedia = window.matchMedia || ((q: string) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }) as MediaQueryList);
  Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || (() => {});
  HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
}

// Controllable IntersectionObserver double (tests call `io.fire(el, true|false)`)
type IOCb = (entries: Partial<IntersectionObserverEntry>[]) => void;
export const ioRegistry: { el: Element; cb: IOCb }[] = [];
class MockIO { cb: IOCb; constructor(cb: IOCb) { this.cb = cb; } observe(el: Element) { ioRegistry.push({ el, cb: this.cb }); } unobserve() {} disconnect() { for (let i = ioRegistry.length - 1; i >= 0; i--) if (ioRegistry[i].cb === this.cb) ioRegistry.splice(i, 1); } takeRecords() { return []; } root = null; rootMargin = ""; thresholds = []; }
if (typeof window !== "undefined") { (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = MockIO; (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = MockIO; }
export const fireIntersect = (el: Element, isIntersecting: boolean) => ioRegistry.filter((r) => r.el === el).forEach((r) => r.cb([{ isIntersecting, target: el }]));
