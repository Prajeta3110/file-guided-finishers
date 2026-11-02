import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Search, BadgeCheck, KeyRound, LifeBuoy, ArrowRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";
import heroVerification from "@/assets/hero-verification.jpg";

export const Route = createFileRoute("/safety")({
  head: () => seo("Driver Verification", "Prajeta driver onboarding includes third-party background checks, police verification and PAN, Aadhaar and driving licence verification."),
  component: Safety,
});

const STEPS = [
  { icon: Search, t: "01. Third-Party Background Checks", d: "We work with a professional third-party verification agency to conduct driver background checks as part of our onboarding process." },
  { icon: BadgeCheck, t: "02. Police Verification", d: "Police verification of driver identity and antecedents forms an important part of our driver screening framework." },
  { icon: FileText, t: "03. Identity & Driving Licence Checks", d: "We verify the essential documents required for driver onboarding: PAN Card, Aadhaar (through an applicable consent-based process) and a valid Driving Licence." },
  { icon: KeyRound, t: "Manual approval & trip OTP", d: "A driver can be assigned only after our team approves them — never automatically. Your trip begins only after you share the OTP with your driver." },
  { icon: LifeBuoy, t: "Our commitment", d: "We aim to maintain a responsible and documented driver onboarding process, with verification records and appropriate checks as per applicable requirements. Verification status is subject to completion of the applicable checks." },
];

function Safety() {
  const [step, setStep] = useState(0);
  const S = STEPS[step]!;
  return (
    <>
      <PageHero eyebrow="Our driver verification process" title="Because Trust Should Never Be Left to Chance." image={{ src: heroVerification, alt: "A professional driver completing a formal verification process with a verification executive" }}>When you hand over your car keys, you are placing your trust in someone. We recognise the responsibility that comes with it. Prajeta follows a structured driver onboarding and verification framework designed to support greater transparency and customer confidence.</PageHero>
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
      <p className="container-page pb-16 text-center text-lg font-semibold">Your vehicle deserves responsible hands. Your journey deserves confidence.</p>
    </>
  );
}
