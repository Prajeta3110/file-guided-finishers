import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccess } from "@/lib/use-access";
import { ROLE_LABEL, type Permission, type Role } from "@/lib/permissions";

export const Route = createFileRoute("/_authenticated/staff")({
  head: () => ({
    meta: [
      { title: "Staff dashboard — Prajeta" },
      { name: "description", content: "Manage bookings, drivers, tariffs and staff." },
      { property: "og:title", content: "Staff dashboard — Prajeta" },
      { property: "og:description", content: "Manage bookings, drivers, tariffs and staff." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffLayout,
});

const TABS: { to: "/staff" | "/staff/drivers" | "/staff/tariffs" | "/staff/team"; label: string; perm: Permission }[] = [
  { to: "/staff", label: "Bookings", perm: "bookings.view" },
  { to: "/staff/drivers", label: "Drivers", perm: "drivers.manage" },
  { to: "/staff/tariffs", label: "Tariffs", perm: "tariffs.view" },
  { to: "/staff/team", label: "Staff & roles", perm: "team.manage" },
];

function StaffLayout() {
  const access = useAccess();
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Staff dashboard</h1>
          {access.roles.length > 0 && <p className="text-sm text-muted-foreground">{access.roles.map((r) => ROLE_LABEL[r as Role] ?? r).join(", ")}</p>}
        </div>
        <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button>
      </div>
      {access.loading ? <p className="mt-6 text-muted-foreground">Loading…</p>
        : !access.isStaff ? <p className="mt-6 text-muted-foreground">This account doesn't have staff access. <Link to="/account" className="underline">Go to my bookings</Link></p>
        : (
          <>
            <nav className="mt-6 flex flex-wrap gap-2 border-b pb-3">
              {TABS.filter((t) => access.can(t.perm)).map((t) => (
                <Link key={t.to} to={t.to} activeOptions={{ exact: true }} className="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted" activeProps={{ className: "bg-muted text-foreground" }}>{t.label}</Link>
              ))}
            </nav>
            <div className="mt-6"><Outlet /></div>
          </>
        )}
    </div>
  );
}
