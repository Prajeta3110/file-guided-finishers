import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Search, BadgeCheck, KeyRound, LifeBuoy, ArrowRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/safety")({
  head: () => seo("Safety and Driver Verification", "How Prajeta manually reviews every driver partner and keeps each trip safe, from application to the moment your trip starts."),
  component: Safety,
});

const STEPS = [
  { icon: FileText, t: "Application received", d: "A driver applies with their licence, identity and experience details. At this stage they are not verified and cannot take bookings." },
  { icon: Search, t: "Manual review", d: "Our team reviews the application and checks originals. Licence numbers and expiry dates are recorded, and police verification status is noted." },
  { icon: BadgeCheck, t: "Approval by our team", d: "Only after a person on our team approves the application can a driver be assigned. Nothing is approved automatically." },
  { icon: KeyRound, t: "Trip OTP", d: "Your trip begins only after you share the OTP with your driver, so you know the right person has arrived." },
  { icon: LifeBuoy, t: "Support if anything feels wrong", d: "Raise any concern with your booking reference and our team will look into it. Drivers with expired documents are paused until they renew." },
];

function Safety() {
  const [step, setStep] = useState(0);
  const S = STEPS[step]!;
  return (
    <>
      <PageHero eyebrow="Safety & verification" title="Your safety comes before every booking">Handing over your car keys takes trust. Here is exactly how a driver goes from applicant to your trip — step by step.</PageHero>
      <Section className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <ol className="space-y-2">
          {STEPS.map((s, i) => (
            <li key={s.t}>
              <button onClick={() => setStep(i)} aria-current={i === step} className={`flex w-full items-center gap-4 rounded-lg border p-4 text-left transition-colors ${i === step ? "border-primary bg-accent" : "bg-card hover:bg-muted"}`}>
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}</span>
                <span className="font-semibold">{s.t}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="flex flex-col justify-between rounded-lg bg-ink p-8 text-ink-foreground">
          <div>
            <S.icon className="h-10 w-10 text-primary" />
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest opacity-60">Step {step + 1} of {STEPS.length}</p>
            <h2 className="mt-2 text-2xl font-bold">{S.t}</h2>
            <p className="mt-3 leading-relaxed opacity-80">{S.d}</p>
          </div>
          <div className="mt-8 flex gap-3">
            <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</Button>
            {step < STEPS.length - 1 ? <Button onClick={() => setStep(step + 1)}>Next step <ArrowRight /></Button> : <Button asChild><Link to="/book">Book with confidence</Link></Button>}
          </div>
        </div>
      </Section>
    </>
  );
}
