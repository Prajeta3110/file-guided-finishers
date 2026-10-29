import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccess } from "@/lib/use-access";
import { ROLE_LABEL, type Permission, type Role } from "@/lib/permissions";
import { BarChart3, CalendarDays, CarFront, Coins, Users, FileText, LogOut, ListChecks, LifeBuoy, Wallet, ShieldCheck, ArrowUpRight, Target } from "lucide-react";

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

const TABS: { to: "/staff" | "/staff/analytics" | "/staff/quotes" | "/staff/drivers" | "/staff/tariffs" | "/staff/team" | "/staff/finance" | "/staff/actions" | "/staff/crm" | "/staff/employees"; label: string; perm: Permission; icon: typeof BarChart3 }[] = [
  { to: "/staff/analytics", label: "Owner overview", perm: "analytics.view", icon: BarChart3 },
  { to: "/staff/actions", label: "Action register", perm: "analytics.view", icon: ListChecks },
  { to: "/staff/finance", label: "Finance & billing", perm: "finance.view", icon: Wallet },
  { to: "/staff/crm", label: "Customers & support", perm: "support.manage", icon: LifeBuoy },
  { to: "/staff", label: "Bookings", perm: "bookings.view", icon: CalendarDays },
  { to: "/staff/quotes", label: "Quote enquiries", perm: "analytics.view", icon: FileText },
  { to: "/staff/drivers", label: "Drivers", perm: "drivers.manage", icon: CarFront },
  { to: "/staff/tariffs", label: "Tariffs", perm: "tariffs.view", icon: Coins },
  { to: "/staff/team", label: "Staff & roles", perm: "team.manage", icon: Users },
  { to: "/staff/employees", label: "People & performance", perm: "bookings.view", icon: Target },
];

function StaffLayout() {
  const access = useAccess();
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/employee/login", replace: true });
  }
  return (
    <div className="erp-workspace grid bg-muted lg:grid-cols-[224px_minmax(0,1fr)]">
      <aside className="border-r bg-card lg:sticky lg:top-0 lg:h-screen"><Link to="/" className="flex items-center gap-3 border-b px-5 py-5 font-bold"><span className="grid h-8 w-8 place-items-center rounded bg-ink text-ink-foreground"><CarFront className="h-5 w-5"/></span><span>Prajeta ERP<span className="block text-[10px] font-medium text-muted-foreground">BUSINESS WORKSPACE</span></span></Link><div className="px-3 py-4"><Button asChild className="w-full"><Link to="/book"><CalendarDays/>New booking request</Link></Button></div><nav aria-label="ERP sections" className="flex flex-wrap gap-1 px-3 pb-5 lg:flex-col">{TABS.filter(t=>access.can(t.perm) || t.to==="/staff/employees" && access.isStaff).map(t=><Button key={t.to} asChild variant="ghost" className="justify-start text-muted-foreground"><Link to={t.to} activeOptions={{exact:true}} activeProps={{className:"border-l-2 border-primary bg-muted text-foreground"}}><t.icon/>{t.label}</Link></Button>)}</nav><div className="border-t px-5 py-4 text-xs text-muted-foreground lg:absolute lg:inset-x-0 lg:bottom-0"><ShieldCheck className="mb-2 h-4 w-4"/>Permission-controlled access<Button asChild variant="link" className="mt-2 h-auto p-0 text-xs"><Link to="/">Public website<ArrowUpRight/></Link></Button></div></aside>
      <div className="min-w-0"><header className="flex flex-wrap items-center justify-between gap-3 border-b bg-card px-5 py-4 lg:px-8"><div><h1 className="text-sm font-bold">{access.can("analytics.view")?"Executive intelligence":"Operations workspace"}</h1><p className="mt-1 text-xs text-muted-foreground">{access.roles.map(r=>ROLE_LABEL[r as Role]??r).join(" · ")}</p></div><Button variant="outline" size="sm" onClick={signOut}><LogOut/>Sign out</Button></header><div className="p-5 lg:p-8">
      {access.loading ? <p className="mt-6 text-muted-foreground">Loading…</p>
        : !access.isStaff ? <p className="mt-6 text-muted-foreground">This account doesn't have staff access. <Link to="/account" className="underline">Go to my bookings</Link></p>
        : (
          <>
            <Outlet />
          </>
        )}
      </div></div></div>
  );
}
