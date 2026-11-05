import { describe, expect, it } from "vitest";
import { buildFinanceReport, parseRupees, requiredAdvance, simulatePricing } from "./finance";
import { can } from "./permissions";
describe("web ERP financial rules", () => {
  it("requires 20 percent booking amount", () => { expect(requiredAdvance(100000)).toBe(20000); });
  it("rounds mandatory advance upwards to paise", () => { expect(requiredAdvance(101)).toBe(21); });
  it("does not create a payable advance without a confirmed amount", () => { expect(() => requiredAdvance(0)).toThrow(); });
  it("parses rupees without floating point rounding", () => { expect(parseRupees("100.01")).toBe(10001); expect(() => parseRupees("100.001")).toThrow(); });
  it("counts only verified collections and refunds, never pending payments", () => {
    const r = buildFinanceReport([], [{ booking_id: "b", total_paise: 100000, status: "APPROVED" }], [{ booking_id: "b", kind: "COLLECTION", status: "VERIFIED", amount_paise: 40000, verified_at: "2026-10-29T00:00:00Z", settled_at: null }, { booking_id: "b", kind: "COLLECTION", status: "PENDING", amount_paise: 60000, verified_at: null, settled_at: null }, { booking_id: "b", kind: "REFUND", status: "VERIFIED", amount_paise: 10000, verified_at: "2026-10-29T01:00:00Z", settled_at: null }], "2026-10-29", "2026-10-29");
    expect(r.collections).toBe(40000); expect(r.refunds).toBe(10000); expect(r.quotedBalances).toBe(70000); expect(r.profit).toBeNull(); expect(r.recognisedRevenue).toBeNull();
  });
  it("finance can manage accounts while operations and support cannot", () => { expect(can(["finance"], "finance.manage")).toBe(true); expect(can(["ops", "support"], "finance.manage")).toBe(false); });
  it("simulations are explicit assumptions with contribution break-even", () => { expect(simulatePricing(100, 1000, 600, 20000)).toEqual({ contribution: 400, estimatedResult: 20000, breakEvenBookings: 50 }); expect(simulatePricing(100, 500, 600, 20000).breakEvenBookings).toBeNull(); });
});