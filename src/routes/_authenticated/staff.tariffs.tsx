import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SERVICES } from "@/lib/site";
import { deleteTariff, listTariffs, saveTariff } from "@/lib/admin.functions";
import { useAccess } from "@/lib/use-access";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/staff/tariffs")({ head: () => seo("Manage city tariffs", "Configure Prajeta city and service fare estimates."), component: TariffsPage });

type Tariff = Awaited<ReturnType<typeof listTariffs>>[number];
const inr = (n: number | null) => (n == null ? "—" : `₹${Number(n).toLocaleString("en-IN")}`);
const svc = (slug: string) => SERVICES.find((s) => s.slug === slug)?.title ?? slug;

function TariffsPage() {
  const access = useAccess();
  const fn = useServerFn(listTariffs);
  const q = useQuery({ queryKey: ["staff-tariffs"], queryFn: () => fn(), enabled: access.can("tariffs.view") });
  const [editing, setEditing] = useState<Tariff | "new" | null>(null);
  const canEdit = access.can("tariffs.manage");
  if (!access.can("tariffs.view")) return <p className="text-muted-foreground">You don't have access to tariffs.</p>;
  if (q.isLoading) return <p className="text-muted-foreground">Loading…</p>;
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Prices per city and service. Active tariffs are shown to customers as a price estimate on the booking form.</p>
        {canEdit && <Button size="sm" onClick={() => setEditing("new")}>Add tariff</Button>}
      </div>
      {editing && <TariffForm t={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
      {!q.data?.length ? <p className="mt-6 text-muted-foreground">No tariffs set yet.</p> : (
        <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="p-3">City</th><th className="p-3">Service</th><th className="p-3">Base</th><th className="p-3">Hours incl.</th><th className="p-3">Extra hour</th><th className="p-3">Night</th><th className="p-3" /></tr>
            </thead>
            <tbody className="divide-y">
              {q.data.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-medium">{t.city}</td>
                  <td className="p-3">{svc(t.service_slug)} {!t.active && <Badge variant="secondary">Off</Badge>}</td>
                  <td className="p-3">{inr(t.base_amount)}</td>
                  <td className="p-3">{t.included_hours ?? "—"}</td>
                  <td className="p-3">{inr(t.extra_hour_amount)}</td>
                  <td className="p-3">{inr(t.night_charge)}</td>
                  <td className="p-3 text-right">{canEdit && <Button size="sm" variant="ghost" onClick={() => setEditing(t)}>Edit</Button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function TariffForm({ t, onDone }: { t: Tariff | null; onDone: () => void }) {
  const qc = useQueryClient();
  const save = useServerFn(saveTariff);
  const del = useServerFn(deleteTariff);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const num = (k: string) => { const v = String(f.get(k) ?? "").trim(); return v === "" ? null : Number(v); };
    setBusy(true);
    try {
      const r = await save({ data: {
        id: t?.id, city: String(f.get("city")), service_slug: String(f.get("service_slug")),
        base_amount: num("base_amount") ?? 0, included_hours: num("included_hours"),
        extra_hour_amount: num("extra_hour_amount"), night_charge: num("night_charge"),
        notes: String(f.get("notes") || "") || null, active: f.get("active") === "on",
      } });
      if (!r.ok) toast.error(r.error); else { toast.success("Tariff saved"); qc.invalidateQueries({ queryKey: ["staff-tariffs"] }); onDone(); }
    } catch { toast.error("Check the values and try again."); }
    setBusy(false);
  }
  return (
    <form onSubmit={onSubmit} className="mt-4 grid gap-3 rounded-2xl border bg-card p-5 text-sm shadow-card sm:grid-cols-3">
      <label>City<Input name="city" required defaultValue={t?.city ?? ""} /></label>
      <label>Service
        <select name="service_slug" defaultValue={t?.service_slug ?? SERVICES[0]?.slug} className="mt-0 w-full rounded-md border bg-background px-2 py-2">
          {SERVICES.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
        </select>
      </label>
      <label>Base amount (₹)<Input name="base_amount" type="number" min={0} step="0.01" required defaultValue={t?.base_amount ?? ""} /></label>
      <label>Hours included<Input name="included_hours" type="number" min={1} defaultValue={t?.included_hours ?? ""} /></label>
      <label>Extra hour (₹)<Input name="extra_hour_amount" type="number" min={0} step="0.01" defaultValue={t?.extra_hour_amount ?? ""} /></label>
      <label>Night charge (₹)<Input name="night_charge" type="number" min={0} step="0.01" defaultValue={t?.night_charge ?? ""} /></label>
      <label className="sm:col-span-2">Notes<Input name="notes" defaultValue={t?.notes ?? ""} /></label>
      <label className="flex items-center gap-2 self-end"><input type="checkbox" name="active" defaultChecked={t?.active ?? true} /> Active</label>
      <div className="flex gap-2 sm:col-span-3">
        <Button type="submit" size="sm" disabled={busy}>Save</Button>
        <Button type="button" size="sm" variant="outline" onClick={onDone}>Cancel</Button>
        {t && <Button type="button" size="sm" variant="ghost" onClick={async () => { if (!confirm("Delete this tariff?")) return; await del({ data: { id: t.id } }); qc.invalidateQueries({ queryKey: ["staff-tariffs"] }); onDone(); }}>Delete</Button>}
      </div>
    </form>
  );
}
