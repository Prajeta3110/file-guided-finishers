import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, ArrowRight, CheckCircle2 } from "lucide-react";
import { AdSlot } from "@/components/site/AdSlot";
import { seo } from "@/lib/seo";
import { STATES_NOTE } from "@/lib/site";

export const Route = createFileRoute("/service-areas")({
  head: () => seo("Driver Service Areas Across India", "Request a Prajeta driver for your own car in any Indian city. Our team confirms local availability before your booking is accepted."),
  component: ServiceAreas,
});

function ServiceAreas() {
  const [city, setCity] = useState("");
  const [checked, setChecked] = useState("");
  return (
    <>
      <PageHero eyebrow="PAN-India" title="Wherever you are, request a driver">We accept bookings from every city in India and confirm local driver availability with you personally.</PageHero>
      <Section className="grid gap-10 md:grid-cols-2">
        <div>
          <MapPin className="size-8 text-primary" />
          <h2 className="mt-4 text-2xl font-bold">Check your city</h2>
          <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); setChecked(city.trim()); }}>
            <Input aria-label="Your city" placeholder="Enter your city" value={city} onChange={(e) => setCity(e.target.value)} className="h-12" />
            <Button type="submit" size="lg">Check</Button>
          </form>
          {checked && (
            <div role="status" className="mt-5 rounded-lg border border-primary bg-accent p-5">
              <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-5 w-5 text-primary" />Yes, you can request a driver in {checked}.</p>
              <p className="mt-2 text-sm text-muted-foreground">Our team will confirm driver availability and charges for your trip before accepting the booking.</p>
              <Button asChild className="mt-4"><Link to="/book">Continue to booking <ArrowRight /></Link></Button>
            </div>
          )}
          <p className="mt-6 text-muted-foreground">{STATES_NOTE}</p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-xl font-bold">Regular or business requirements?</h2>
          <p className="mt-3 text-muted-foreground">For a monthly driver, corporate staffing or an event team, share your city, schedule and the number of drivers you need — we will prepare a tailored quote.</p>
          <Button variant="outline" asChild className="mt-6"><Link to="/corporate">Request a quote <ArrowRight /></Link></Button>
          <p className="mt-6 text-sm text-muted-foreground">Please note: we provide drivers for your own vehicle. We are not a taxi or car rental service.</p>
        </div>
      </Section>
      <section className="container-page pb-16"><AdSlot id="service-areas-banner" /></section>
    </>
  );
}
