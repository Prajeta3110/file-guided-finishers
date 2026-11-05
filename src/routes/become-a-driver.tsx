import { createFileRoute } from "@tanstack/react-router";
import { Wallet, CalendarClock, ShieldCheck, Users } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { DriverForm } from "@/components/site/DriverForm";
import { seo } from "@/lib/seo";
import heroBecomeDriver from "@/assets/hero-become-driver.jpg";

export const Route = createFileRoute("/become-a-driver")({
  head: () => seo("Become a Driver", "Join Prajeta as a driver partner. Flexible work, regular bookings and transparent payouts."),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHero eyebrow="Become a driver partner" title="Your Driving Skills. Your Opportunity." image={{ src: heroBecomeDriver, alt: "A confident professional driver in uniform standing beside a premium vehicle", position: "60% 0%" }}>Join the Prajeta driver network and explore opportunities to work with customers who value professional driving services.</PageHero>
      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: CalendarClock, t: "Flexible assignments", d: "On-demand, flexible and scheduled booking opportunities." },
            { icon: Users, t: "Longer-term work", d: "Monthly, corporate and event-related assignments." },
            { icon: Wallet, t: "Transparent payouts", d: "Clear booking and payout information." },
            { icon: ShieldCheck, t: "Structured onboarding", d: "Onboarding guidance and ongoing driver support." },
          ].map((b) => (
            <div key={b.t} className="rounded-xl border p-5">
              <b.icon className="h-6 w-6 text-primary" />
              <div className="mt-3 font-semibold">{b.t}</div>
              <p className="mt-1 text-sm text-muted-foreground">{b.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-bold">How to join</h2>
            <ol className="mt-4 space-y-3">{["Submit your registration details.","Provide the required identity and driving documents.","Complete the applicable background and police verification process.","Complete onboarding and orientation, where required.","Start receiving eligible opportunities after approval."].map((t,i)=><li key={t} className="flex gap-3 text-sm"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{i+1}</span><span className="pt-1">{t}</span></li>)}</ol>
          </div>
          <div className="rounded-lg bg-muted p-6">
            <h2 className="text-xl font-bold">Documents you will need</h2>
            <div className="mt-4 flex flex-wrap gap-2">{["PAN Card","Aadhaar","Valid Driving Licence"].map(d=><span key={d} className="rounded-full bg-card px-3 py-1 text-sm font-semibold">{d}</span>)}</div>
            <p className="mt-4 text-sm text-muted-foreground">Your documents are used only for verification, with your consent, and are never shown publicly. Approval is always done manually by our team.</p>
            <p className="mt-4 font-semibold">Drive Professionally. Grow with Prajeta.</p>
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-4xl">
          <h2 className="mb-2 text-2xl font-bold">Register as a Driver</h2>
          <p className="mb-6 text-sm text-muted-foreground">Applications move through: Submitted → Under Review → Approved / Rejected.</p>
          <DriverForm />
        </div>
      </Section>
    </>
  );
}
