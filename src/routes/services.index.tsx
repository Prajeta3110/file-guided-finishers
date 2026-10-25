import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/Layout";
import { ServiceGrid } from "@/components/site/ServiceGrid";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/")({
  head: () => seo("Driver Services", "Hourly, full-day, night, outstation, monthly, permanent, corporate and event driver services for your own car."),
  component: () => (
    <>
      <PageHero eyebrow="Services" title="Driver services for your own car">Pick the service that fits your journey.</PageHero>
      <Section><ServiceGrid /></Section>
    </>
  ),
});
