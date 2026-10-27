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
              </div>
            ))}
          </div>
        )}
    </Section>
  );
}
