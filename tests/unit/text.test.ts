import { describe, expect, it } from "vitest";
import { splitLabel } from "@/lib/text";
describe("splitLabel", () => {
  it("splits a short label", () => expect(splitLabel("The brief: a cafe needed a site.")).toEqual(["The brief", "a cafe needed a site."]));
  it("handles every case-study label", () => { for (const l of ["The brief", "Our approach", "What we built", "What we changed", "The outcome", "What we delivered", "What we produced"]) expect(splitLabel(`${l}: text here`)[0]).toBe(l); });
  it("leaves normal sentences alone", () => expect(splitLabel("Just a normal paragraph.")).toEqual([null, "Just a normal paragraph."]));
  it("does not treat a long sentence with a colon as a label", () => expect(splitLabel("This sentence is far too long to be a label: and has a colon")[0]).toBeNull());
});
