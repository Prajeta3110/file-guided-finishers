import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/api/public/razorpay-webhook")({ server: { handlers: { POST: async ({ request }) => {
  const secret = process.env["RAZORPAY_WEBHOOK_SECRET"]; const keyId = process.env["RAZORPAY_KEY_ID"]; const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!secret || !keyId || !keySecret) return new Response("Payments not configured", { status: 503 });
  if (Number(request.headers.get("content-length") ?? 0) > 65536) return new Response("Too large", { status: 413 });
  const body = await request.text();
  if (body.length > 65536) return new Response("Too large", { status: 413 });
  const { verifyHmac, recordCapturedPayment } = await import("@/lib/razorpay.server");
  if (!await verifyHmac(secret, body, request.headers.get("x-razorpay-signature") ?? "")) return new Response("Invalid signature", { status: 401 });
  try {
    const payload = z.object({ event: z.string(), payload: z.object({ payment: z.object({ entity: z.object({ id: z.string().regex(/^pay_[A-Za-z0-9]+$/) }) }).optional() }) }).parse(JSON.parse(body));
    if (["payment.captured", "order.paid"].includes(payload.event)) {
      if (!payload.payload.payment) return new Response("Missing payment", { status: 400 });
      await recordCapturedPayment(payload.payload.payment.entity.id, keyId, keySecret);
    }
    return new Response("ok");
  } catch { return new Response("Verification pending", { status: 500 }); }
} } } });