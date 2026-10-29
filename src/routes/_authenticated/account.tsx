import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/site/Layout";
import { supabase } from "@/integrations/supabase/client";
import { listMyBookings } from "@/lib/admin.functions";
import { BOOKING_STATUS_LABEL, SERVICES } from "@/lib/site";
import { useAccess } from "@/lib/use-access";
import { getCustomerRecords,customerSupport } from "@/lib/customer.functions";
import { BookingPayment } from "@/components/site/BookingPayment";
import { formatMoney } from "@/lib/finance";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My bookings — Prajeta" },
      { name: "description", content: "See the status of your Prajeta driver bookings." },
      { property: "og:title", content: "My bookings — Prajeta" },
      { property: "og:description", content: "See the status of your Prajeta driver bookings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const fn = useServerFn(listMyBookings);
  const q = useQuery({ queryKey: ["my-bookings"], queryFn: () => fn() });
  const recordsFn=useServerFn(getCustomerRecords);const supportFn=useServerFn(customerSupport);
  const records=useQuery({queryKey:["customer-records"],queryFn:()=>recordsFn()});
  const access = useAccess();
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <Section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">My bookings</h1>
        <div className="flex gap-2">
          {access.isStaff && <Button asChild size="sm" variant="outline"><Link to={access.can("analytics.view") ? "/staff/analytics" : "/staff"}>{access.can("analytics.view") ? "Owner dashboard" : "Staff dashboard"}</Link></Button>}
          <Button asChild size="sm"><Link to="/book">New booking</Link></Button>
          <Button size="sm" variant="ghost" onClick={signOut}>Sign out</Button>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Bookings you make while signed in appear here. Older bookings can still be found on the Track page.</p>
      {q.isLoading ? <p className="mt-6 text-muted-foreground">Loading…</p>
        : !q.data?.length ? <p className="mt-6 text-muted-foreground">No bookings yet.</p>
        : (
          <div className="mt-6 space-y-3">
            {q.data.map((b) => (
              <div key={b.id} className="rounded-2xl border bg-card p-5 text-sm shadow-card">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold">{b.reference}</span>
                  <Badge variant="secondary">{BOOKING_STATUS_LABEL[b.status] ?? b.status}</Badge>
                </div>
                <p className="mt-2 font-medium">{SERVICES.find((s) => s.slug === b.service_slug)?.title ?? b.service_slug} · {b.city}</p>
                <p>{new Date(b.start_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</p>
                <p className="text-muted-foreground">Pickup: {b.pickup_address}{b.destination ? ` → ${b.destination}` : ""}</p>
                {records.data?.bookings.find(x=>x.id===b.id)&&<BookingPayment reference={b.reference} phone={records.data.bookings.find(x=>x.id===b.id)?.customer_phone??""}/>}
                {records.data?.bills.filter(x=>x.booking_id===b.id).map(bill=><Button key={bill.id} variant="outline" size="sm" className="mt-4" onClick={async()=>{const {jsPDF}=await import("jspdf");const doc=new jsPDF();doc.text("Prajeta — Approved service bill",20,20);doc.text(`${b.reference} · Version ${bill.version}`,20,32);doc.text(`Total: INR ${(bill.total_paise/100).toFixed(2)}`,20,44);doc.text("Service bill, not a statutory tax invoice.",20,56);doc.text(doc.splitTextToSize(JSON.stringify(bill.lines),170),20,72);doc.save(`${b.reference}-service-bill.pdf`);}}><FileText/>Service bill · {formatMoney(bill.total_paise)}</Button>)}
                <details className="mt-5 border-t pt-4"><summary className="cursor-pointer font-medium">Payments & support history</summary>{records.isError&&<p className="mt-3 text-destructive">Account records could not be loaded.</p>}{records.data?.payments.filter(x=>x.booking_id===b.id).map(p=><p key={p.id} className="mt-3 text-xs">{p.kind} · {formatMoney(p.amount_paise)} · {p.status}</p>)}{records.data?.support.filter(x=>x.booking_id===b.id).map(s=><p key={s.id} className="mt-3 text-xs"><strong>{s.subject}</strong> · {s.status}{s.resolution?` · ${s.resolution}`:""}</p>)}<form className="mt-4 grid gap-3" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const f=new FormData(form);try{await supportFn({data:{booking_id:b.id,subject:String(f.get("subject")),details:String(f.get("details"))}});await qc.invalidateQueries({queryKey:["customer-records"]});toast.success("Support request saved");form.reset();}catch(e){toast.error(e instanceof Error?e.message:"Could not save request");}}}><Input name="subject" aria-label={`Support subject ${b.reference}`} placeholder="Support subject" required minLength={3}/><Textarea name="details" aria-label={`Support details ${b.reference}`} placeholder="Tell us what happened" required minLength={5}/><Button variant="outline" className="justify-self-start">Send support request</Button></form></details>
              </div>
            ))}
          </div>
        )}
    </Section>
  );
}
