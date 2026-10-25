import { createFileRoute } from "@tanstack/react-router";
import { Wallet, CalendarClock, ShieldCheck, Users } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { DriverForm } from "@/components/site/DriverForm";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/become-a-driver")({
  head: () => seo("Become a Driver", "Join Prajeta as a driver partner. Flexible work, regular bookings and transparent payouts."),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHero eyebrow="Driver partners" title="Become a Driver">Drive with Prajeta — flexible hours, steady work and respect for your profession.</PageHero>
      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: CalendarClock, t: "Flexible schedule", d: "Choose full-time, part-time or nights." },
            { icon: Wallet, t: "Transparent payouts", d: "Earnings from completed trips, recorded clearly." },
            { icon: Users, t: "Regular customers", d: "Hourly, outstation and monthly work." },
            { icon: ShieldCheck, t: "Professional standing", d: "Verified badge after approval." },
          ].map((b) => (
            <div key={b.t} className="rounded-xl border p-5">
              <b.icon className="h-6 w-6 text-primary" />
              <div className="mt-3 font-semibold">{b.t}</div>
              <p className="mt-1 text-sm text-muted-foreground">{b.d}</p>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-12 max-w-4xl">
          <h2 className="mb-2 text-2xl font-bold">Application form</h2>
          <p className="mb-6 text-sm text-muted-foreground">Applications move through: Submitted → Under Review → Approved / Rejected.</p>
          <DriverForm />
        </div>
      </Section>
    </>
  );
}
