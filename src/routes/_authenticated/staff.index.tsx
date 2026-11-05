import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BOOKING_STATUS_LABEL, SERVICES } from "@/lib/site";
import { BOOKING_TRANSITIONS } from "@/lib/booking-state";
import { listStaffBookings, updateBooking } from "@/lib/admin.functions";
import { draftBookingReply, saveBookingReply } from "@/lib/staff.functions";
import { useAccess } from "@/lib/use-access";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/staff/")({ head: () => seo("Manage bookings", "Review Prajeta bookings, assign drivers and edit customer reply drafts."), component: BookingsPage });

type Data = Awaited<ReturnType<typeof listStaffBookings>>;
type Row = Data["bookings"][number];
const FILTERS = ["OPEN", "UNASSIGNED", "SCHEDULED", "ACTIVE", "ALL", "COMPLETED", "CANCELLED"] as const;

function BookingsPage() {
  const access = useAccess();
  const list = useServerFn(listStaffBookings);
  const q = useQuery({ queryKey: ["staff-bookings"], queryFn: () => list(), enabled: access.can("bookings.view") });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("OPEN");
  if (!access.can("bookings.view")) return <p className="text-muted-foreground">You don't have access to bookings.</p>;
  if (q.isLoading) return <p className="text-muted-foreground">Loading bookings…</p>;
  if (q.error || !q.data) return <p className="text-destructive">Could not load bookings.</p>;
  const rows = q.data.bookings.filter((b) => {
    if (filter === "ALL") return true;
    if (filter === "OPEN") return !["COMPLETED", "CANCELLED"].includes(b.status);
    if (filter === "UNASSIGNED") return !b.driver_id && !["COMPLETED", "CANCELLED"].includes(b.status);
    if (filter === "SCHEDULED") return new Date(b.start_at).getTime() > Date.now() && !["COMPLETED", "CANCELLED"].includes(b.status);
    if (filter === "ACTIVE") return ["DRIVER_ARRIVED", "IN_PROGRESS"].includes(b.status);
    return b.status === filter;
  });
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => <Button key={f} size="sm" variant={f === filter ? "default" : "outline"} onClick={() => setFilter(f)}>{({ OPEN: "Open", UNASSIGNED: "Unassigned", SCHEDULED: "Scheduled", ACTIVE: "Active trips", ALL: "All", COMPLETED: "Completed", CANCELLED: "Cancelled" })[f]}</Button>)}
      </div>
      {!rows.length ? <p className="mt-6 text-muted-foreground">No bookings here.</p>
        : <div className="mt-6 space-y-6">{rows.map((b) => <BookingCard key={b.id} b={b} drivers={q.data.drivers} canManage={access.can("bookings.manage")} />)}</div>}
    </div>
  );
}

function BookingCard({ b, drivers, canManage }: { b: Row; drivers: Data["drivers"]; canManage: boolean }) {
  const qc = useQueryClient();
  const update = useServerFn(updateBooking);
  const service = SERVICES.find((s) => s.slug === b.service_slug)?.title ?? b.service_slug;
  const when = new Date(b.start_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const next = BOOKING_TRANSITIONS[b.status] ?? [];
  const cityDrivers = [...drivers].sort((x, y) => Number(y.city.toLowerCase() === b.city.toLowerCase()) - Number(x.city.toLowerCase() === b.city.toLowerCase()));

  async function change(input: { status?: string; driverId?: string | null }) {
    try {
      const r = await update({ data: { bookingId: b.id, ...input } });
      if (!r.ok) toast.error(r.error); else { await qc.refetchQueries({ queryKey: ["staff-bookings"] }); toast.success("Booking updated"); }
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not update"); }
  }

  return (
    <div className="grid gap-6 rounded-2xl border bg-card p-6 shadow-card md:grid-cols-2">
      <div className="space-y-1 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold">{b.reference}</span>
          <Badge variant="secondary">{BOOKING_STATUS_LABEL[b.status] ?? b.status}</Badge>
          {b.reply?.status === "sent" && <Badge>Reply sent</Badge>}
          {b.customer_user_id && <Badge variant="outline">Has account</Badge>}
        </div>
        <p className="pt-2 text-base font-semibold">{b.customer_name} · {b.customer_phone}</p>
        <p>{service} · {b.city}</p>
        <p>Starts {when}{b.duration_hours ? ` · ${b.duration_hours} h` : ""}</p>
        <p>Pickup: {b.pickup_address}</p>
        {b.destination && <p>Destination: {b.destination}</p>}
        <p>Car: {b.transmission}{b.vehicle_type ? ` · ${b.vehicle_type}` : ""}</p>
        <p>Estimated fare: {b.estimated_fare != null ? `₹${Number(b.estimated_fare).toLocaleString("en-IN")}` : "To be quoted"}</p>
        <p className="text-xs text-muted-foreground">{b.advance_required ? "Verified 20% booking amount required before driver assignment or confirmation." : "Existing booking — advance enforcement exemption."}</p>
        {b.notes && <p className="text-muted-foreground">Notes: {b.notes}</p>}
        <p className="pt-2">Driver: <strong>{b.driver ? `${b.driver.full_name} · ${b.driver.phone}` : "Not assigned"}</strong></p>
        {canManage && (
          <div className="flex flex-col gap-3 pt-3 sm:flex-row">
            <label className="flex-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Driver
              <select className="mt-1 w-full rounded-md border bg-background px-2 py-2 text-sm normal-case tracking-normal text-foreground" value={b.driver_id ?? ""}
                disabled={["COMPLETED", "CANCELLED"].includes(b.status)}
                onChange={(e) => change({ driverId: e.target.value || null })}>
                <option value="">— Not assigned —</option>
                {cityDrivers.map((d) => <option key={d.id} value={d.id}>{d.full_name} ({d.city}, {d.transmissions.join("/") || "any"})</option>)}
              </select>
            </label>
            <label className="flex-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Move to
              <select className="mt-1 w-full rounded-md border bg-background px-2 py-2 text-sm normal-case tracking-normal text-foreground" value="" disabled={!next.length}
                onChange={(e) => { const s = e.target.value; if (s && (s !== "CANCELLED" || confirm("Cancel this booking?"))) change({ status: s }); }}>
                <option value="">{next.length ? "Choose status…" : "No further steps"}</option>
                {next.map((s) => <option key={s} value={s}>{BOOKING_STATUS_LABEL[s] ?? s}</option>)}
              </select>
            </label>
          </div>
        )}
      </div>
      {canManage ? <ReplyPanel b={b} /> : <p className="text-sm text-muted-foreground">Replies are handled by operations staff.</p>}
    </div>
  );
}

function ReplyPanel({ b }: { b: Row }) {
  const qc = useQueryClient();
  const draftFn = useServerFn(draftBookingReply);
  const saveFn = useServerFn(saveBookingReply);
  const [text, setText] = useState(b.reply?.draft ?? "");
  const [drafting, setDrafting] = useState(false);
  useEffect(() => { setText(b.reply?.draft ?? ""); }, [b.reply?.draft]);

  async function draft() {
    setDrafting(true);
    try {
      const r = await draftFn({ data: { bookingId: b.id } });
      if (!r.ok) toast.error(r.error); else { setText(r.draft); qc.invalidateQueries({ queryKey: ["staff-bookings"] }); }
    } catch { toast.error("Could not draft a reply."); }
    setDrafting(false);
  }
  // New requests get a draft automatically the first time staff open the list.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!b.reply && b.status === "REQUESTED" && !autoRan.current) { autoRan.current = true; void draft(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [b.reply, b.status]);

  async function save(markSent: boolean) {
    try { await saveFn({ data: { bookingId: b.id, draft: text, markSent } }); qc.invalidateQueries({ queryKey: ["staff-bookings"] }); if (!markSent) toast.success("Saved"); }
    catch { toast.error("Could not save."); }
  }
  async function copy() { await navigator.clipboard.writeText(text); toast.success("Copied"); await save(true); }
  function whatsapp() {
    const raw = b.customer_phone.replace(/\D/g, "");
    const digits = raw.length === 10 ? `91${raw}` : raw;
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, "_blank");
    void save(true);
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reply</span>
        <Button size="sm" variant="outline" onClick={draft} disabled={drafting}>{drafting ? "Drafting…" : text ? "Redraft" : "Draft reply"}</Button>
      </div>
      <Textarea rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Tap “Draft reply” to have one written from the trip details." />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={whatsapp} disabled={!text}>Open in WhatsApp</Button>
        <Button size="sm" variant="outline" onClick={copy} disabled={!text}>Copy</Button>
        <Button size="sm" variant="ghost" onClick={() => save(false)} disabled={!text}>Save edits</Button>
      </div>
    </div>
  );
}
