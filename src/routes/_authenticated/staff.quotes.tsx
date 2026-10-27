import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Phone, Mail, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { listOwnerQuotes, updateOwnerQuote } from "@/lib/admin.functions";
import { seo } from "@/lib/seo";
import { SERVICES } from "@/lib/site";

const options = queryOptions({ queryKey: ["owner-quotes"], queryFn: () => listOwnerQuotes() });
export const Route = createFileRoute("/_authenticated/staff/quotes")({
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  head: () => seo("Owner quote enquiries", "Review Prajeta quote requests and follow up corporate, monthly, permanent and event driver enquiries."),
  pendingComponent: () => <p>Loading quote enquiries…</p>,
  errorComponent: ({ error }) => <QuoteError message={error instanceof Error ? error.message : "Could not load quote enquiries."} />,
  notFoundComponent: () => <p>Quote enquiries could not be found.</p>,
  component: QuotesPage,
});
function QuoteError({ message }: { message: string }) { const router = useRouter(); return <div role="alert" className="space-y-4"><p>{message}</p><Button variant="outline" onClick={() => router.invalidate()}><RefreshCw />Try again</Button></div>; }
function QuotesPage() {
  const { data } = useSuspenseQuery(options);
  const qc = useQueryClient();
  const [saving, setSaving] = useState<string | null>(null);
  async function update(id: string, status: string) {
    setSaving(id);
    try {
      await updateOwnerQuote({ data: { id, status: status as "NEW" | "UNDER_REVIEW" | "CONTACTED" | "CLOSED" } });
      await Promise.all([qc.invalidateQueries({ queryKey: ["owner-quotes"] }), qc.invalidateQueries({ queryKey: ["owner-analytics"] })]); toast.success("Quote updated");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save"); }
    finally { setSaving(null); }
  }
  return <div><div className="mb-6"><h2 className="text-2xl font-semibold tracking-normal">Quote enquiries</h2><p className="mt-2 text-sm text-muted-foreground">{data.length} requests · newest first</p></div>
    {!data.length && <p className="border-y py-12 text-center text-muted-foreground">No quote requests yet.</p>}
    <div className="grid gap-4 lg:grid-cols-2">{data.map(q => <article key={q.id} className="rounded-md border p-5"><div className="flex flex-wrap items-center justify-between gap-3"><span className="font-mono text-sm font-semibold">{q.reference}</span><span className="text-xs text-muted-foreground">{new Date(q.created_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span></div><h3 className="mt-4 text-lg font-semibold tracking-normal">{q.contact_name}</h3><p className="mt-1 text-sm text-muted-foreground">{q.company ? `${q.company} · ` : ""}{q.city}</p><p className="mt-3 text-sm">{SERVICES.find(s => s.slug === q.kind)?.title ?? q.kind}{q.drivers_needed ? ` · ${q.drivers_needed} drivers requested` : ""}</p>{q.details && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">{q.details}</p>}<div className="mt-5 flex flex-wrap items-center gap-2"><Button asChild variant="outline" size="sm"><a href={`tel:${q.phone}`}><Phone />{q.phone}</a></Button>{q.email && <Button asChild variant="outline" size="sm" className="max-w-full"><a href={`mailto:${q.email}`} title={q.email}><Mail />Email</a></Button>}<Select value={q.status} disabled={saving === q.id} onValueChange={status => update(q.id, status)}><SelectTrigger className="w-40" aria-label={`Status for ${q.reference}`}><SelectValue /></SelectTrigger><SelectContent>{["NEW", "UNDER_REVIEW", "CONTACTED", "CLOSED"].map(status => <SelectItem key={status} value={status}>{status === "NEW" ? "New" : status === "UNDER_REVIEW" ? "Under review" : status === "CONTACTED" ? "Contacted" : "Closed"}</SelectItem>)}</SelectContent></Select></div></article>)}</div>
  </div>;
}