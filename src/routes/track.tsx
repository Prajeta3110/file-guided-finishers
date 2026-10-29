import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHero, Section } from "@/components/site/Layout";
import { Field, fieldErrors } from "@/components/site/Field";
import { trackSchema } from "@/lib/forms";
import { trackReference } from "@/lib/forms.functions";
import { BOOKING_STATUS_LABEL, getService } from "@/lib/site";
import { seo } from "@/lib/seo";
import { BookingPayment } from "@/components/site/BookingPayment";

export const Route = createFileRoute("/track")({
  head: () => seo("Track Booking", "Check the status of your Prajeta booking, quote request or driver application."),
  component: Track,
});

type Result = Awaited<ReturnType<typeof trackReference>>;

function Track() {
  const track = useServerFn(trackReference);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | undefined>();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = trackSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error.issues));
    setErrors({});
    setLoading(true);
    try { setResult(await track({ data: parsed.data })); setPhone(parsed.data.phone); } catch { setErrors({ reference: "Could not check this reference. Please try again." }); } finally { setLoading(false); }
  }

  return (
    <>
      <PageHero eyebrow="Track" title="Track your booking">Enter your reference and the mobile number you used.</PageHero>
      <Section className="max-w-2xl">
        <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-6 shadow-card" noValidate>
          <Field label="Reference" error={errors["reference"]}><Input name="reference" placeholder="PRJ-XXXX-XXXX" className="uppercase" /></Field>
          <Field label="Mobile number" error={errors["phone"]}><Input name="phone" inputMode="tel" /></Field>
          <Button type="submit" disabled={loading}>{loading ? "Checking..." : "Check status"}</Button>
        </form>
        {result === null && <p className="mt-6 rounded-xl bg-muted p-5 text-sm">No record matches that reference and mobile number.</p>}
        {result && (
          <div className="mt-6 rounded-2xl border p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold">{result.reference}</span>
              <Badge>{BOOKING_STATUS_LABEL[result.status] ?? result.status}</Badge>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <dt className="text-muted-foreground">Type</dt>
              <dd>{result.kind === "booking" ? getService(result.service_slug)?.title ?? "Booking" : result.kind === "quote" ? getService(result.service)?.title ?? "Quote request" : "Driver application"}</dd>
              <dt className="text-muted-foreground">City</dt><dd>{result.city}</dd>
              {result.kind === "booking" && (<>
                <dt className="text-muted-foreground">Scheduled</dt>
                <dd>{new Date(result.start_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</dd>
                <dt className="text-muted-foreground">Payment</dt><dd className="capitalize">{result.payment_status.toLowerCase()}</dd>
              </>)}
            </dl>
            {result.kind === "booking" && <BookingPayment reference={result.reference} phone={phone} />}
          </div>
        )}
      </Section>
    </>
  );
}
