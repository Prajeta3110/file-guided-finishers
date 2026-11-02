import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHero, Section } from "@/components/site/Layout";
import { Field, fieldErrors } from "@/components/site/Field";
import { contactSchema } from "@/lib/forms";
import { submitContact } from "@/lib/forms.functions";
import { PLACEHOLDER, SITE, whatsappHref } from "@/lib/site";
import { seo } from "@/lib/seo";
import heroContact from "@/assets/hero-contact.jpg";

export const Route = createFileRoute("/contact")({
  head: () => seo("Contact Us", "Get in touch with the Prajeta team for bookings, support or partnerships."),
  component: Contact,
});

function Contact() {
  const send = useServerFn(submitContact);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const wa = whatsappHref();
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = contactSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error.issues));
    setErrors({});
    try { await send({ data: parsed.data }); setSent(true); } catch { toast.error("Could not send. Please try again."); }
  }
  return (
    <>
      <PageHero eyebrow="Contact us" title="Let's Make Your Next Journey Easier." image={{ src: heroContact, alt: "A friendly customer-support executive with a headset at a modern office desk" }}>Have a booking requirement, corporate enquiry or question about our services? We would be happy to hear from you — customer support, corporate enquiries and driver partner enquiries are all welcome.</PageHero>
      <Section className="grid gap-10 md:grid-cols-2">
        <div className="space-y-4 text-sm">
          <Info k="Phone" v={SITE.phone || PLACEHOLDER} />
          <Info k="WhatsApp" v={wa ? <a className="text-primary underline" href={wa}>Chat with us</a> : PLACEHOLDER} />
          <Info k="Email" v={SITE.email ? <a className="text-primary underline break-all" href={`mailto:${SITE.email}`}>{SITE.email}</a> : PLACEHOLDER} />
          <Info k="Office" v={SITE.address || PLACEHOLDER} />
        </div>
        {sent ? (
          <div className="rounded-2xl border p-8 text-center"><h2 className="text-xl font-bold">Message sent</h2><p className="mt-2 text-muted-foreground">We'll get back to you soon.</p></div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-6 shadow-card" noValidate>
            <Field label="Name" error={errors["name"]}><Input name="name" /></Field>
            <Field label="Mobile number" error={errors["phone"]}><Input name="phone" inputMode="tel" /></Field>
            <Field label="Email (optional)" error={errors["email"]}><Input name="email" type="email" /></Field>
            <Field label="Message" error={errors["message"]}><Textarea name="message" rows={4} /></Field>
            <Button type="submit">Send message</Button>
          </form>
        )}
      </Section>
    </>
  );
}

function Info({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="rounded-xl bg-muted p-5"><div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{k}</div><div className="mt-1 text-base font-medium">{v}</div></div>;
}
