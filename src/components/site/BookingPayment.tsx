import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getPaymentSummary, createPaymentOrder, verifyCheckoutPayment, refreshPaymentVerification } from "@/lib/payments.functions";
import { formatMoney } from "@/lib/finance";

type CheckoutResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type CheckoutInstance = { open: () => void; on: (event: string, callback: () => void) => void };
type CheckoutConstructor = new (options: Record<string, unknown>) => CheckoutInstance;
async function loadCheckout(): Promise<CheckoutConstructor> {
  const win = window as unknown as { Razorpay?: CheckoutConstructor };
  if (win.Razorpay) return win.Razorpay;
  await new Promise<void>((resolve, reject) => { const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onload = () => resolve(); script.onerror = () => { script.remove(); reject(new Error("Could not load Razorpay checkout.")); }; document.head.appendChild(script); });
  if (!win.Razorpay) throw new Error("Razorpay checkout is unavailable.");
  return win.Razorpay;
}
export function BookingPayment({ reference, phone }: { reference: string; phone: string }) {
  const summaryFn = useServerFn(getPaymentSummary); const orderFn = useServerFn(createPaymentOrder); const verifyFn = useServerFn(verifyCheckoutPayment); const refreshFn = useServerFn(refreshPaymentVerification);
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof getPaymentSummary>> | null>(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const identity = { reference, phone };
  async function reload() { setSummary(await summaryFn({ data: identity })); }
  useEffect(() => { let active = true; setSummary(null); setError(""); summaryFn({ data: { reference, phone } }).then(s => { if (active) setSummary(s); }).catch(e => { if (active) setError(e instanceof Error ? e.message : "Could not load payments."); }); return () => { active = false; }; }, [reference, phone, summaryFn]);
  async function pay(purpose: "ADVANCE" | "BALANCE") {
    setBusy(true);
    try {
      const Checkout = await loadCheckout(); const order = await orderFn({ data: { ...identity, purpose } });
      const checkout = new Checkout({ ...order, name: "Prajeta", description: `${reference} · ${purpose === "ADVANCE" ? "20% booking amount" : "Remaining balance"}`, prefill: { contact: phone }, modal: { ondismiss: () => setBusy(false) }, handler: async (result: CheckoutResult) => {
        try { await verifyFn({ data: { ...identity, ...result } }); await reload(); toast.success("Captured payment verified. Your balance is updated."); } catch (e) { toast.error(e instanceof Error ? e.message : "Verification pending. Check payment status shortly."); } finally { setBusy(false); }
      } });
      checkout.on("payment.failed", () => { setBusy(false); toast.error("Payment was not completed. No advance has been verified."); }); checkout.open();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not open payment."); setBusy(false); }
  }
  async function refresh() { setBusy(true); try { if (summary?.ready) await refreshFn({ data: identity }); await reload(); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not check payment."); } finally { setBusy(false); } }
  return <section className="mt-6 border-t pt-5"><h3 className="font-semibold">Booking payments</h3>{error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : !summary ? <p className="mt-3 text-sm text-muted-foreground">Loading approved fare…</p> : !summary.bill || !summary.balance ? <p className="mt-3 text-sm text-muted-foreground">Quoted on confirmation. Our team must approve your service bill before you can pay.</p> : <><dl className="mt-4 grid grid-cols-[1fr_auto] gap-3 text-sm"><dt>Approved service bill · v{summary.bill.version}</dt><dd>{formatMoney(summary.balance.total_paise)}</dd><dt>Required booking amount · 20%</dt><dd>{formatMoney(summary.balance.advance_paise)}</dd><dt>Verified net payments</dt><dd>{formatMoney(summary.balance.received_paise)}</dd><dt className="font-semibold">Remaining balance</dt><dd className="font-semibold">{formatMoney(summary.balance.remaining_paise)}</dd></dl><p className="mt-4 text-sm text-muted-foreground">{summary.balance.advance_verified ? "Advance verified. Our team will confirm availability and assign your driver." : "Booking confirmation requires a verified 20% booking amount."}</p>{!summary.ready && <p className="mt-3 text-sm text-muted-foreground">Online payments are awaiting secure Razorpay setup.</p>}<div className="mt-4 flex flex-wrap gap-2">{summary.ready && summary.payable && summary.balance.remaining_paise > 0 && <Button disabled={busy} onClick={() => pay(summary.balance?.advance_verified ? "BALANCE" : "ADVANCE")}><CreditCard />{summary.balance.advance_verified ? `Pay balance ${formatMoney(summary.balance.remaining_paise)}` : `Pay advance ${formatMoney(summary.balance.advance_due_paise)}`}</Button>}<Button variant="outline" disabled={busy} onClick={refresh}><RefreshCw />Check payment status</Button></div></>}</section>;
}