import { requiredAdvance } from "./finance";

export function paymentBalance(total: number, received: number) {
  const advance = requiredAdvance(total);
  return { total_paise: total, received_paise: received, advance_paise: advance, advance_due_paise: Math.max(0, advance - received), remaining_paise: Math.max(0, total - received), advance_verified: received >= advance };
}
export function matchesCapturedPayment(payment: { status: string; currency: string; amount: number; order_id: string }, order: { provider_order_id: string | null; amount_paise: number }) {
  return payment.status === "captured" && payment.currency === "INR" && payment.amount === order.amount_paise && payment.order_id === order.provider_order_id;
}