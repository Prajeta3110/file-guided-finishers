import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, FileCheck2, UserCheck, Clock, MapPin, Building2, CarFront, PhoneCall, ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Section } from "@/components/site/Layout";
import { ServiceGrid } from "@/components/site/ServiceGrid";
import { SITE, STATES_NOTE, whatsappHref } from "@/lib/site";
import { FAQS, seo } from "@/lib/seo";
import hero from "@/assets/hero-driver.jpg";

export const Route = createFileRoute("/")({
  head: () => seo("Find a Trusted Driver, Wherever You Need One", "Prajeta connects you with verified professional drivers for your own car — hourly, full-day, night, outstation, monthly and corporate, across India."),
  component: Index,
});

function Index() {
  const wa = whatsappHref();
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <img src={hero} alt="Illustrative image of a uniformed professional driver beside a car" width={1600} height={1008} className="absolute inset-0 h-full w-full object-cover object-right" />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="container-page relative py-24 md:py-36">
          <div className="inline-flex items-center gap-2 rounded-full bg-charcoal/80 px-3 py-1 text-xs font-medium">
            <ShieldCheck className="h-4 w-4 text-primary" /> Manually verified driver partners
          </div>
          <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-tight md:text-6xl">
            Find a Trusted Driver, <span className="text-primary">Wherever You Need One.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg opacity-80">
            Professional drivers for your own car — by the hour, for the day, overnight, outstation or on a monthly contract.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/book">Find a Driver <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="secondary"><Link to="/become-a-driver">Become a Driver</Link></Button>
          </div>
          <p className="mt-6 text-xs opacity-50">Image is illustrative.</p>
        </div>
      </section>

      <Section>
        <Heading eyebrow="Services" title="A driver for every kind of journey" />
        <div className="mt-10"><ServiceGrid /></div>
      </Section>

      <section className="bg-muted">
        <Section>
          <Heading eyebrow="How it works" title="Booked in three simple steps" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: CarFront, t: "Tell us what you need", d: "Choose a service, city, time and your car's transmission." },
              { icon: PhoneCall, t: "We confirm", d: "Our team confirms availability and the tariff with you." },
              { icon: UserCheck, t: "Your driver arrives", d: "A verified driver arrives on time. Share the trip OTP to begin." },
            ].map((s, i) => (
              <div key={s.t} className="rounded-2xl bg-card p-6 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-accent-foreground"><s.icon className="h-5 w-5" /></span>
                  <span className="font-display text-sm font-bold text-muted-foreground">0{i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </Section>
      </section>

      <Section className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <Heading eyebrow="Safety & verification" title="Approved only after a real review" left />
          <p className="mt-4 text-muted-foreground">Submitting documents never makes a driver verified. Every application goes through a manual check before a driver can take bookings.</p>
          <Button asChild variant="outline" className="mt-6"><Link to="/safety">How we verify drivers</Link></Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { icon: FileCheck2, t: "Licence checked", d: "Licence and expiry date recorded and tracked." },
            { icon: UserCheck, t: "Identity verified", d: "ID checked against originals by our team." },
            { icon: ShieldCheck, t: "Police verification", d: "Status recorded for every driver partner." },
            { icon: Clock, t: "Trip OTP", d: "Trips start only after you share an OTP." },
          ].map((c) => (
            <div key={c.t} className="rounded-xl border p-5">
              <c.icon className="h-6 w-6 text-primary" />
              <div className="mt-3 font-semibold">{c.t}</div>
              <p className="mt-1 text-sm text-muted-foreground">{c.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <section className="bg-ink text-ink-foreground">
        <Section className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl bg-charcoal p-8">
            <Building2 className="h-8 w-8 text-primary" />
            <h3 className="mt-4 text-2xl font-bold">Monthly & corporate drivers</h3>
            <p className="mt-2 opacity-70">Fixed drivers for families, executives, hotels and residential societies — with backup cover and monthly invoicing.</p>
            <Button asChild className="mt-6"><Link to="/corporate">Request a quote</Link></Button>
          </div>
          <div className="rounded-2xl bg-charcoal p-8">
            <MapPin className="h-8 w-8 text-primary" />
            <h3 className="mt-4 text-2xl font-bold">Service areas</h3>
            <p className="mt-2 opacity-70">{STATES_NOTE}</p>
            <Button asChild variant="secondary" className="mt-6"><Link to="/book">Check my city</Link></Button>
          </div>
        </Section>
      </section>

      <Section>
        <Heading eyebrow="Testimonials" title="What customers say" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">Placeholder</div>
              Customer reviews will appear here once real bookings are completed.
            </div>
          ))}
        </div>
      </Section>

      <section className="bg-muted">
        <Section className="grid gap-10 md:grid-cols-[1fr_1.5fr]">
          <Heading eyebrow="FAQs" title="Questions, answered" left />
          <Accordion type="single" collapsible className="rounded-2xl bg-card px-6 shadow-card">
            {FAQS.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>
      </section>

      <Section className="text-center">
        <h2 className="text-3xl font-bold md:text-4xl">Need a driver today?</h2>
        <p className="mt-3 text-muted-foreground">Book online{wa ? " or message us on WhatsApp" : ""}. {SITE.phone && `Call ${SITE.phone}.`}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link to="/book">Find a Driver</Link></Button>
          {wa ? (
            <Button asChild size="lg" variant="outline"><a href={wa} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp us</a></Button>
          ) : (
            <Button asChild size="lg" variant="outline"><Link to="/contact"><MessageCircle /> Contact us</Link></Button>
          )}
        </div>
      </Section>
    </>
  );
}

function Heading({ eyebrow, title, left }: { eyebrow: string; title: string; left?: boolean }) {
  return (
    <div className={left ? "" : "mx-auto max-w-2xl text-center"}>
      <div className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</div>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">{title}</h2>
    </div>
  );
}
