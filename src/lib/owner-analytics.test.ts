import { describe, it, expect } from "vitest";
import { buildOwnerAnalytics, csvCell, type AnalyticsInput } from "./owner-analytics";
const now = Date.parse("2026-10-27T05:00:00Z");
const base = { city: "Pune", service_slug: "hourly-driver", created_at: "2026-10-27T00:00:00Z", start_at: "2026-10-27T10:00:00Z", driver_id: null, customer_phone: "8087222736" };
const input: AnalyticsInput = { bookings: [
  { ...base, id: "1", status: "COMPLETED", estimated_fare: 500 },
  { ...base, id: "2", status: "CANCELLED", estimated_fare: 900 },
  { ...base, id: "3", status: "REQUESTED", estimated_fare: null, customer_phone: "+91 8087222736" },
], quotes: [], drivers: [], applications: [], tariffs: [] };
const filter = { from: "2026-10-27", to: "2026-10-27", city: "pune" };
describe("owner analytics", () => {
  it("excludes cancelled fares and preserves missing estimates", () => {
    const result = buildOwnerAnalytics(input, filter, now);
    expect(result.kpis.estimatedValue).toBe(500);
    expect(result.kpis.unpriced).toBe(1);
    expect(result.kpis.averageEstimate).toBe(500);
  });
  it("groups Indian phone formats into one repeat customer", () => {
    const result = buildOwnerAnalytics(input, filter, now);
    expect(result.kpis.customers).toBe(1);
    expect(result.kpis.repeatRate).toBe(100);
  });
  it("flags only open unassigned trips due within 24 hours", () => {
    const result = buildOwnerAnalytics(input, filter, now);
    expect(result.operations.dueSoon).toBe(1);
    expect(result.actions.find(a => a.key === "urgent")?.count).toBe(1);
  });
  it("uses Indian calendar dates and an equal previous period", () => {
    const result = buildOwnerAnalytics({ ...input, bookings: [{ ...input.bookings[0], ...base, id: "4", status: "REQUESTED", estimated_fare: 200, created_at: "2026-10-26T20:00:00Z" }] }, filter, now);
    expect(result.kpis.bookings).toBe(1);
    expect(result.previousPeriod).toEqual({ from: "2026-10-26", to: "2026-10-26" });
    expect(result.trend[0]?.bookings).toBe(1);
  });
  it("has no tariff gap for active case-insensitive city rates", () => {
    const result = buildOwnerAnalytics({ ...input, tariffs: [{ city: "PUNE", service_slug: "hourly-driver", active: true }] }, filter, now);
    expect(result.actions.some(a => a.key === "rates")).toBe(false);
  });
  it("reports zero rather than invented metrics for empty records", () => {
    const result = buildOwnerAnalytics({ bookings: [], quotes: [], drivers: [], applications: [], tariffs: [] }, filter, now);
    expect(result.kpis.bookings).toBe(0);
    expect(result.kpis.averageEstimate).toBeNull();
    expect(result.actions).toEqual([]);
  });
  it("neutralises spreadsheet formulas and quotes commas", () => {
    expect(csvCell("=HYPERLINK(\"bad\")")).toBe('"\'=HYPERLINK(""bad"")"');
    expect(csvCell("Pune, India")).toBe('"Pune, India"');
  });
});