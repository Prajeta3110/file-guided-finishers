import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { quoteSchema } from "@/lib/forms";
import { submitQuote } from "@/lib/forms.functions";
import { SERVICES } from "@/lib/site";
import { Confirmation, Field, fieldErrors, selectClass } from "./Field";

const QUOTABLE = SERVICES.filter((s) => s.flow === "quote");

export function QuoteForm({ defaultKind }: { defaultKind?: string }) {
  const submit = useServerFn(submitQuote);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = quoteSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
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
      <Confirmation title="Quote request received" reference={reference}>
        Our team will contact you to understand your requirement and share a quote. <Link to="/track" className="font-semibold text-primary underline">Track your request</Link>.
      </Confirmation>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border bg-card p-6 shadow-card md:p-8" noValidate>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Requirement">
          <select name="kind" className={selectClass} defaultValue={defaultKind ?? QUOTABLE[0]!.slug}>
            {QUOTABLE.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
          </select>
        </Field>
        <Field label="Company / society (optional)"><Input name="company" /></Field>
        <Field label="Your name" error={errors["contact_name"]}><Input name="contact_name" /></Field>
        <Field label="Mobile number" error={errors["phone"]}><Input name="phone" inputMode="tel" /></Field>
        <Field label="Email (optional)" error={errors["email"]}><Input name="email" type="email" /></Field>
        <Field label="City" error={errors["city"]}><Input name="city" /></Field>
        <Field label="Drivers needed" error={errors["drivers_needed"]}><Input name="drivers_needed" type="number" min={1} defaultValue={1} /></Field>
      </div>
      <Field label="Details (schedule, shift timings, car type)"><Textarea name="details" rows={4} /></Field>
      <Button type="submit" size="lg" disabled={loading}>{loading ? "Sending..." : "Request a quote"}</Button>
    </form>
  );
}
