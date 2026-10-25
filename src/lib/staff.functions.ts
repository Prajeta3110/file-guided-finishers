import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { can } from "./permissions";

type Ctx = { supabase: unknown; userId: string };

async function requireStaff(context: Ctx) {
  const sb = context.supabase as { from: (t: "user_roles") => { select: (c: string) => { eq: (k: string, v: string) => PromiseLike<{ data: { role: string }[] | null }> } } };
  const { data } = await sb.from("user_roles").select("role").eq("user_id", context.userId);
  if (!can((data ?? []).map((r) => r.role), "bookings.manage")) throw new Error("Forbidden");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const listBookingsWithReplies = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await requireStaff(context as unknown as Ctx);
    const { data: bookings, error } = await db.from("bookings").select("*").order("created_at", { ascending: false }).limit(100);
    if (error) throw new Error("Could not load bookings");
    const ids = (bookings ?? []).map((b) => b.id);
    const { data: replies } = ids.length
      ? await db.from("booking_replies").select("*").in("booking_id", ids)
      : { data: [] };
    const byId = new Map((replies ?? []).map((r) => [r.booking_id, r]));
    return (bookings ?? []).map((b) => ({ ...b, reply: byId.get(b.id) ?? null }));
  });

export const draftBookingReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ bookingId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireStaff(context as unknown as Ctx);
    const { data: b } = await db.from("bookings").select("*").eq("id", data.bookingId).single();
    if (!b) throw new Error("Booking not found");
    const { generateReplyDraft } = await import("./reply-draft.server");
    const result = await generateReplyDraft(b);
    if ("error" in result) return { ok: false as const, error: result.error };
    const { error } = await db.from("booking_replies").upsert({
      booking_id: b.id, draft: result.text, status: "draft", sent_at: null,
      updated_by: context.userId, updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Could not save draft");
    return { ok: true as const, draft: result.text };
  });

export const saveBookingReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ bookingId: z.string().uuid(), draft: z.string().min(1).max(4000), markSent: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await requireStaff(context as unknown as Ctx);
    const { error } = await db.from("booking_replies").upsert({
      booking_id: data.bookingId, draft: data.draft,
      status: data.markSent ? "sent" : "draft",
      sent_at: data.markSent ? new Date().toISOString() : null,
      updated_by: context.userId, updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Could not save reply");
    return { ok: true };
  });
