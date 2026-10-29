import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccess } from "@/lib/use-access";
import { ROLE_LABEL, type Permission, type Role } from "@/lib/permissions";
import { BarChart3, CalendarDays, CarFront, Coins, Users, FileText, LogOut, ListChecks, LifeBuoy, Wallet } from "lucide-react";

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

const TABS: { to: "/staff" | "/staff/analytics" | "/staff/quotes" | "/staff/drivers" | "/staff/tariffs" | "/staff/team" | "/staff/finance" | "/staff/actions" | "/staff/crm"; label: string; perm: Permission; icon: typeof BarChart3 }[] = [
  { to: "/staff/analytics", label: "Owner overview", perm: "analytics.view", icon: BarChart3 },
  { to: "/staff/actions", label: "Action register", perm: "analytics.view", icon: ListChecks },
  { to: "/staff/finance", label: "Finance & billing", perm: "finance.view", icon: Wallet },
  { to: "/staff/crm", label: "Customers & support", perm: "support.manage", icon: LifeBuoy },
  { to: "/staff", label: "Bookings", perm: "bookings.view", icon: CalendarDays },
  { to: "/staff/quotes", label: "Quote enquiries", perm: "analytics.view", icon: FileText },
  { to: "/staff/drivers", label: "Drivers", perm: "drivers.manage", icon: CarFront },
  { to: "/staff/tariffs", label: "Tariffs", perm: "tariffs.view", icon: Coins },
  { to: "/staff/team", label: "Staff & roles", perm: "team.manage", icon: Users },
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
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Prajeta · Business workspace</p>
          <h1 className="text-2xl font-bold">{access.can("analytics.view") ? "Owner’s dashboard" : "Staff dashboard"}</h1>
          {access.roles.length > 0 && <p className="text-sm text-muted-foreground">{access.roles.map((r) => ROLE_LABEL[r as Role] ?? r).join(", ")}</p>}
        </div>
        <Button variant="outline" size="sm" onClick={signOut}><LogOut />Sign out</Button>
      </div>
      {access.loading ? <p className="mt-6 text-muted-foreground">Loading…</p>
        : !access.isStaff ? <p className="mt-6 text-muted-foreground">This account doesn't have staff access. <Link to="/account" className="underline">Go to my bookings</Link></p>
        : (
          <>
            <nav aria-label="ERP sections" className="mt-6 flex flex-wrap gap-2 border-b pb-3">
              {TABS.filter((t) => access.can(t.perm)).map((t) => (
                <Button key={t.to} asChild variant="ghost" size="sm"><Link to={t.to} activeOptions={{ exact: true }} className="text-muted-foreground" activeProps={{ className: "bg-ink text-ink-foreground hover:bg-charcoal hover:text-ink-foreground" }}><t.icon />{t.label}</Link></Button>
              ))}
            </nav>
            <div className="mt-6"><Outlet /></div>
          </>
        )}
    </div>
  );
}
