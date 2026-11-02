import { describe, it, expect } from "vitest";
import { activeAd, type Ad } from "./ads";

const base: Ad = { slot: "home", title: "T", alt: "a", desktopImage: "https://x/y.jpg", ctaLabel: "Go", ctaUrl: "/book", sponsored: false, start: "2026-01-01", end: "2026-12-31", active: true, priority: 1 };
const now = new Date("2026-06-01");

describe("ad display rules", () => {
  it("hides slots with no campaign", () => expect(activeAd("home", now, [])).toBeNull());
  it("hides expired campaigns", () => expect(activeAd("home", now, [{ ...base, end: "2026-05-01" }])).toBeNull());
  it("hides inactive campaigns", () => expect(activeAd("home", now, [{ ...base, active: false }])).toBeNull());
  it("rejects unsafe destination links", () => expect(activeAd("home", now, [{ ...base, ctaUrl: "javascript:alert(1)" }])).toBeNull());
  it("shows the highest-priority live campaign", () => expect(activeAd("home", now, [base, { ...base, title: "Top", priority: 5 }])?.title).toBe("Top"));
});
