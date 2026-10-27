export type AnalyticsBooking = {
  id: string; city: string; service_slug: string; status: string; created_at: string;
  start_at: string; driver_id: string | null; estimated_fare: number | null; customer_phone: string;
};
export type AnalyticsQuote = { city: string; created_at: string; status: string };
export type AnalyticsDriver = { id: string; full_name: string; city: string; active: boolean };
export type AnalyticsApplication = { city: string; status: string; licence_expiry: string | null };
export type AnalyticsTariff = { city: string; service_slug: string; active: boolean };
export type AnalyticsInput = {
  bookings: AnalyticsBooking[]; quotes: AnalyticsQuote[]; drivers: AnalyticsDriver[];
  applications: AnalyticsApplication[]; tariffs: AnalyticsTariff[];
};
export const istDay = (value: string | number) => new Date(new Date(value).getTime() + 19_800_000).toISOString().slice(0, 10);
const normal = (value: string) => value.trim().toLowerCase();
const terminal = (status: string) => ["COMPLETED", "CANCELLED"].includes(status);
const pendingQuote = (status: string) => ["NEW", "SUBMITTED", "REQUESTED", "UNDER_REVIEW"].includes(status);
const phoneKey = (value: string) => value.replace(/\D/g, "").slice(-10);
const valueOf = (b: AnalyticsBooking) => b.estimated_fare == null ? 0 : Number(b.estimated_fare);
const percent = (n: number, total: number) => total ? Math.round(n / total * 1000) / 10 : 0;

export function buildOwnerAnalytics(input: AnalyticsInput, filter: { from: string; to: string; city: string }, now = Date.now()) {
  const cityMatch = (row: { city: string }) => !filter.city || normal(row.city) === normal(filter.city);
  const inPeriod = (created: string) => { const day = istDay(created); return day >= filter.from && day <= filter.to; };
  const days = Math.round((Date.parse(filter.to) - Date.parse(filter.from)) / 86_400_000) + 1;
  const previousTo = istDay(Date.parse(`${filter.from}T00:00:00+05:30`) - 86_400_000);
  const previousFrom = istDay(Date.parse(`${filter.from}T00:00:00+05:30`) - days * 86_400_000);
  const all = input.bookings.filter(cityMatch);
  const bookings = all.filter(b => inPeriod(b.created_at));
  const previous = all.filter(b => { const day = istDay(b.created_at); return day >= previousFrom && day <= previousTo; });
  const quotes = input.quotes.filter(q => cityMatch(q) && inPeriod(q.created_at));
  const activeDrivers = input.drivers.filter(d => cityMatch(d) && d.active);
  const completed = bookings.filter(b => b.status === "COMPLETED");
  const cancelled = bookings.filter(b => b.status === "CANCELLED");
  const valued = bookings.filter(b => b.status !== "CANCELLED" && b.estimated_fare != null);
  const counts = new Map<string, number>();
  bookings.forEach(b => { const key = phoneKey(b.customer_phone); if (key) counts.set(key, (counts.get(key) ?? 0) + 1); });
  const repeatCustomers = [...counts.values()].filter(n => n > 1).length;
  const trend = Array.from({ length: days }, (_, i) => ({ day: istDay(Date.parse(`${filter.from}T00:00:00+05:30`) + i * 86_400_000), bookings: 0, estimatedValue: 0 }));
  const byDay = new Map(trend.map(d => [d.day, d]));
  bookings.forEach(b => { const row = byDay.get(istDay(b.created_at)); if (row) { row.bookings++; if (b.status !== "CANCELLED") row.estimatedValue += valueOf(b); } });
  function group(key: (b: AnalyticsBooking) => string) {
    const rows = new Map<string, { name: string; bookings: number; completed: number; cancelled: number; estimatedValue: number; unpriced: number }>();
    bookings.forEach(b => {
      const name = key(b), k = normal(name);
      const row = rows.get(k) ?? { name, bookings: 0, completed: 0, cancelled: 0, estimatedValue: 0, unpriced: 0 };
      row.bookings++; row.completed += Number(b.status === "COMPLETED"); row.cancelled += Number(b.status === "CANCELLED");
      if (b.status !== "CANCELLED") { row.estimatedValue += valueOf(b); row.unpriced += Number(b.estimated_fare == null); }
      rows.set(k, row);
    });
    return [...rows.values()].sort((a, b) => b.bookings - a.bookings || a.name.localeCompare(b.name));
  }
  const cityReport = group(b => b.city.trim()).map(row => ({ ...row, activeDrivers: activeDrivers.filter(d => normal(d.city) === normal(row.name)).length }));
  const serviceReport = group(b => b.service_slug);
  const statusReport = [...new Set(bookings.map(b => b.status))].map(status => ({ status, count: bookings.filter(b => b.status === status).length }));
  const driverReport = input.drivers.filter(cityMatch).map(d => {
    const assigned = bookings.filter(b => b.driver_id === d.id);
    return { name: d.full_name, city: d.city, active: d.active, assigned: assigned.length, completed: assigned.filter(b => b.status === "COMPLETED").length, open: all.filter(b => b.driver_id === d.id && !terminal(b.status)).length };
  }).sort((a, b) => b.completed - a.completed || b.assigned - a.assigned);
  const open = all.filter(b => !terminal(b.status));
  const unassigned = open.filter(b => !b.driver_id);
  const dueSoon = unassigned.filter(b => Date.parse(b.start_at) <= now + 86_400_000).length;
  const review = input.applications.filter(a => cityMatch(a) && ["SUBMITTED", "UNDER_REVIEW", "NEW"].includes(a.status)).length;
  const expiring = input.applications.filter(a => cityMatch(a) && a.status === "APPROVED" && a.licence_expiry && a.licence_expiry <= istDay(now + 30 * 86_400_000)).length;
  const pendingQuotes = input.quotes.filter(q => cityMatch(q) && pendingQuote(q.status)).length;
  const activeTariffKeys = new Set(input.tariffs.filter(t => t.active).map(t => `${normal(t.city)}|${t.service_slug}`));
  const gaps = [...new Set(open.filter(b => !activeTariffKeys.has(`${normal(b.city)}|${b.service_slug}`)).map(b => `${b.city.trim()} · ${b.service_slug}`))];
  const noSupply = cityReport.filter(row => row.activeDrivers === 0).map(row => row.name);
  const actions: { key: string; priority: "Urgent" | "Review"; title: string; detail: string; count: number; to: "/staff" | "/staff/drivers" | "/staff/tariffs" | "/staff/quotes" }[] = [];
  if (dueSoon) actions.push({ key: "urgent", priority: "Urgent", title: "Assign drivers to imminent trips", detail: "Unassigned open trips starting within 24 hours, including past-due trips.", count: dueSoon, to: "/staff" });
  if (expiring) actions.push({ key: "licences", priority: "Urgent", title: "Check driver licence validity", detail: "Approved applications with licences expired or expiring within 30 days.", count: expiring, to: "/staff/drivers" });
  if (pendingQuotes) actions.push({ key: "quotes", priority: "Review", title: "Follow up quote enquiries", detail: "Review requirements and contact customers with a confirmed proposal.", count: pendingQuotes, to: "/staff/quotes" });
  if (review) actions.push({ key: "review", priority: "Review", title: "Clear driver verification queue", detail: "Review documents before manually approving any application.", count: review, to: "/staff/drivers" });
  if (gaps.length) actions.push({ key: "rates", priority: "Review", title: "Configure missing city rates", detail: gaps.slice(0, 3).join("; "), count: gaps.length, to: "/staff/tariffs" });
  if (noSupply.length) actions.push({ key: "supply", priority: "Review", title: "Build supply in demand cities", detail: `${noSupply.join(", ")}: booking demand but no active approved drivers.`, count: noSupply.length, to: "/staff/drivers" });
  if (cancelled.length) actions.push({ key: "cancel", priority: "Review", title: "Review cancelled bookings", detail: "Check booking history and customer feedback before deciding corrective action.", count: cancelled.length, to: "/staff" });
  return {
    filter, previousPeriod: { from: previousFrom, to: previousTo },
    cities: [...new Map([...input.bookings, ...input.quotes, ...input.drivers].map(r => [normal(r.city), r.city.trim()])).values()].sort(),
    kpis: { bookings: bookings.length, previousBookings: previous.length, completed: completed.length, cancelled: cancelled.length,
      completionRate: percent(completed.length, bookings.length), cancellationRate: percent(cancelled.length, bookings.length),
      estimatedValue: valued.reduce((sum, b) => sum + valueOf(b), 0), previousEstimatedValue: previous.filter(b => b.status !== "CANCELLED").reduce((sum, b) => sum + valueOf(b), 0),
      completedEstimatedValue: completed.reduce((sum, b) => sum + valueOf(b), 0), unpriced: bookings.filter(b => b.status !== "CANCELLED" && b.estimated_fare == null).length,
      averageEstimate: valued.length ? valued.reduce((sum, b) => sum + valueOf(b), 0) / valued.length : null,
      customers: counts.size, repeatCustomers, repeatRate: percent(repeatCustomers, counts.size), quotes: quotes.length,
      activeDrivers: activeDrivers.length, driversWithTrips: new Set(bookings.filter(b => b.driver_id && b.status !== "CANCELLED").map(b => b.driver_id).filter(id => activeDrivers.some(d => d.id === id))).size },
    operations: { open: open.length, unassigned: unassigned.length, dueSoon, review, pendingQuotes, expiring },
    trend, cityReport, serviceReport, statusReport, driverReport, actions,
    generatedAt: new Date(now).toISOString(),
  };
}

/** Prevent spreadsheet formula execution in exports derived from user input. */
export function csvCell(value: unknown) {
  const text = String(value ?? "");
  const safe = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}
export function toCsv(rows: unknown[][]) { return "\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n"); }