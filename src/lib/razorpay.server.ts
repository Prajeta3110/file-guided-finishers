import { z } from "zod";
import { matchesCapturedPayment } from "./payment-rules";

export async function verifyHmac(secret: string, text: string, signature: string) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const bytes = Uint8Array.from(signature.match(/../g) ?? [], h => parseInt(h, 16));
  return crypto.subtle.verify("HMAC", key, bytes, new TextEncoder().encode(text));
}
export async function razorpayRequest(path: string, keyId: string, secret: string, body?: unknown) {
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, { method: body ? "POST" : "GET", headers: { Authorization: `Basic ${btoa(`${keyId}:${secret}`)}`, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error("Razorpay could not process this request. Please retry shortly.");
  return response.json();
}
const capturedSchema = z.object({ id: z.string().regex(/^pay_[A-Za-z0-9]+$/), order_id: z.string().regex(/^order_[A-Za-z0-9]+$/), amount: z.number().int().positive(), currency: z.string(), status: z.string() });
export async function recordCapturedPayment(paymentId: string, keyId: string, secret: string) {
  const payment = capturedSchema.parse(await razorpayRequest(`payments/${paymentId}`, keyId, secret));
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: order, error } = await db.from("razorpay_orders").select("provider_order_id, amount_paise").eq("provider_order_id", payment.order_id).maybeSingle();
  if (error || !order || !matchesCapturedPayment(payment, order)) throw new Error("Payment is not captured yet or does not match the approved bill. Please check again shortly.");
  const saved = await db.rpc("record_razorpay_capture", { p_order: payment.order_id, p_payment: payment.id, p_amount: payment.amount });
  if (saved.error) throw new Error("Payment received but verification is pending. Please check again shortly.");
  return { verified: true };
}