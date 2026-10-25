import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/site/Layout";
import { supabase } from "@/integrations/supabase/client";
import { SERVICES } from "@/lib/site";
import { draftBookingReply, getStaffStatus, listBookingsWithReplies, saveBookingReply } from "@/lib/staff.functions";

export const Route = createFileRoute("/_authenticated/staff")({
  head: () => ({
    meta: [
      { title: "Bookings & replies — Prajeta staff" },
      { name: "description", content: "Review new bookings and AI-drafted replies." },
      { property: "og:title", content: "Bookings & replies — Prajeta staff" },
      { property: "og:description", content: "Review new bookings and AI-drafted replies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffPage,
});

type Row = Awaited<ReturnType<typeof listBookingsWithReplies>>[number];

function StaffPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const status = useServerFn(getStaffStatus);
  const list = useServerFn(listBookingsWithReplies);
  const statusQ = useQuery({ queryKey: ["staff-status"], queryFn: () => status() });
  const q = useQuery({ queryKey: ["staff-bookings"], queryFn: () => list(), enabled: statusQ.data?.isStaff === true });

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <Section>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">New bookings</h1>
        <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button>
      </div>
      {statusQ.isLoading ? <p className="mt-6 text-muted-foreground">Loading…</p>
        : !statusQ.data?.isStaff ? <p className="mt-6 text-muted-foreground">This account doesn't have staff access.</p>
        : q.isLoading ? <p className="mt-6 text-muted-foreground">Loading bookings…</p>
        : q.error ? <p className="mt-6 text-destructive">Could not load bookings.</p>
        : !q.data?.length ? <p className="mt-6 text-muted-foreground">No bookings yet.</p>
        : <div className="mt-6 space-y-6">{q.data.map((b) => <BookingCard key={b.id} b={b} />)}</div>}
    </Section>
  );
}

function BookingCard({ b }: { b: Row }) {
  const qc = useQueryClient();
  const draftFn = useServerFn(draftBookingReply);
  const saveFn = useServerFn(saveBookingReply);
  const [text, setText] = useState(b.reply?.draft ?? "");
  const [drafting, setDrafting] = useState(false);
  useEffect(() => { setText(b.reply?.draft ?? ""); }, [b.reply?.draft]);
  // New bookings get a draft automatically the first time staff open the list.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!b.reply && !autoRan.current) { autoRan.current = true; void draft(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [b.reply]);

  const service = SERVICES.find((s) => s.slug === b.service_slug)?.title ?? b.service_slug;
  const when = new Date(b.start_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const sent = b.reply?.status === "sent";

  async function draft() {
    setDrafting(true);
    try {
      const r = await draftFn({ data: { bookingId: b.id } });
      if (!r.ok) toast.error(r.error); else { setText(r.draft); qc.invalidateQueries({ queryKey: ["staff-bookings"] }); }
    } catch { toast.error("Could not draft a reply."); }
    setDrafting(false);
  }
  async function save(markSent: boolean) {
    try { await saveFn({ data: { bookingId: b.id, draft: text, markSent } }); qc.invalidateQueries({ queryKey: ["staff-bookings"] }); if (!markSent) toast.success("Saved"); }
    catch { toast.error("Could not save."); }
  }
  async function copy() {
    await navigator.clipboard.writeText(text); toast.success("Copied"); await save(true);
  }
  function whatsapp() {
    const raw = b.customer_phone.replace(/\D/g, "");
    const digits = raw.length === 10 ? `91${raw}` : raw;
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, "_blank");
    void save(true);
  }

  return (
    <div className="grid gap-6 rounded-2xl border bg-card p-6 shadow-card md:grid-cols-2">
      <div className="space-y-1 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold">{b.reference}</span>
          <Badge variant="secondary">{b.status}</Badge>
          {sent && <Badge>Reply sent</Badge>}
        </div>
        <p className="pt-2 text-base font-semibold">{b.customer_name} · {b.customer_phone}</p>
        <p>{service} · {b.city}</p>
        <p>Starts {when}{b.duration_hours ? ` · ${b.duration_hours} h` : ""}</p>
        <p>Pickup: {b.pickup_address}</p>
        {b.destination && <p>Destination: {b.destination}</p>}
        <p>Car: {b.transmission}{b.vehicle_type ? ` · ${b.vehicle_type}` : ""}</p>
        {b.notes && <p className="text-muted-foreground">Notes: {b.notes}</p>}
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reply</span>
          <Button size="sm" variant="outline" onClick={draft} disabled={drafting}>
            {drafting ? "Drafting…" : text ? "Redraft" : "Draft reply"}
          </Button>
        </div>
        <Textarea rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Tap “Draft reply” to have one written from the trip details." />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={whatsapp} disabled={!text}>Open in WhatsApp</Button>
          <Button size="sm" variant="outline" onClick={copy} disabled={!text}>Copy</Button>
          <Button size="sm" variant="ghost" onClick={() => save(false)} disabled={!text}>Save edits</Button>
        </div>
      </div>
    </div>
  );
}
