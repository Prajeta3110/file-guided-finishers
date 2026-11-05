import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { bookingSchema } from "@/lib/forms";
import { getTariff, submitBooking } from "@/lib/forms.functions";
import { estimateFare } from "@/lib/pricing";
import { SERVICES } from "@/lib/site";
import { Confirmation, Field, fieldErrors, selectClass } from "./Field";

const BOOKABLE = SERVICES.filter((s) => s.flow === "booking");

export function BookingForm({ defaultService }: { defaultService?: string }) {
  const submit = useServerFn(submitBooking);
  const [service, setService] = useState(defaultService && BOOKABLE.some((s) => s.slug === defaultService) ? defaultService : BOOKABLE[0]?.slug ?? "hourly-driver");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const svc = BOOKABLE.find((s) => s.slug === service) ?? BOOKABLE[0];
  const needsDestination = svc?.tripType === "outstation" || svc?.tripType === "night";
  const fetchTariff = useServerFn(getTariff);
  const [city, setCity] = useState("");
  const [time, setTime] = useState("");
  const [hours, setHours] = useState(svc?.tripType === "full_day" ? 8 : 4);
  const [tariff, setTariff] = useState<Awaited<ReturnType<typeof getTariff>>>(null);
  useEffect(() => {
    const c = city.trim();
    if (c.length < 2) { setTariff(null); return; }
    let cancelled = false;
    const id = setTimeout(() => {
      fetchTariff({ data: { city: c, service_slug: service } }).then((t) => { if (!cancelled) setTariff(t); }).catch(() => { if (!cancelled) setTariff(null); });
    }, 400);
    return () => { cancelled = true; clearTimeout(id); };
  }, [city, service, fetchTariff]);
  const estimate = tariff ? estimateFare(tariff, hours, time ? Number(time.slice(0, 2)) : null, svc?.tripType === "night") : null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!svc) return;
    const f = new FormData(e.currentTarget);
    const raw = { ...Object.fromEntries(f), service_slug: service, trip_type: svc.tripType, accept_terms: f.get("accept_terms") === "on" };
    const parsed = bookingSchema.safeParse(raw);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const res = await submit({ data: parsed.data });
      setReference(res.reference);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (reference)
    return (
      <Confirmation title="Booking request received" reference={reference}>
        This is an enquiry, not a confirmed booking. Our team will confirm availability and approve the fare. Pay the mandatory 20% booking amount through Razorpay on the tracking page once your service bill is approved.
        Keep this reference to <Link to="/track" className="font-semibold text-primary underline">track your booking</Link>.
      </Confirmation>
    );

  if (!svc) return <p>No bookable services are configured.</p>;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={onSubmit} className="space-y-6 rounded-2xl border bg-card p-6 shadow-card md:p-8" noValidate>
      <div>
        <div className="text-sm font-medium">Service</div>
        <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
          {BOOKABLE.map((s) => (
            <Button type="button" variant="outline" aria-pressed={service === s.slug} key={s.slug} onClick={() => setService(s.slug)}
              className={`h-auto min-h-11 whitespace-normal rounded-lg border px-3 py-2.5 text-sm font-medium transition ${service === s.slug ? "border-primary bg-accent text-accent-foreground" : "hover:bg-muted"}`}>
              {s.title.replace(" Driver", "")}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="City" error={errors["city"]}><Input name="city" placeholder="e.g. Pune" value={city} onChange={(e) => setCity(e.target.value)} /></Field>
        <Field label="Pickup address" error={errors["pickup_address"]}><Input name="pickup_address" placeholder="House, street, area" /></Field>
        {needsDestination && (
          <Field label="Destination" error={errors["destination"]}><Input name="destination" placeholder="Where are you going?" /></Field>
        )}
        <Field label="Date" error={errors["date"]}><Input type="date" name="date" min={today} /></Field>
        <Field label="Start time" error={errors["time"]}><Input type="time" name="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
        <Field label={svc.tripType === "outstation" ? "Trip length (hours)" : "Duration (hours)"} error={errors["duration_hours"]}>
          <select name="duration_hours" className={selectClass} value={hours} onChange={(e) => setHours(Number(e.target.value))}>
            {[2, 3, 4, 5, 6, 8, 10, 12, 24, 48, 72].map((h) => <option key={h} value={h}>{h} hours</option>)}
          </select>
        </Field>
        <Field label="Car transmission" error={errors["transmission"]}>
          <select name="transmission" className={selectClass} defaultValue="manual">
            <option value="manual">Manual</option>
            <option value="automatic">Automatic</option>
            <option value="any">Not sure</option>
          </select>
        </Field>
        <Field label="Car model (optional)"><Input name="vehicle_type" placeholder="e.g. Hyundai Creta" /></Field>
        <Field label="Your name" error={errors["customer_name"]}><Input name="customer_name" autoComplete="name" /></Field>
        <Field label="Mobile number" error={errors["customer_phone"]}><Input name="customer_phone" inputMode="tel" placeholder="10-digit mobile" autoComplete="tel" /></Field>
      </div>
      <Field label="Notes for the driver (optional)"><Textarea name="notes" rows={3} placeholder="Landmark, special requirements..." /></Field>
      <div className="rounded-lg bg-muted p-4 text-sm">
        <div className="font-semibold">Price</div>
        {estimate ? (
          <>
            <dl className="mt-2 space-y-1">
              {estimate.lines.map((l) => (
                <div key={l.label} className="flex justify-between gap-4"><dt className="text-muted-foreground">{l.label}</dt><dd>₹{l.amount.toLocaleString("en-IN")}</dd></div>
              ))}
              <div className="flex justify-between gap-4 border-t pt-1 font-semibold"><dt>Estimated fare</dt><dd>₹{estimate.total.toLocaleString("en-IN")}{estimate.extraUnpriced ? " + extra hours" : ""}</dd></div>
            </dl>
            <p className="mt-2 text-xs text-muted-foreground">
              {estimate.extraUnpriced ? "Extra hours are quoted on confirmation. " : ""}Estimate for {svc.title.toLowerCase()} in {city.trim()}. Waiting, tolls, parking and outstation stay are extra where applicable; your final fare is confirmed before the booking is accepted.{tariff?.notes ? ` ${tariff.notes}` : ""}
            </p>
          </>
        ) : (
          <p className="mt-1 text-muted-foreground">
            Estimated fare — <span className="font-medium text-foreground">quoted on confirmation</span>. Tariffs vary by city and are confirmed by our team before your booking is accepted.
          </p>
        )}
      </div>
      <p className="text-sm text-muted-foreground">A verified 20% booking amount applies to the approved fare before booking confirmation. Pay through Razorpay from your booking tracking page after our team approves the service bill.</p>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="accept_terms" className="mt-1 accent-primary" />
        <span>I agree to the <Link to="/terms" className="underline">Terms</Link> and <Link to="/cancellation-policy" className="underline">Cancellation Policy</Link>.</span>
      </label>
      {errors["accept_terms"] && <p className="text-xs font-medium text-destructive">{errors["accept_terms"]}</p>}
      <Button type="submit" size="lg" className="w-full md:w-auto" disabled={loading}>{loading ? "Submitting..." : "Submit booking request"}</Button>
    </form>
  );
}
