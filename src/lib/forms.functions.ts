import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { estimateFare } from "./pricing";
import { bookingSchema, contactSchema, driverSchema, normalizePhone, quoteSchema, trackSchema } from "./forms";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function makeReference() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const s = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `PRJ-${s.slice(0, 4)}-${s.slice(4)}`;
}

// If the visitor is signed in, link the booking to their account (verified server-side).
async function signedInUserId(db: Awaited<ReturnType<typeof admin>>) {
  const auth = getRequestHeader("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return null;
  const { data } = await db.auth.getUser(token);
  return data.user?.id ?? null;
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function findTariff(db: Awaited<ReturnType<typeof admin>>, city: string, service: string) {
  const { data } = await db.from("tariffs")
    .select("city, service_slug, base_amount, included_hours, extra_hour_amount, night_charge, notes, active")
    .eq("service_slug", service).eq("active", true);
  const key = city.trim().toLowerCase();
  return (data ?? []).find((t) => t.city.trim().toLowerCase() === key) ?? null;
}

// Public: rates are customer-facing prices, so only active tariff figures are returned.
export const getTariff = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ city: z.string().trim().min(2).max(80), service_slug: z.string().min(1).max(60) }).parse(d))
  .handler(async ({ data }) => {
    const t = await findTariff(await admin(), data.city, data.service_slug);
    if (!t) return null;
    return { base_amount: Number(t.base_amount), included_hours: t.included_hours, extra_hour_amount: t.extra_hour_amount == null ? null : Number(t.extra_hour_amount), night_charge: t.night_charge == null ? null : Number(t.night_charge), notes: t.notes };
  });

export const submitBooking = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => bookingSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const start = new Date(`${data.date}T${data.time}:00+05:30`);
    if (start.getTime() < Date.now() - 5 * 60_000) throw new Error("Start time must be in the future");
    const reference = makeReference();
    const tariff = await findTariff(db, data.city, data.service_slug);
    const istHour = Number(data.time.slice(0, 2));
    const estimate = tariff ? estimateFare({ base_amount: Number(tariff.base_amount), included_hours: tariff.included_hours, extra_hour_amount: tariff.extra_hour_amount == null ? null : Number(tariff.extra_hour_amount), night_charge: tariff.night_charge == null ? null : Number(tariff.night_charge) }, data.duration_hours, istHour, data.trip_type === "night") : null;
    const { error } = await db.from("bookings").insert({
      estimated_fare: estimate && !estimate.extraUnpriced ? estimate.total : null,
      reference,
      service_slug: data.service_slug,
      city: data.city,
      pickup_address: data.pickup_address,
      destination: data.destination || null,
      start_at: start.toISOString(),
      duration_hours: data.duration_hours,
      trip_type: data.trip_type ?? null,
      transmission: data.transmission,
      vehicle_type: data.vehicle_type || null,
      notes: data.notes || null,
      customer_name: data.customer_name,
      customer_phone: normalizePhone(data.customer_phone),
      customer_user_id: await signedInUserId(db),
    });
    if (error) {
      console.error(error);
      throw new Error("Could not save your booking. Please try again.");
    }
    return { reference };
  });

export const submitQuote = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => quoteSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const reference = makeReference();
    const { error } = await db.from("quote_requests").insert({
      ...data,
      reference,
      phone: normalizePhone(data.phone),
      company: data.company || null,
      email: data.email || null,
      details: data.details || null,
    });
    if (error) {
      console.error(error);
      throw new Error("Could not save your request. Please try again.");
    }
    return { reference };
  });

export const submitDriverApplication = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => driverSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const reference = makeReference();
    const { error } = await db.from("driver_applications").insert({
      ...data,
      reference,
      phone: normalizePhone(data.phone),
      email: data.email || null,
      preferred_areas: data.preferred_areas || null,
      availability: data.availability ?? null,
      id_last4: data.id_last4.toUpperCase(),
      status: "SUBMITTED",
    });
    if (error) {
      console.error(error);
      throw new Error("Could not save your application. Please try again.");
    }
    return { reference };
  });

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from("contact_messages").insert({
      ...data,
      phone: normalizePhone(data.phone),
      email: data.email || null,
    });
    if (error) throw new Error("Could not send your message.");
    return { ok: true };
  });

// Looks up by reference AND phone so references alone can't reveal anything.
export const trackReference = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => trackSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const phone = normalizePhone(data.phone);
    const b = await db
      .from("bookings")
      .select("reference, service_slug, city, start_at, status, payment_status")
      .eq("reference", data.reference)
      .eq("customer_phone", phone)
      .maybeSingle();
    if (b.data) return { ...b.data, kind: "booking" as const };
    const q = await db
      .from("quote_requests")
      .select("reference, service:kind, city, status, created_at")
      .eq("reference", data.reference)
      .eq("phone", phone)
      .maybeSingle();
    if (q.data) return { ...q.data, kind: "quote" as const };
    const d = await db
      .from("driver_applications")
      .select("reference, city, status, created_at")
      .eq("reference", data.reference)
      .eq("phone", phone)
      .maybeSingle();
    if (d.data) return { ...d.data, kind: "driver" as const };
    return null;
  });
