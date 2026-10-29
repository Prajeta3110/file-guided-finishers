import { z } from "zod";
import { istDay } from "./owner-analytics";

export const billLineSchema = z.object({ description: z.string().trim().min(1).max(150), amount_paise: z.number().int().positive().max(10_000_000_000) });
export const billSchema = z.object({ booking_id: z.string().uuid(), lines: z.array(billLineSchema).min(1).max(30) });
export const expenseSchema = z.object({ expense_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), category: z.string().trim().min(2).max(80), classification: z.enum(["fixed", "variable", "unclassified"]), amount_paise: z.number().int().positive().max(10_000_000_000), city: z.string().trim().max(80), service_slug: z.string().max(60), description: z.string().trim().min(3).max(500), evidence_reference: z.string().trim().min(2).max(200), payment_state: z.enum(["UNPAID", "PAID"]) });
export const requiredAdvance = (totalPaise: number) => {
  if (!Number.isSafeInteger(totalPaise) || totalPaise <= 0) throw new Error("A confirmed positive fare is required");
  return Math.ceil(totalPaise * 2 / 5);
};
export function parseRupees(value: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) throw new Error("Enter an amount with up to two decimal places");
  const [whole, decimals = ""] = value.trim().split(".");
  const paise = Number(whole) * 100 + Number(decimals.padEnd(2, "0"));
  if (!Number.isSafeInteger(paise) || paise <= 0 || paise > 10_000_000_000) throw new Error("Enter a valid positive amount");
  return paise;
}
export const formatMoney = (paise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);
export type FinancialTransaction = { booking_id: string; kind: string; status: string; amount_paise: number; verified_at: string | null; settled_at: string | null };
export function buildFinanceReport(expenses: { expense_date: string; amount_paise: number; category: string; classification: string; payment_state: string }[], bills: { booking_id: string; total_paise: number; status: string }[], transactions: FinancialTransaction[], from: string, to: string) {
  const period = expenses.filter(e => e.expense_date >= from && e.expense_date <= to);
  const verified = transactions.filter(t => t.status === "VERIFIED");
  const within = verified.filter(t => t.verified_at && istDay(t.verified_at) >= from && istDay(t.verified_at) <= to);
  const collections = within.filter(t => t.kind === "COLLECTION").reduce((sum, t) => sum + t.amount_paise, 0);
  const refunds = within.filter(t => t.kind === "REFUND").reduce((sum, t) => sum + t.amount_paise, 0);
  const balances = bills.filter(b => b.status === "APPROVED").map(b => {
    const received = verified.filter(t => t.booking_id === b.booking_id).reduce((sum, t) => sum + (t.kind === "COLLECTION" ? t.amount_paise : -t.amount_paise), 0);
    return { ...b, received_paise: received, remaining_paise: Math.max(0, b.total_paise - received), advance_paise: requiredAdvance(b.total_paise) };
  });
  const categories = [...new Set(period.map(e => e.category))].map(category => ({ category, amount_paise: period.filter(e => e.category === category).reduce((s, e) => s + e.amount_paise, 0) }));
  return { collections, refunds, expenses: period.reduce((s, e) => s + e.amount_paise, 0), recordedUnpaidExpenses: expenses.filter(e => e.payment_state === "UNPAID").reduce((s, e) => s + e.amount_paise, 0), quotedBalances: balances.reduce((s, b) => s + b.remaining_paise, 0), unreconciled: verified.filter(t => t.kind === "COLLECTION" && !t.settled_at).length, categories, balances, recognisedRevenue: null, profit: null };
}
export function simulatePricing(volume: number, price: number, variableCost: number, fixedCost: number) {
  if (![volume, price, variableCost, fixedCost].every(n => Number.isFinite(n) && n >= 0) || !Number.isInteger(volume)) throw new Error("Use non-negative values and a whole booking count");
  const contribution = price - variableCost;
  return { contribution, estimatedResult: volume * contribution - fixedCost, breakEvenBookings: contribution > 0 ? Math.ceil(fixedCost / contribution) : null };
}