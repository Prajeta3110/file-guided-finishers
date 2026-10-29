import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { can, type Permission } from "./permissions";
import { billSchema, expenseSchema, buildFinanceReport } from "./finance";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type RoleReader = { from: (table: "user_roles") => { select: (columns: string) => { eq: (column: string, value: string) => PromiseLike<{ data: { role: string }[] | null; error: unknown }> } } };
type Ctx = { userId: string; supabase: unknown };
async function authorised(context: Ctx, permission: Permission): Promise<SupabaseClient<Database>> {
  const roleReader = context.supabase as RoleReader;
  const { data, error } = await roleReader.from("user_roles").select("role").eq("user_id", context.userId);
  if (error || !can((data ?? []).map(r => r.role), permission)) throw new Error("You don't have permission to do this.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
export const getFinance = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).refine(d => d.from <= d.to, "Invalid reporting period").parse(input))
  .handler(async ({ data, context }) => {
    const db = await authorised(context, "finance.view");
    const readExpenses = async () => { const rows = []; for (let offset = 0; ; offset += 1000) { const r = await db.from("business_expenses").select("*").order("expense_date", { ascending: false }).order("id").range(offset, offset + 999); if (r.error) throw new Error("Could not load expenses"); rows.push(...r.data); if (r.data.length < 1000) return rows; } };
    const readBills = async () => { const rows = []; for (let offset = 0; ; offset += 1000) { const r = await db.from("booking_bills").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 999); if (r.error) throw new Error("Could not load bills"); rows.push(...r.data); if (r.data.length < 1000) return rows; } };
    const readPayments = async () => { const rows = []; for (let offset = 0; ; offset += 1000) { const r = await db.from("payment_transactions").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 999); if (r.error) throw new Error("Could not load payments"); rows.push(...r.data); if (r.data.length < 1000) return rows; } };
    const readBookings = async () => { const rows = []; for (let offset = 0; ; offset += 1000) { const r = await db.from("bookings").select("id, reference, customer_name, city, service_slug, start_at, status, advance_required").order("created_at", { ascending: false }).order("id").range(offset, offset + 999); if (r.error) throw new Error("Could not load booking references"); rows.push(...r.data); if (r.data.length < 1000) return rows; } };
    const [expenses, bills, payments, bookings] = await Promise.all([readExpenses(), readBills(), readPayments(), readBookings()]);
    return { expenses, bills, payments, bookings, report: buildFinanceReport(expenses, bills, payments, data.from, data.to) };
  });
export const addExpense = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => expenseSchema.parse(d)).handler(async ({ data, context }) => {
  const db = await authorised(context, "finance.manage");
  const { error } = await db.from("business_expenses").insert({ ...data, created_by: context.userId });
  if (error) throw new Error("Could not record expense");
  return { ok: true };
});
export const approveBill = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => billSchema.parse(d)).handler(async ({ data, context }) => {
  const db = await authorised(context, "finance.manage");
  const { data: id, error } = await db.rpc("approve_booking_bill", { p_booking: data.booking_id, p_lines: data.lines, p_actor: context.userId });
  if (error) throw new Error("Could not approve bill. Paid bills require a separate adjustment.");
  return { id };
});
const actionSchema = z.object({ title: z.string().trim().min(3).max(150), evidence: z.string().trim().min(5).max(1500), reporting_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), reporting_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), priority: z.enum(["Urgent", "Review"]), assignee: z.string().max(100), department: z.string().max(100), deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(), success_metric: z.string().trim().min(3).max(500), assumptions: z.string().max(1000) });
export const listActions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = await authorised(context, "analytics.view");
  const rows = []; for (let offset = 0; ; offset += 1000) { const r = await db.from("erp_actions").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 999); if (r.error) throw new Error("Could not load actions"); rows.push(...r.data); if (r.data.length < 1000) return rows; }
});
export const addAction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => actionSchema.refine(d => d.reporting_from <= d.reporting_to, "Invalid reporting period").parse(d)).handler(async ({ data, context }) => {
  const db = await authorised(context, "analytics.view");
  const { error } = await db.from("erp_actions").insert({ ...data, created_by: context.userId, updated_by: context.userId });
  if (error) throw new Error("Could not save action"); return { ok: true };
});
export const updateAction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["PROPOSED", "APPROVED", "REJECTED", "IN_PROGRESS", "COMPLETED"]), outcome: z.string().max(1500) }).refine(d => d.status !== "COMPLETED" || d.outcome.trim().length > 2, "Record the actual outcome before completion").parse(d)).handler(async ({ data, context }) => {
  const db = await authorised(context, "analytics.view"); const { id, ...row } = data;
  const { error } = await db.from("erp_actions").update({ ...row, updated_by: context.userId, updated_at: new Date().toISOString() }).eq("id", id).select("id").single();
  if (error) throw new Error("Could not update action"); return { ok: true };
});
export const getCRM = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = await authorised(context, "support.manage");
  const readBookings = async () => { const rows = []; for (let offset = 0; ; offset += 1000) { const r = await db.from("bookings").select("id, reference, customer_name, customer_phone, city, service_slug, status, created_at").order("created_at", { ascending: false }).order("id").range(offset, offset + 999); if (r.error) throw new Error("Could not load customers"); rows.push(...r.data); if (r.data.length < 1000) return rows; } };
  const readCases = async () => { const rows = []; for (let offset = 0; ; offset += 1000) { const r = await db.from("support_cases").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 999); if (r.error) throw new Error("Could not load support cases"); rows.push(...r.data); if (r.data.length < 1000) return rows; } };
  const [bookings, cases, contacts, quotes] = await Promise.all([readBookings(), readCases(), db.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200), db.from("quote_requests").select("*").order("created_at", { ascending: false }).limit(200)]);
  if (contacts.error || quotes.error) throw new Error("Could not load enquiries");
  return { bookings, cases, contacts: contacts.data, quotes: quotes.data };
});
const supportSchema = z.object({ booking_id: z.string().uuid().nullable(), customer_name: z.string().trim().min(2).max(100), customer_phone: z.string().regex(/^[6-9]\d{9}$/), kind: z.enum(["ENQUIRY", "COMPLAINT", "INCIDENT", "CORPORATE"]), subject: z.string().trim().min(3).max(150), details: z.string().trim().min(5).max(2000), assignee: z.string().max(100) });
export const addSupportCase = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => supportSchema.parse(d)).handler(async ({ data, context }) => {
  const db = await authorised(context, "support.manage"); const { error } = await db.from("support_cases").insert({ ...data, created_by: context.userId, updated_by: context.userId });
  if (error) throw new Error("Could not save support case"); return { ok: true };
});
export const updateSupportCase = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]), resolution: z.string().max(2000) }).refine(d => d.status !== "RESOLVED" || d.resolution.trim().length > 2, "Record the resolution first").parse(d)).handler(async ({ data, context }) => {
  const db = await authorised(context, "support.manage"); const { id, ...row } = data;
  const { error } = await db.from("support_cases").update({ ...row, updated_by: context.userId, updated_at: new Date().toISOString() }).eq("id", id).select("id").single();
  if (error) throw new Error("Could not update support case"); return { ok: true };
});