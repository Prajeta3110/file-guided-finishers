import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BOOKING_STATUS_LABEL } from "@/lib/site";
import { listDriverData, reviewApplication, setDriverActive } from "@/lib/admin.functions";
import { useAccess } from "@/lib/use-access";
import { seo } from "@/lib/seo";
import { linkDriverAccount } from "@/lib/workforce.functions";

export const Route = createFileRoute("/_authenticated/staff/drivers")({ head: () => seo("Driver verification and team", "Review Prajeta driver applications and manage approved drivers."), component: DriversPage });

type Data = Awaited<ReturnType<typeof listDriverData>>;

function DriversPage() {
  const access = useAccess();
  const fn = useServerFn(listDriverData);
  const q = useQuery({ queryKey: ["staff-drivers"], queryFn: () => fn(), enabled: access.can("drivers.manage") });
  const [tab, setTab] = useState<"pending" | "drivers" | "closed">("pending");
  if (!access.can("drivers.manage")) return <p className="text-muted-foreground">You don't have access to drivers.</p>;
  if (q.isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (!q.data) return <p className="text-destructive">Could not load drivers.</p>;
  const pending = q.data.applications.filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status));
  const closed = q.data.applications.filter((a) => ["APPROVED", "REJECTED"].includes(a.status));
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={tab === "pending" ? "default" : "outline"} onClick={() => setTab("pending")}>Applications to review ({pending.length})</Button>
        <Button size="sm" variant={tab === "drivers" ? "default" : "outline"} onClick={() => setTab("drivers")}>Approved drivers ({q.data.drivers.length})</Button>
        <Button size="sm" variant={tab === "closed" ? "default" : "outline"} onClick={() => setTab("closed")}>Decided applications</Button>
      </div>
      <div className="mt-6 space-y-4">
        {tab === "drivers" ? <DriverList drivers={q.data.drivers} />
          : (tab === "pending" ? pending : closed).map((a) => <Application key={a.id} a={a} />)}
        {tab === "pending" && !pending.length && <p className="text-muted-foreground">No applications waiting.</p>}
      </div>
    </div>
  );
}

function Application({ a }: { a: Data["applications"][number] }) {
  const qc = useQueryClient();
  const review = useServerFn(reviewApplication);
  const [note, setNote] = useState(a.review_note ?? "");
  async function decide(decision: "UNDER_REVIEW" | "APPROVED" | "REJECTED") {
    if (decision === "APPROVED" && !confirm(`Approve ${a.full_name}? Only approve after checking licence, ID and police verification.`)) return;
    try { await review({ data: { applicationId: a.id, decision, note } }); toast.success("Saved"); qc.invalidateQueries({ queryKey: ["staff-drivers"] }); qc.invalidateQueries({ queryKey: ["staff-bookings"] }); }
    catch { toast.error("Could not save decision"); }
  }
  return (
    <div className="rounded-2xl border bg-card p-5 text-sm shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono font-semibold">{a.reference}</span>
        <Badge variant="secondary">{BOOKING_STATUS_LABEL[a.status] ?? a.status}</Badge>
      </div>
      <p className="mt-2 text-base font-semibold">{a.full_name} · {a.phone}{a.email ? ` · ${a.email}` : ""}</p>
      <div className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <p>City: {a.city}{a.preferred_areas ? ` (${a.preferred_areas})` : ""}</p>
        <p>Experience: {a.experience_years} years</p>
        <p>Licence: {a.licence_number}{a.licence_expiry ? `, expires ${a.licence_expiry}` : ""}</p>
        <p>ID: {a.id_type ?? "—"} ending {a.id_last4 ?? "—"}</p>
        <p>Police verification: {a.police_verification.replace(/_/g, " ")}</p>
        <p>Drives: {a.transmissions.join(", ") || "—"}</p>
        <p className="sm:col-span-2">Services: {a.services.join(", ") || "—"}</p>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Input placeholder="Review note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex gap-2">
          {a.status === "SUBMITTED" && <Button size="sm" variant="outline" onClick={() => decide("UNDER_REVIEW")}>Start review</Button>}
          {a.status !== "APPROVED" && <Button size="sm" onClick={() => decide("APPROVED")}>Approve</Button>}
          {a.status !== "REJECTED" && <Button size="sm" variant="outline" onClick={() => decide("REJECTED")}>Reject</Button>}
        </div>
      </div>
    </div>
  );
}

function DriverList({ drivers }: { drivers: Data["drivers"] }) {
  const qc = useQueryClient();
  const set = useServerFn(setDriverActive);
  const link = useServerFn(linkDriverAccount);
  if (!drivers.length) return <p className="text-muted-foreground">No approved drivers yet.</p>;
  return (
    <div className="divide-y rounded-2xl border bg-card">
      {drivers.map((d) => (
        <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
          <div>
            <p className="font-semibold">{d.full_name} · {d.phone}</p>
            <p className="text-muted-foreground">{d.city} · {d.transmissions.join(", ") || "any car"}</p>
          </div>
          <div className="flex items-center gap-3">
            {d.active&&<Button size="sm" variant="outline" onClick={async()=>{const email=prompt("Verified driver's registered email (confirm identity before linking)");if(!email)return;try{await link({data:{driver_id:d.id,email}});toast.success("Driver web access linked");}catch(e){toast.error(e instanceof Error?e.message:"Could not link account");}}}>Link web account</Button>}
            <Badge variant={d.active ? "default" : "secondary"}>{d.active ? "Active" : "Paused"}</Badge>
            <Button size="sm" variant="outline" onClick={async () => { await set({ data: { driverId: d.id, active: !d.active } }); qc.invalidateQueries({ queryKey: ["staff-drivers"] }); }}>
              {d.active ? "Pause" : "Reactivate"}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
