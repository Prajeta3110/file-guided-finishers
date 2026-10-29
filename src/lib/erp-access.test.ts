import { describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ roles: [] as string[], read: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => { const b = { middleware: () => b, inputValidator: () => b, handler: (fn: unknown) => fn }; return b; } }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mock.read } }));
import { addExpense, approveBill, listActions, getCRM } from "./erp.functions";
const context = { userId: "test", supabase: { from: () => ({ select: () => ({ eq: async () => ({ data: mock.roles.map(role => ({ role })), error: null }) }) }) } };
const invoke = (fn: unknown) => (fn as (a: unknown) => Promise<unknown>)({ context, data: {} });
describe("ERP permission boundaries", () => {
  it("operations cannot directly mutate financial records", async () => { mock.roles = ["ops"]; mock.read.mockClear(); await expect(invoke(addExpense)).rejects.toThrow("permission"); await expect(invoke(approveBill)).rejects.toThrow("permission"); expect(mock.read).not.toHaveBeenCalled(); });
  it("finance cannot read the owner action register or customer support", async () => { mock.roles = ["finance"]; mock.read.mockClear(); await expect(invoke(listActions)).rejects.toThrow("permission"); await expect(invoke(getCRM)).rejects.toThrow("permission"); expect(mock.read).not.toHaveBeenCalled(); });
});