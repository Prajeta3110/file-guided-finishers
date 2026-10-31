import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/Layout";
import { ServiceGrid } from "@/components/site/ServiceGrid";
import { ServiceFinder } from "@/components/site/ServiceFinder";
import { AdSlot } from "@/components/site/AdSlot";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/")({
  head: () => seo("Driver Services for Your Own Car", "Hourly, full-day, night, outstation, monthly, permanent, corporate and event driver services — choose what fits your journey."),
  component: () => (
    <>
      <PageHero eyebrow="Our services" title="The right driver for every journey">Whether it is a quick errand or a regular daily commute, choose a service and we will take care of the rest. Charges are confirmed with you before your booking is accepted.</PageHero>
      <Section>
        <h2 className="text-2xl font-bold md:text-3xl">Not sure which to choose?</h2>
        <p className="mt-2 text-muted-foreground">Tell us what the trip is for and we will suggest a service.</p>
        <ServiceFinder />
      </Section>
      <section className="container-page"><AdSlot id="services-banner" /></section>
      <Section>
        <h2 className="mb-8 text-2xl font-bold md:text-3xl">All services</h2>
        <ServiceGrid />
        <div className="mt-10 flex flex-wrap gap-3"><Button asChild><Link to="/book">Book a driver</Link></Button><Button asChild variant="outline"><Link to="/corporate">Request a business quote</Link></Button></div>
      </Section>
    </>
  ),
});
