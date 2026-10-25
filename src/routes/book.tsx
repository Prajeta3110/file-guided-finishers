import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/Layout";
import { BookingForm } from "@/components/site/BookingForm";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/book")({
  head: () => seo("Book a Driver", "Request a verified professional driver for your own car — hourly, full-day, night or outstation."),
  component: () => (
    <>
      <PageHero eyebrow="Book" title="Find a driver">
        Tell us when and where. Need a monthly, permanent or corporate driver? <Link to="/corporate" className="text-primary underline">Request a quote instead</Link>.
      </PageHero>
      <Section className="max-w-4xl"><BookingForm /></Section>
    </>
  ),
});
