import { createFileRoute } from "@tanstack/react-router";
import { Check, ShieldCheck } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { QuoteForm } from "@/components/site/QuoteForm";
import { seo } from "@/lib/seo";
import heroCorporate from "@/assets/hero-corporate.jpg";

export const Route = createFileRoute("/corporate")({
  head: () => seo("Corporate Driver Solutions", "Professional driver solutions for businesses: executive, contractual, monthly, event and permanent driver arrangements."),
  component: Corporate,
});

const ITEMS = [
  "Dedicated drivers for executives and management.",
  "Temporary and contractual driver arrangements.",
  "Monthly and long-term driver requirements.",
  "Drivers for business travel and official commitments.",
  "Event and hospitality driver arrangements.",
  "Bulk and recurring driver requirements.",
  "Permanent driver placement.",
];

function Corporate() {
  return (
    <>
      <PageHero eyebrow="Corporate solutions" title="Professional Driver Solutions for Your Business." image={{ src: heroCorporate, alt: "A chauffeur assisting a corporate executive beside a premium sedan outside a modern office building" }}>Prajeta aims to simplify driver requirements for businesses through flexible and organised service arrangements — executive travel, contractual and monthly drivers, events and permanent placement.</PageHero>
      <Section className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-2xl font-bold">Our corporate services</h2>
          <ul className="mt-5 space-y-3">{ITEMS.map((i) => <li key={i} className="flex gap-3 text-muted-foreground"><Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />{i}</li>)}</ul>
          <div className="mt-8 rounded-lg bg-muted p-5">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <h3 className="mt-2 font-semibold">A more structured approach to driver onboarding</h3>
            <p className="mt-1 text-sm text-muted-foreground">Our driver onboarding framework includes third-party background checks, police verification and identity and driving licence document verification. We aim to support businesses with organised coordination, clear service arrangements and accountable operations.</p>
          </div>
        </div>
        <div><h2 className="mb-4 text-2xl font-bold">Request a corporate enquiry</h2><QuoteForm defaultKind="corporate-driver-staffing" /></div>
      </Section>
    </>
  );
}
