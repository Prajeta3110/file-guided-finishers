import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { trackSchema, normalizePhone } from "./forms";
import { paymentBalance } from "./payment-rules";

async function payableBooking(identity: z.infer<typeof trackSchema>) {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: booking, error } = await db.from("bookings").select("id, reference, status").eq("reference", identity.reference).eq("customer_phone", normalizePhone(identity.phone)).maybeSingle();
  if (error || !booking) throw new Error("No booking matches that reference and mobile number.");
  return { db, booking };
}
export const getPaymentSummary = createServerFn({ method: "POST" }).inputValidator((d: unknown) => trackSchema.parse(d)).handler(async ({ data }) => {
  const { db, booking } = await payableBooking(data);
  const { data: bill, error } = await db.from("booking_bills").select("id, total_paise, version, lines").eq("booking_id", booking.id).eq("status", "APPROVED").maybeSingle();
  if (error) throw new Error("Could not load approved fare.");
  const ready = Boolean(process.env["RAZORPAY_KEY_ID"] && process.env["RAZORPAY_KEY_SECRET"] && process.env["RAZORPAY_WEBHOOK_SECRET"]);
  if (!bill) return { ready, bill: null, balance: null, payable: false };
  const transactions = await db.from("payment_transactions").select("kind, amount_paise").eq("booking_id", booking.id).eq("status", "VERIFIED");
  if (transactions.error) throw new Error("Could not load verified payments.");
  const received = transactions.data.reduce((s, p) => s + (p.kind === "COLLECTION" ? p.amount_paise : -p.amount_paise), 0);
  return { ready, bill, balance: paymentBalance(bill.total_paise, received), payable: !["CANCELLED", "NO_DRIVER_AVAILABLE"].includes(booking.status) };
});
export const createPaymentOrder = createServerFn({ method: "POST" }).inputValidator((d: unknown) => trackSchema.extend({ purpose: z.enum(["ADVANCE", "BALANCE"]) }).parse(d)).handler(async ({ data }) => {
  const { db, booking } = await payableBooking(data);
  const keyId = process.env["RAZORPAY_KEY_ID"]; const secret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !secret || !process.env["RAZORPAY_WEBHOOK_SECRET"]) throw new Error("Online payments are awaiting secure Razorpay setup.");
  const reserved = await db.rpc("reserve_razorpay_order", { p_booking: booking.id, p_purpose: data.purpose });
  if (reserved.error || !reserved.data) throw new Error("An approved fare and an outstanding balance are required before payment.");
  const { data: order, error } = await db.from("razorpay_orders").select("*").eq("id", reserved.data).single();
  if (error || !order) throw new Error("Could not prepare payment.");
  if (order.status === "ACTIVE" && order.provider_order_id) return { key: keyId, order_id: order.provider_order_id, amount: order.amount_paise, currency: "INR" };
  // Only the winning caller claims this reservation; concurrent calls cannot create two provider orders.
  const claim = await db.from("razorpay_orders").update({ status: "CREATING", provider_order_id: `creating_${order.id}` }).eq("id", order.id).is("provider_order_id", null).select("id").maybeSingle();
  if (claim.error || !claim.data) throw new Error("Payment is being prepared. Please retry shortly.");
  const { razorpayRequest } = await import("./razorpay.server");
  let response: { id: string; amount: number; currency: string };
  try { response = z.object({ id: z.string().regex(/^order_[A-Za-z0-9]+$/), amount: z.number().int(), currency: z.literal("INR") }).parse(await razorpayRequest("orders", keyId, secret, { amount: order.amount_paise, currency: "INR", receipt: order.id, notes: { checkout_id: order.id } })); }
  catch { throw new Error("Razorpay order creation is pending review. Contact support before retrying to avoid duplicate payments."); }
  const saved = await db.from("razorpay_orders").update({ provider_order_id: response.id, status: "ACTIVE" }).eq("id", order.id);
  if (saved.error) throw new Error("Payment preparation is pending. Please contact support.");
  return { key: keyId, order_id: response.id, amount: order.amount_paise, currency: "INR" };
});
export const verifyCheckoutPayment = createServerFn({ method: "POST" }).inputValidator((d: unknown) => trackSchema.extend({ razorpay_order_id: z.string().regex(/^order_[A-Za-z0-9]+$/), razorpay_payment_id: z.string().regex(/^pay_[A-Za-z0-9]+$/), razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/i) }).parse(d)).handler(async ({ data }) => {
  const { db, booking } = await payableBooking(data);
  const keyId = process.env["RAZORPAY_KEY_ID"]; const secret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !secret) throw new Error("Payments are not configured.");
  const { data: order } = await db.from("razorpay_orders").select("id").eq("booking_id", booking.id).eq("provider_order_id", data.razorpay_order_id).maybeSingle();
  const { verifyHmac, recordCapturedPayment } = await import("./razorpay.server");
  if (!order || !await verifyHmac(secret, `${data.razorpay_order_id}|${data.razorpay_payment_id}`, data.razorpay_signature)) throw new Error("Payment signature could not be verified.");
  return recordCapturedPayment(data.razorpay_payment_id, keyId, secret);
});
export const refreshPaymentVerification = createServerFn({ method: "POST" }).inputValidator((d: unknown) => trackSchema.parse(d)).handler(async ({ data }) => {
  const { db, booking } = await payableBooking(data);
  const keyId = process.env["RAZORPAY_KEY_ID"]; const secret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !secret) throw new Error("Payments are not configured.");
  const { data: order } = await db.from("razorpay_orders").select("provider_order_id").eq("booking_id", booking.id).eq("status", "ACTIVE").maybeSingle();
  if (!order?.provider_order_id) return { verified: false };
  const { razorpayRequest, recordCapturedPayment } = await import("./razorpay.server");
  const response = z.object({ items: z.array(z.object({ id: z.string().regex(/^pay_[A-Za-z0-9]+$/), status: z.string() })) }).parse(await razorpayRequest(`orders/${order.provider_order_id}/payments`, keyId, secret));
  const captured = response.items.find(p => p.status === "captured");
  return captured ? recordCapturedPayment(captured.id, keyId, secret) : { verified: false };
});