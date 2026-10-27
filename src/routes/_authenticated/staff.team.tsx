import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { listTeam, setRole } from "@/lib/admin.functions";
import { ROLES, ROLE_LABEL, type Role } from "@/lib/permissions";
import { useAccess } from "@/lib/use-access";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/staff/team")({ head: () => seo("Staff roles and access", "Manage Prajeta staff permissions and business workspace access."), component: TeamPage });

function TeamPage() {
  const access = useAccess();
  const fn = useServerFn(listTeam);
  const set = useServerFn(setRole);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["staff-team"], queryFn: () => fn(), enabled: access.can("team.manage") });
  const [role, setR] = useState<Role>("ops");
  if (!access.can("team.manage")) return <p className="text-muted-foreground">Only a Super Admin can manage staff.</p>;

  async function change(email: string, r: Role, grant: boolean) {
    const res = await set({ data: { email, role: r, grant } });
    if (!res.ok) return void toast.error(res.error);
    toast.success(grant ? "Role added" : "Role removed");
    qc.invalidateQueries({ queryKey: ["staff-team"] });
  }

  return (
    <div className="space-y-6">
      <form className="flex flex-col gap-2 rounded-2xl border bg-card p-5 shadow-card sm:flex-row" onSubmit={(e) => {
        e.preventDefault(); const email = String(new FormData(e.currentTarget).get("email")); void change(email, role, true); e.currentTarget.reset();
      }}>
        <Input name="email" type="email" required placeholder="Staff member's email (they must sign up first)" />
        <select value={role} onChange={(e) => setR(e.target.value as Role)} className="rounded-md border bg-background px-2 py-2 text-sm">
          {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
        </select>
        <Button type="submit">Add role</Button>
      </form>
      <div className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
        <p><strong>Super Admin</strong>: everything. <strong>Operations</strong>: bookings, drivers assignment, view tariffs. <strong>Verification</strong>: driver applications. <strong>Support</strong>: view bookings. <strong>Finance</strong>: tariffs. <strong>General staff</strong>: bookings.</p>
      </div>
      {q.isLoading ? <p className="text-muted-foreground">Loading…</p> : (
        <div className="divide-y rounded-2xl border bg-card">
          {(q.data ?? []).map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <span className="font-medium">{m.email}</span>
              <div className="flex flex-wrap gap-2">
                {m.roles.map((r) => (
                  <Badge key={r} variant="secondary" className="gap-1">
                    {ROLE_LABEL[r as Role] ?? r}
                    <button aria-label={`Remove ${r}`} className="ml-1" onClick={() => confirm(`Remove ${ROLE_LABEL[r as Role] ?? r} from ${m.email}?`) && change(m.email, r as Role, false)}>×</button>
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
