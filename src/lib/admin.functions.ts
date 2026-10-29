import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { can, ROLES, type Permission } from "./permissions";
import { checkTransition } from "./booking-state";
import { buildOwnerAnalytics, type AnalyticsInput } from "./owner-analytics";
import type { Database } from "@/integrations/supabase/types";

type AuthCtx = { supabase: unknown; userId: string };

async function rolesOf(context: AuthCtx): Promise<string[]> {
  const sb = context.supabase as { from: (t: "user_roles") => { select: (c: string) => { eq: (k: string, v: string) => PromiseLike<{ data: { role: string }[] | null }> } } };
  const { data } = await sb.from("user_roles").select("role").eq("user_id", context.userId);
  return (data ?? []).map((r) => r.role);
}

async function requirePerm(context: AuthCtx, p: Permission) {
  const roles = await rolesOf(context);
  if (!can(roles, p)) throw new Error("You don't have permission to do this.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const getMyAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => ({ roles: await rolesOf(context) }));

const calendarDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, "Choose a valid date");

export const getOwnerAnalytics = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ from: calendarDay, to: calendarDay, city: z.string().trim().max(60) })
    .refine(d => d.from <= d.to && Date.parse(d.to) - Date.parse(d.from) < 366 * 86_400_000, "Select a period of up to 366 days").parse(input))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "analytics.view");
    // Paginate every source: do not silently report only the Data API's first page.
    const [bookings, quotes, drivers, applications, tariffs] = await Promise.all([
      (async () => { const rows: AnalyticsInput["bookings"] = []; for (let offset = 0; ; offset += 1000) {
        const result = await db.from("bookings").select("id, city, service_slug, status, created_at, start_at, driver_id, estimated_fare, customer_phone").order("id").range(offset, offset + 999);
        if (result.error) throw new Error("Could not load booking analytics"); rows.push(...result.data); if (result.data.length < 1000) return rows;
      } })(),
      (async () => { const rows: AnalyticsInput["quotes"] = []; for (let offset = 0; ; offset += 1000) {
        const result = await db.from("quote_requests").select("city, created_at, status").order("id").range(offset, offset + 999);
        if (result.error) throw new Error("Could not load quote analytics"); rows.push(...result.data); if (result.data.length < 1000) return rows;
      } })(),
      (async () => { const rows: AnalyticsInput["drivers"] = []; for (let offset = 0; ; offset += 1000) {
        const result = await db.from("drivers").select("id, full_name, city, active").order("id").range(offset, offset + 999);
        if (result.error) throw new Error("Could not load driver analytics"); rows.push(...result.data); if (result.data.length < 1000) return rows;
      } })(),
      (async () => { const rows: AnalyticsInput["applications"] = []; for (let offset = 0; ; offset += 1000) {
        const result = await db.from("driver_applications").select("city, status, licence_expiry").order("id").range(offset, offset + 999);
        if (result.error) throw new Error("Could not load verification analytics"); rows.push(...result.data); if (result.data.length < 1000) return rows;
      } })(),
      (async () => { const rows: AnalyticsInput["tariffs"] = []; for (let offset = 0; ; offset += 1000) {
        const result = await db.from("tariffs").select("city, service_slug, active").order("id").range(offset, offset + 999);
        if (result.error) throw new Error("Could not load rate analytics"); rows.push(...result.data); if (result.data.length < 1000) return rows;
      } })(),
    ]);
    return buildOwnerAnalytics({ bookings, quotes, drivers, applications, tariffs }, data);
  });

export const listOwnerQuotes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await requirePerm(context, "analytics.view");
    const rows = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await db.from("quote_requests").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 999);
      if (error) throw new Error("Could not load quote requests");
      rows.push(...data); if (data.length < 1000) return rows;
    }
  });

export const updateOwnerQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["NEW", "UNDER_REVIEW", "CONTACTED", "CLOSED"]) }).parse(input))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "analytics.view");
    const result = await db.from("quote_requests").update({ status: data.status }).eq("id", data.id).select("id").single();
    if (result.error) throw new Error("Could not update quote request");
    return { ok: true };
  });

// ---------- Bookings ----------
export const listStaffBookings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await requirePerm(context, "bookings.view");
    const bookings = [];
    for (let offset = 0; ; offset += 1000) {
      const result = await db.from("bookings").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 999);
      if (result.error) throw new Error("Could not load bookings");
      bookings.push(...result.data);
      if (result.data.length < 1000) break;
    }
    const ids = (bookings ?? []).map((b) => b.id);
    const [{ data: replies }, { data: drivers }] = await Promise.all([
      ids.length ? db.from("booking_replies").select("*").in("booking_id", ids) : Promise.resolve({ data: [] as never[] }),
      db.from("drivers").select("id, full_name, phone, city, transmissions, active").order("full_name"),
    ]);
    const replyBy = new Map((replies ?? []).map((r) => [r.booking_id, r]));
    const driverBy = new Map((drivers ?? []).map((d) => [d.id, d]));
    return {
      bookings: (bookings ?? []).map((b) => ({ ...b, reply: replyBy.get(b.id) ?? null, driver: b.driver_id ? driverBy.get(b.driver_id) ?? null : null })),
      drivers: (drivers ?? []).filter((d) => d.active),
    };
  });

export const updateBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    bookingId: z.string().uuid(),
    status: z.string().min(1).max(40).optional(),
    driverId: z.string().uuid().nullable().optional(),
    note: z.string().max(500).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "bookings.manage");
    const { data: b } = await db.from("bookings").select("id, status, driver_id").eq("id", data.bookingId).single();
    if (!b) throw new Error("Booking not found");
    let driverId = b.driver_id;
    if (data.driverId !== undefined) {
      if (data.driverId) {
        const { data: d } = await db.from("drivers").select("id, active").eq("id", data.driverId).single();
        if (!d?.active) throw new Error("That driver isn't active.");
      }
      driverId = data.driverId;
    }
    let status = b.status;
    if (data.status && data.status !== b.status) {
      const err = checkTransition(b.status, data.status, Boolean(driverId));
      if (err) return { ok: false as const, error: err };
      status = data.status;
    } else if (data.driverId && b.status === "AWAITING_ASSIGNMENT") {
      status = "ASSIGNED"; // assigning a driver moves the booking forward
    }
    // Postgres UUID parameters accept null; generated RPC types omit that nullability.
    const args = { p_id: b.id, p_expected_status: b.status, p_expected_driver: b.driver_id, p_status: status, p_driver: driverId, p_actor: context.userId, p_note: data.note ?? (driverId !== b.driver_id ? "Driver changed" : "Status updated") };
    const { error } = await db.rpc("update_booking_atomic", args as unknown as Database["public"]["Functions"]["update_booking_atomic"]["Args"]);
    if (error) return { ok: false as const, error: error.message.includes("advance") ? "The mandatory 40% advance must be verified before assignment or confirmation." : "Booking could not be updated. Refresh and try again." };
    return { ok: true as const };
  });

export const getBookingHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ bookingId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "bookings.view");
    const { data: ev } = await db.from("booking_events").select("*").eq("booking_id", data.bookingId).order("created_at");
    return ev ?? [];
  });

// ---------- Drivers ----------
export const listDriverData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await requirePerm(context, "drivers.manage");
    const [{ data: apps }, { data: drivers }] = await Promise.all([
      db.from("driver_applications").select("*").order("created_at", { ascending: false }).limit(200),
      db.from("drivers").select("*").order("created_at", { ascending: false }),
    ]);
    return { applications: apps ?? [], drivers: drivers ?? [] };
  });

export const reviewApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    applicationId: z.string().uuid(),
    decision: z.enum(["UNDER_REVIEW", "APPROVED", "REJECTED"]),
    note: z.string().max(500).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "drivers.manage");
    const { data: app } = await db.from("driver_applications").select("*").eq("id", data.applicationId).single();
    if (!app) throw new Error("Application not found");
    const { error } = await db.from("driver_applications").update({
      status: data.decision, review_note: data.note || null, reviewed_by: context.userId, reviewed_at: new Date().toISOString(),
    }).eq("id", app.id);
    if (error) throw new Error("Could not save decision");
    if (data.decision === "APPROVED") {
      await db.from("drivers").upsert({
        application_id: app.id, full_name: app.full_name, phone: app.phone, city: app.city,
        transmissions: app.transmissions, active: true, approved_by: context.userId,
      }, { onConflict: "application_id" });
    } else {
      await db.from("drivers").update({ active: false }).eq("application_id", app.id);
    }
    return { ok: true };
  });

export const setDriverActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ driverId: z.string().uuid(), active: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "drivers.manage");
    const { error } = await db.from("drivers").update({ active: data.active }).eq("id", data.driverId);
    if (error) throw new Error("Could not update driver");
    return { ok: true };
  });

// ---------- Tariffs ----------
export const listTariffs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await requirePerm(context, "tariffs.view");
    const { data } = await db.from("tariffs").select("*").order("city").order("service_slug");
    return data ?? [];
  });

const money = z.coerce.number().min(0).max(1_000_000);
export const saveTariff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid().optional(),
    city: z.string().trim().min(2).max(60),
    service_slug: z.string().min(1).max(60),
    base_amount: money,
    included_hours: z.coerce.number().int().min(1).max(744).nullable(),
    extra_hour_amount: money.nullable(),
    night_charge: money.nullable(),
    notes: z.string().max(300).nullable(),
    active: z.boolean(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "tariffs.manage");
    const { id, ...row } = data;
    const payload = { ...row, updated_by: context.userId, updated_at: new Date().toISOString() };
    const { error } = id ? await db.from("tariffs").update(payload).eq("id", id) : await db.from("tariffs").insert(payload);
    if (error) return { ok: false as const, error: error.code === "23505" ? "A tariff for this city and service already exists." : "Could not save tariff." };
    return { ok: true as const };
  });

export const deleteTariff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "tariffs.manage");
    await db.from("tariffs").delete().eq("id", data.id);
    return { ok: true };
  });

// ---------- Team ----------
export const listTeam = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await requirePerm(context, "team.manage");
    const { data: roles } = await db.from("user_roles").select("user_id, role");
    const ids = [...new Set((roles ?? []).map((r) => r.user_id))];
    const members = await Promise.all(ids.map(async (id) => {
      const { data } = await db.auth.admin.getUserById(id);
      return { id, email: data.user?.email ?? "(unknown)", roles: (roles ?? []).filter((r) => r.user_id === id).map((r) => r.role as string) };
    }));
    return members.sort((a, b) => a.email.localeCompare(b.email));
  });

export const setRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    email: z.string().trim().toLowerCase().email(),
    role: z.enum(ROLES),
    grant: z.boolean(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requirePerm(context, "team.manage");
    let userId: string | null = null;
    for (let page = 1; page <= 20 && !userId; page++) {
      const { data: list } = await db.auth.admin.listUsers({ page, perPage: 200 });
      const hit = list.users.find((u) => u.email?.toLowerCase() === data.email);
      if (hit) userId = hit.id;
      if (list.users.length < 200) break;
    }
    if (!userId) return { ok: false as const, error: "No account with that email yet. Ask them to sign up first, then try again." };
    if (!data.grant && userId === context.userId && data.role === "admin") return { ok: false as const, error: "You can't remove your own Super Admin role." };
    const { error } = data.grant
      ? await db.from("user_roles").upsert({ user_id: userId, role: data.role }, { onConflict: "user_id,role", ignoreDuplicates: true })
      : await db.from("user_roles").delete().eq("user_id", userId).eq("role", data.role);
    if (error) return { ok: false as const, error: "Could not update role." };
    return { ok: true as const };
  });

// ---------- Customer ----------
export const listMyBookings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("bookings")
      .select("id, reference, service_slug, city, pickup_address, destination, start_at, status, payment_status, created_at")
      .eq("customer_user_id", context.userId).order("created_at", { ascending: false });
    return data ?? [];
  });
