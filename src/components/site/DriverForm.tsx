import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { driverSchema } from "@/lib/forms";
import { submitDriverApplication } from "@/lib/forms.functions";
import { SERVICES } from "@/lib/site";
import { Confirmation, Field, fieldErrors, selectClass } from "./Field";

export function DriverForm() {
  const submit = useServerFn(submitDriverApplication);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const raw = {
      ...Object.fromEntries(f),
      transmissions: f.getAll("transmissions"),
      services: f.getAll("services"),
      consent: f.get("consent") === "on",
    };
    const parsed = driverSchema.safeParse(raw);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error.issues));
    setErrors({});
    setLoading(true);
    try {
      setReference((await submit({ data: parsed.data })).reference);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (reference)
    return (
      <Confirmation title="Application submitted" reference={reference}>
        Status: <b>Submitted</b>. Our verification team will call you to collect and check your original documents.
        Uploading or submitting details does not make you verified. <Link to="/track" className="font-semibold text-primary underline">Track your application</Link>.
      </Confirmation>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-8 rounded-2xl border bg-card p-6 shadow-card md:p-8" noValidate>
      <Group title="Personal details">
        <Field label="Full name" error={errors["full_name"]}><Input name="full_name" /></Field>
        <Field label="Mobile number" error={errors["phone"]}><Input name="phone" inputMode="tel" /></Field>
        <Field label="Email (optional)" error={errors["email"]}><Input name="email" type="email" /></Field>
        <Field label="Current city" error={errors["city"]}><Input name="city" /></Field>
        <Field label="Preferred areas (optional)"><Input name="preferred_areas" placeholder="e.g. Baner, Wakad" /></Field>
        <Field label="Driving experience (years)" error={errors["experience_years"]}><Input name="experience_years" type="number" min={0} /></Field>
      </Group>
      <Group title="Licence & identity">
        <Field label="Driving licence number" error={errors["licence_number"]}><Input name="licence_number" /></Field>
        <Field label="Licence expiry date" error={errors["licence_expiry"]}><Input name="licence_expiry" type="date" /></Field>
        <Field label="ID document type">
          <select name="id_type" className={selectClass}>
            <option value="aadhaar">Aadhaar</option><option value="pan">PAN</option>
            <option value="voter_id">Voter ID</option><option value="passport">Passport</option>
          </select>
        </Field>
        <Field label="Last 4 characters of ID" error={errors["id_last"]4} hint="We never ask for the full number online."><Input name="id_last4" maxLength={4} /></Field>
        <Field label="Police verification">
          <select name="police_verification" className={selectClass}>
            <option value="not_started">Not started</option><option value="applied">Applied</option><option value="completed">Completed</option>
          </select>
        </Field>
        <Field label="Availability">
          <select name="availability" className={selectClass}>
            <option>Full-time</option><option>Part-time</option><option>Weekends</option><option>Nights</option>
          </select>
        </Field>
      </Group>
      <div>
        <div className="text-sm font-medium">Cars you can drive</div>
        <div className="mt-2 flex gap-4 text-sm">
          {["manual", "automatic"].map((t) => (
            <label key={t} className="flex items-center gap-2 capitalize"><input type="checkbox" name="transmissions" value={t} className="accent-primary" /> {t}</label>
          ))}
        </div>
        {errors["transmissions"] && <p className="mt-1 text-xs font-medium text-destructive">{errors["transmissions"]}</p>}
      </div>
      <div>
        <div className="text-sm font-medium">Services you'd like to do</div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
          {SERVICES.map((s) => (
            <label key={s.slug} className="flex items-center gap-2"><input type="checkbox" name="services" value={s.slug} className="accent-primary" /> {s.title}</label>
          ))}
        </div>
        {errors["services"] && <p className="mt-1 text-xs font-medium text-destructive">{errors["services"]}</p>}
      </div>
      <div className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
        Documents (licence, ID, police verification) are collected and checked by our verification team after you submit.
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" className="mt-1 accent-primary" />
        <span>I confirm these details are true and agree to background checks and the <Link to="/driver-terms" className="underline">Driver Partner Terms</Link>.</span>
      </label>
      {errors["consent"] && <p className="text-xs font-medium text-destructive">{errors["consent"]}</p>}
      <Button type="submit" size="lg" disabled={loading}>{loading ? "Submitting..." : "Submit application"}</Button>
    </form>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </div>
  );
}
