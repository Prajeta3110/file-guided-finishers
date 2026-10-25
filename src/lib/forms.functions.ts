import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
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

export const submitBooking = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => bookingSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const start = new Date(`${data.date}T${data.time}:00+05:30`);
    if (start.getTime() < Date.now() - 5 * 60_000) throw new Error("Start time must be in the future");
    const reference = makeReference();
    const { error } = await db.from("bookings").insert({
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
