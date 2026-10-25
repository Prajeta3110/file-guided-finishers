import { describe, expect, it } from "vitest";
import { estimateFare, touchesNight } from "./pricing";

const t = { base_amount: 500, included_hours: 4, extra_hour_amount: 100, night_charge: 200 };

describe("fare estimate", () => {
  it("within included hours is just the base fare", () => {
    expect(estimateFare(t, 4, 10).total).toBe(500);
  });
  it("adds extra hours at the extra-hour rate", () => {
    expect(estimateFare(t, 6, 10).total).toBe(700);
  });
  it("adds night charge when the trip runs past 10 pm", () => {
    expect(estimateFare(t, 4, 20).total).toBe(700);
  });
  it("night service always gets the night charge", () => {
    expect(estimateFare(t, 4, 12, true).total).toBe(700);
  });
  it("flags extra hours that have no rate instead of guessing", () => {
    const e = estimateFare({ ...t, extra_hour_amount: null }, 6, 10);
    expect(e.total).toBe(500);
    expect(e.extraUnpriced).toBe(true);
  });
  it("detects night across midnight", () => {
    expect(touchesNight(7, 4)).toBe(false);
    expect(touchesNight(5, 2)).toBe(true);
  });
});
