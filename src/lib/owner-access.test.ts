import { describe, it, expect, vi } from "vitest";

const mocks = vi.hoisted(() => ({ roles: [] as string[], adminRead: vi.fn() }));
vi.mock("@/tanstack-unused", () => ({}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: (handler: (input: unknown) => unknown) => handler,
    };
    return builder;
  },
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.adminRead } }));
import { getOwnerAnalytics, listOwnerQuotes, updateOwnerQuote } from "./admin.functions";

const context = { userId: "test-owner", supabase: { from: () => ({ select: () => ({ eq: async () => ({ data: mocks.roles.map(role => ({ role })) }) }) }) } };
const invoke = (fn: unknown, data?: unknown) => (fn as (args: unknown) => Promise<unknown>)({ context, data });

describe("owner endpoint permission enforcement", () => {
  it("rejects direct analytics and quote requests from every non-admin role before privileged reads", async () => {
    mocks.adminRead.mockClear();
    for (const roles of [[], ["ops"], ["finance"], ["support"], ["verification"], ["staff"], ["ops", "finance", "verification"]]) {
      mocks.roles = roles;
      await expect(invoke(getOwnerAnalytics, { from: "2026-10-27", to: "2026-10-27", city: "" })).rejects.toThrow("permission");
      await expect(invoke(listOwnerQuotes)).rejects.toThrow("permission");
      await expect(invoke(updateOwnerQuote, { id: "test", status: "CLOSED" })).rejects.toThrow("permission");
    }
    expect(mocks.adminRead).not.toHaveBeenCalled();
  });
  it("authorises an admin and reads all pages instead of truncating bookings", async () => {
    mocks.roles = ["admin"];
    const records = Array.from({ length: 1001 }, (_, index) => ({ id: String(index), city: "Pune", service_slug: "hourly-driver", status: "COMPLETED", created_at: "2026-10-27T00:00:00Z", start_at: "2026-10-27T12:00:00Z", driver_id: null, estimated_fare: 500, customer_phone: "8087222736" }));
    mocks.adminRead.mockImplementation((table: string) => {
      const query = { select: () => query, order: () => query, range: async (from: number, to: number) => ({ data: table === "bookings" ? records.slice(from, to + 1) : [], error: null }) };
      return query;
    });
    const report = await invoke(getOwnerAnalytics, { from: "2026-10-27", to: "2026-10-27", city: "" }) as { kpis: { bookings: number; estimatedValue: number } };
    expect(report.kpis.bookings).toBe(1001);
    expect(report.kpis.estimatedValue).toBe(500500);
  });
  it("does not present read failures as empty business data", async () => {
    mocks.roles = ["admin"];
    mocks.adminRead.mockImplementation(() => {
      const query = { select: () => query, order: () => query, range: async () => ({ data: [], error: { message: "unavailable" } }) };
      return query;
    });
    await expect(invoke(getOwnerAnalytics, { from: "2026-10-27", to: "2026-10-27", city: "" })).rejects.toThrow("Could not load");
  });
});