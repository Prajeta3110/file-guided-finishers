import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { SERVICES, SITE } from "./site";

type Booking = {
  reference: string; service_slug: string; city: string; pickup_address: string; destination: string | null;
  start_at: string; duration_hours: number | null; trip_type: string | null; transmission: string;
  vehicle_type: string | null; notes: string | null; customer_name: string;
};

const INSTRUCTIONS = `You draft short, warm WhatsApp replies from ${SITE.name}, a driver service (drivers for the customer's own car), to customers who just requested a booking.
Rules:
- Address the customer by first name. Confirm the trip details back to them clearly (service, date/time in IST, pickup, destination if any, duration, car transmission).
- Say the request is received and the team is assigning a verified driver; driver details will be shared before the trip.
- NEVER state prices, fares, discounts, driver names, ETAs or guarantees. If fare comes up, say the fare will be confirmed before the trip.
- If something important seems missing or unclear (e.g. no destination for outstation), politely ask for it.
- Include the booking reference. End with a short sign-off from "Team ${SITE.name}".
- Plain text only, under 120 words, no markdown.`;

export async function generateReplyDraft(b: Booking): Promise<{ text: string } | { error: string }> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return { error: "AI is not configured." };
  const service = SERVICES.find((s) => s.slug === b.service_slug)?.title ?? b.service_slug;
  const when = new Date(b.start_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" });
  const details = [
    `Reference: ${b.reference}`, `Customer: ${b.customer_name}`, `Service: ${service}`, `City: ${b.city}`,
    `Start: ${when} IST`, `Pickup: ${b.pickup_address}`, `Destination: ${b.destination ?? "not given"}`,
    `Duration (hours): ${b.duration_hours ?? "not given"}`, `Trip type: ${b.trip_type ?? "not given"}`,
    `Transmission: ${b.transmission}`, `Vehicle: ${b.vehicle_type ?? "not given"}`,
    `Customer notes: ${b.notes ?? "none"}`,
  ].join("\n");

  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });
  try {
    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      instructions: INSTRUCTIONS,
      messages: [{ role: "user", content: `Draft the reply for this booking:\n${details}` }],
      maxRetries: 0,
      providerOptions: {
        openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] },
      },
    });
    const text = (await result.text).trim();
    if (!text) return { error: "The AI returned an empty draft." };
    return { text };
  } catch (e) {
    console.error("reply draft failed", e);
    const status = (e as { statusCode?: number }).statusCode;
    if (status === 402) return { error: "AI credits have run out. Add credits to keep drafting replies." };
    if (status === 429) return { error: "Too many requests right now. Try again in a minute." };
    return { error: "Could not draft a reply. Please try again." };
  }
}
