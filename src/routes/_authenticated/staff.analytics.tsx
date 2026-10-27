import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, ArrowRight, Download, RefreshCw, Printer, CalendarDays, IndianRupee, CheckCircle2, Users, CarFront, AlertTriangle, FileText, CircleHelp } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getOwnerAnalytics } from "@/lib/admin.functions";
import { istDay, toCsv } from "@/lib/owner-analytics";
import { BOOKING_STATUS_LABEL, SERVICES } from "@/lib/site";
import { seo } from "@/lib/seo";

type Filters = { from: string; to: string; city: string };
function defaultPeriod(days = 30): Filters {
  const now = Date.now();
  return { from: istDay(now - (days - 1) * 86_400_000), to: istDay(now), city: "" };
}
const analyticsQuery = (filter: Filters) => queryOptions({ queryKey: ["owner-analytics", filter], queryFn: () => getOwnerAnalytics({ data: filter }), staleTime: 60_000 });
export const Route = createFileRoute("/_authenticated/staff/analytics")({
  validateSearch: (search: Record<string, unknown>): Filters => {
    const defaults = defaultPeriod();
    return { from: typeof search["from"] === "string" ? search["from"] : defaults.from,
      to: typeof search["to"] === "string" ? search["to"] : defaults.to,
      city: typeof search["city"] === "string" ? search["city"].slice(0, 60) : "" };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(analyticsQuery(deps)),
  head: () => ({ ...seo("Owner business overview", "Prajeta owner analytics, city and service performance, driver reports and priority business actions."), }),
  pendingComponent: () => <div className="py-16 text-center text-muted-foreground">Loading your business overview…</div>,
  errorComponent: ({ error }) => <AnalyticsError message={error instanceof Error ? error.message : "Could not load the report."} />,
  notFoundComponent: () => <p>This report could not be found.</p>,
  component: OwnerAnalyticsPage,
});
function AnalyticsError({ message }: { message: string }) {
  const router = useRouter();
  return <div role="alert" className="space-y-4 py-8"><h2 className="text-xl font-semibold">Business overview unavailable</h2><p className="text-muted-foreground">{message}</p><Button variant="outline" onClick={() => router.invalidate()}><RefreshCw />Try again</Button></div>;
}
const number = (value: number) => value.toLocaleString("en-IN");
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const serviceName = (slug: string) => SERVICES.find(s => s.slug === slug)?.title ?? slug;
function comparison(current: number, previous: number) {
  if (!previous) return current ? "No previous-period baseline" : "No change vs previous period";
  return `${Math.abs((current - previous) / previous * 100).toFixed(1)}% ${current >= previous ? "up" : "down"} vs previous period`;
}
function download(rows: unknown[][], name: string) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url);
}

function OwnerAnalyticsPage() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const { data: report, isFetching } = useSuspenseQuery(analyticsQuery(filters));
  const [exportType, setExportType] = useState("summary");
  const [draft, setDraft] = useState(filters);
  const [filterError, setFilterError] = useState("");
  const k = report.kpis;
  const changeFilter = (next: Filters) => { setDraft(next); setFilterError(""); void navigate({ search: next }); };
  function apply(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.from || !draft.to || draft.from > draft.to || Date.parse(draft.to) - Date.parse(draft.from) >= 366 * 86_400_000) {
      setFilterError("Choose a valid date range of up to 366 days."); return;
    }
    changeFilter(draft);
  }
  function exportReport() {
    const header: unknown[][] = [["Prajeta business report"], ["From (IST)", filters.from, "To (IST)", filters.to, "City", filters.city || "All cities"], ["Generated at", report.generatedAt], ["Basis", "Booking creation dates; current status. Amounts are estimates, not collected revenue."], []];
    let rows: unknown[][];
    if (exportType === "cities") rows = [["City", "Bookings", "Completed", "Cancelled", "Estimated value (INR)", "Unpriced bookings", "Active drivers (current)"], ...report.cityReport.map(r => [r.name, r.bookings, r.completed, r.cancelled, r.estimatedValue, r.unpriced, r.activeDrivers])];
    else if (exportType === "services") rows = [["Service", "Bookings", "Completed", "Cancelled", "Estimated value (INR)", "Unpriced bookings"], ...report.serviceReport.map(r => [serviceName(r.name), r.bookings, r.completed, r.cancelled, r.estimatedValue, r.unpriced])];
    else if (exportType === "drivers") rows = [["Driver", "City", "Currently active", "Assigned in cohort", "Completed in cohort", "Open assignments (all dates)"], ...report.driverReport.map(r => [r.name, r.city, r.active, r.assigned, r.completed, r.open])];
    else if (exportType === "actions") rows = [["Priority", "Action", "Count", "Detail"], ...report.actions.map(r => [r.priority, r.title, r.count, r.detail])];
    else rows = [["Metric", "Value"], ["Bookings", k.bookings], ["Previous period bookings", k.previousBookings], ["Completed bookings", k.completed], ["Cancellation rate (%)", k.cancellationRate], ["Estimated booking value (INR)", k.estimatedValue], ["Completed booking estimated value (INR)", k.completedEstimatedValue], ["Unpriced bookings", k.unpriced], ["Average estimate (INR)", k.averageEstimate], ["Unique customers", k.customers], ["Repeat customers", k.repeatCustomers], ["Active drivers (current)", k.activeDrivers], ["Quote enquiries", k.quotes], [], ["Day (IST)", "Bookings", "Estimated value (INR)"], ...report.trend.map(r => [r.day, r.bookings, r.estimatedValue])];
    download([...header, ...rows], `prajeta-${exportType}-${filters.from}-${filters.to}.csv`);
  }

  return <div className="owner-report space-y-8">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Business intelligence</p><h2 className="mt-2 text-3xl font-semibold tracking-normal">Business at a glance</h2><p className="mt-2 text-sm text-muted-foreground">{filters.from} — {filters.to} · {filters.city || "All cities"} · India Standard Time</p></div>
      <div className="report-controls flex items-center gap-2">
        <Button variant="outline" size="icon" title="Refresh business data" aria-label="Refresh business data" disabled={isFetching} onClick={() => qc.refetchQueries({ queryKey: ["owner-analytics", filters] })}><RefreshCw className={isFetching ? "animate-spin" : ""} /></Button>
        <Button variant="outline" size="icon" title="Print business report" aria-label="Print business report" onClick={() => window.print()}><Printer /></Button>
        <Select value={exportType} onValueChange={setExportType}><SelectTrigger className="w-36" aria-label="Export report type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="summary">Summary</SelectItem><SelectItem value="cities">Cities</SelectItem><SelectItem value="services">Services</SelectItem><SelectItem value="drivers">Drivers</SelectItem><SelectItem value="actions">Action plan</SelectItem></SelectContent></Select>
        <Button onClick={exportReport} size="sm"><Download />Export</Button>
      </div>
    </div>

    <div className="report-controls border-y py-4">
      <form onSubmit={apply} className="flex flex-wrap items-end gap-3">
        <label className="space-y-1.5 text-xs font-medium">From<Input aria-label="Report start date" type="date" className="mt-1.5 w-40" value={draft.from} onChange={e => setDraft({ ...draft, from: e.target.value })} required /></label>
        <label className="space-y-1.5 text-xs font-medium">To<Input aria-label="Report end date" type="date" className="mt-1.5 w-40" value={draft.to} onChange={e => setDraft({ ...draft, to: e.target.value })} required /></label>
        <div className="min-w-40 space-y-1.5"><span className="text-xs font-medium">City</span><Select value={draft.city || "all"} onValueChange={value => setDraft({ ...draft, city: value === "all" ? "" : value })}><SelectTrigger aria-label="Report city"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All cities</SelectItem>{report.cities.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}</SelectContent></Select></div>
        <Button type="submit" variant="secondary">Apply</Button>
        <div className="flex gap-1 sm:ml-auto">{[7, 30, 90].map(days => <Button key={days} type="button" size="sm" variant="ghost" onClick={() => changeFilter({ ...defaultPeriod(days), city: filters.city })}>{days} days</Button>)}</div>
      </form>
      {filterError && <p role="alert" className="mt-2 text-sm text-destructive">{filterError}</p>}
    </div>

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Metric label="Booking requests" value={number(k.bookings)} icon={<CalendarDays />} detail={comparison(k.bookings, k.previousBookings)} direction={k.bookings >= k.previousBookings ? "up" : "down"} />
      <Metric label="Estimated booking value" value={money(k.estimatedValue)} icon={<IndianRupee />} detail={comparison(k.estimatedValue, k.previousEstimatedValue)} direction={k.estimatedValue >= k.previousEstimatedValue ? "up" : "down"} accent />
      <Metric label="Completed bookings" value={number(k.completed)} icon={<CheckCircle2 />} detail={`${k.completionRate}% of requests in this cohort`} />
      <Metric label="Cancellation rate" value={`${k.cancellationRate}%`} icon={<AlertTriangle />} detail={`${number(k.cancelled)} cancelled booking${k.cancelled === 1 ? "" : "s"}`} />
      <Metric label="Unique customers" value={number(k.customers)} icon={<Users />} detail={`${k.repeatRate}% placed multiple requests this period`} />
      <Metric label="Active approved drivers" value={number(k.activeDrivers)} icon={<CarFront />} detail={`${k.driversWithTrips} assigned a non-cancelled trip in this cohort`} />
      <Metric label="Quote enquiries" value={number(k.quotes)} icon={<FileText />} detail={`${report.operations.pendingQuotes} currently awaiting follow-up`} />
      <Metric label="Average fare estimate" value={k.averageEstimate == null ? "—" : money(k.averageEstimate)} icon={<IndianRupee />} detail={`${k.unpriced} non-cancelled booking${k.unpriced === 1 ? "" : "s"} without an estimate`} />
    </div>

    <div className="flex items-start gap-3 border-l-2 border-primary bg-muted/50 px-4 py-3 text-xs leading-relaxed text-muted-foreground"><CircleHelp className="mt-0.5 size-4 shrink-0" /><p>Period metrics use booking creation dates and current statuses, not completion dates. Estimated value excludes cancelled bookings and missing fares; it is not money collected. Prior comparison: {report.previousPeriod.from} — {report.previousPeriod.to}. Driver counts and action queues are live snapshots.</p></div>

    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <section className="min-w-0"><SectionTitle title="Booking demand" subtitle="Daily requests · selected period" />
        <div className="mt-5 h-64 w-full" aria-label="Daily booking demand chart">
          {k.bookings ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={report.trend} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="day" tickFormatter={value => String(value).slice(5)} minTickGap={40} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: "var(--card)", color: "var(--foreground)", borderColor: "var(--border)", borderRadius: 6 }} labelFormatter={label => `${label} (IST)`} /><Area type="monotone" name="Bookings" dataKey="bookings" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.1} strokeWidth={2} /></AreaChart></ResponsiveContainer> : <Empty title="No booking activity in this period" detail="Your first customer request will appear here." />}
        </div>
      </section>
      <section><SectionTitle title="Booking pipeline" subtitle="Current status of requests created in this period" /><div className="mt-5 space-y-4">{report.statusReport.length ? report.statusReport.map(r => <div key={r.status}><div className="mb-1.5 flex justify-between gap-3 text-xs"><span>{BOOKING_STATUS_LABEL[r.status] ?? r.status}</span><strong>{r.count}</strong></div><progress className={`report-progress h-1.5 w-full ${r.status === "CANCELLED" ? "report-progress-alert" : ""}`} value={r.count} max={Math.max(k.bookings, 1)} aria-label={`${BOOKING_STATUS_LABEL[r.status] ?? r.status}: ${r.count}`} /></div>) : <Empty title="No pipeline records" detail="Status counts appear after requests arrive." />}</div></section>
    </div>

    <section className="border-y py-7"><div className="flex flex-wrap items-start justify-between gap-3"><SectionTitle title="Priority action plan" subtitle="Live business queues · all booking dates · selected city" /><span className="text-xs text-muted-foreground">{report.actions.length} priorities</span></div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">{report.actions.map((action, index) => <article key={action.key} className="flex gap-4 rounded-md border bg-card p-4"><span className="mt-0.5 font-mono text-sm text-muted-foreground">{String(index + 1).padStart(2, "0")}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><span className={`text-xs font-semibold ${action.priority === "Urgent" ? "text-destructive" : "text-muted-foreground"}`}>{action.priority} · {number(action.count)}</span><Button asChild variant="ghost" size="icon"><Link to={action.to} title={`Open: ${action.title}`} aria-label={`Open: ${action.title}`}><ArrowRight /></Link></Button></div><h4 className="text-sm font-semibold tracking-normal">{action.title}</h4><p className="mt-2 break-words text-xs leading-relaxed text-muted-foreground">{action.detail}</p></div></article>)}</div>
      {!report.actions.length && <div className="mt-4 flex items-start gap-3 bg-muted/50 p-4"><CheckCircle2 className="size-5 text-success" /><div><p className="text-sm font-medium">No flagged actions</p><p className="mt-1 text-xs text-muted-foreground">{k.bookings ? "No priorities identified from the recorded queues." : "No business records in this view yet; availability and business performance are not established."}</p></div></div>}
      <div className="mt-5 grid gap-4 border-t pt-4 sm:grid-cols-4">{[["Open bookings", report.operations.open], ["Awaiting a driver", report.operations.unassigned], ["Driver reviews", report.operations.review], ["Quote follow-ups", report.operations.pendingQuotes]].map(([label, count]) => <div key={label}><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold">{count}</p></div>)}</div>
    </section>

    <section><SectionTitle title="Performance reports" subtitle="Compare demand, service mix and driver assignments" />
      <Tabs defaultValue="cities" className="mt-4"><TabsList className="report-controls mb-4"><TabsTrigger value="cities">Cities</TabsTrigger><TabsTrigger value="services">Services</TabsTrigger><TabsTrigger value="drivers">Drivers</TabsTrigger></TabsList>
        <TabsContent value="cities"><ReportTable headers={["City", "Requests", "Completed", "Cancelled", "Est. value", "Unpriced", "Active drivers"]} rows={report.cityReport.map(r => [r.name, r.bookings, r.completed, r.cancelled, money(r.estimatedValue), r.unpriced, r.activeDrivers])} empty="No city demand recorded in this period." /></TabsContent>
        <TabsContent value="services"><ReportTable headers={["Service", "Requests", "Completed", "Cancelled", "Est. value", "Unpriced"]} rows={report.serviceReport.map(r => [serviceName(r.name), r.bookings, r.completed, r.cancelled, money(r.estimatedValue), r.unpriced])} empty="No service demand recorded in this period." /></TabsContent>
        <TabsContent value="drivers"><ReportTable headers={["Driver", "City", "Current status", "Assigned in cohort", "Completed in cohort", "Open · all dates"]} rows={report.driverReport.map(r => [r.name, r.city, r.active ? "Active" : "Paused", r.assigned, r.completed, r.open])} empty="No approved drivers recorded for this city." /><p className="mt-3 text-xs text-muted-foreground">Assignments are based on the currently linked driver, not historical driver changes. These counts are not working hours or utilisation.</p></TabsContent>
      </Tabs>
    </section>

    <section className="grid gap-6 border-t pt-6 md:grid-cols-2"><div><h3 className="text-base font-semibold tracking-normal">Financial reporting readiness</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Recorded fare estimates support demand planning. Collections, outstanding balances, driver payouts, expenses, profit and tax reports require verified payment and accounting records; those are not connected yet.</p></div><div className="grid grid-cols-2 gap-4"><div><p className="text-xs text-muted-foreground">Completed booking estimates</p><p className="mt-2 text-xl font-semibold">{money(k.completedEstimatedValue)}</p><p className="mt-1 text-xs text-muted-foreground">Not collected revenue</p></div><div><p className="text-xs text-muted-foreground">Actual revenue / profit</p><p className="mt-2 text-xl font-semibold">Not available</p><p className="mt-1 text-xs text-muted-foreground">Payment & expense records needed</p></div></div></section>
    <p className="text-xs text-muted-foreground">Updated {new Date(report.generatedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST · Restricted to Super Admin accounts</p>
  </div>;
}
function Metric({ label, value, icon, detail, direction, accent = false }: { label: string; value: string; icon: ReactNode; detail: string; direction?: "up" | "down"; accent?: boolean }) {
  return <article className={`min-w-0 rounded-md border p-5 ${accent ? "bg-ink text-ink-foreground" : "bg-card"}`}><div className={`flex items-center justify-between gap-3 text-xs ${accent ? "text-ink-foreground/70" : "text-muted-foreground"}`}><span>{label}</span><span className="[&_svg]:size-4">{icon}</span></div><p className="mt-4 break-words text-2xl font-semibold tabular-nums">{value}</p><p className={`mt-3 flex items-start gap-1 text-xs leading-relaxed ${accent ? "text-ink-foreground/70" : "text-muted-foreground"}`}>{direction && (direction === "up" ? <ArrowUpRight className="size-3.5 shrink-0" /> : <ArrowDownRight className="size-3.5 shrink-0" />)}{detail}</p></article>;
}
function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) { return <div><h3 className="text-lg font-semibold tracking-normal">{title}</h3><p className="mt-1 text-xs text-muted-foreground">{subtitle}</p></div>; }
function Empty({ title, detail }: { title: string; detail: string }) { return <div className="flex h-full min-h-32 flex-col items-center justify-center gap-2 text-center"><CalendarDays className="size-6 text-muted-foreground" /><p className="text-sm font-medium">{title}</p><p className="text-xs text-muted-foreground">{detail}</p></div>; }
function ReportTable({ headers, rows, empty }: { headers: string[]; rows: (string | number)[][]; empty: string }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-y bg-muted/50"><tr>{headers.map((h, i) => <th key={h} className={`px-3 py-3 text-xs font-medium text-muted-foreground ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index} className="border-b">{row.map((cell, i) => <td key={i} className={`px-3 py-3 tabular-nums ${i ? "text-right" : "font-medium"}`}>{typeof cell === "number" ? number(cell) : cell}</td>)}</tr>)}</tbody></table>{!rows.length && <p className="py-8 text-center text-sm text-muted-foreground">{empty}</p>}</div>;
}