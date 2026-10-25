import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/Layout";
import { QuoteForm } from "@/components/site/QuoteForm";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/corporate")({
  head: () => seo("Corporate & Monthly Driver Enquiry", "Driver staffing for companies, hotels, societies and families — monthly, permanent and event drivers."),
  component: () => (
    <>
      <PageHero eyebrow="Corporate" title="Drivers for your business or household">
        Monthly contracts, permanent hires, fleet staffing and event teams. Tell us what you need and we'll send a quote.
      </PageHero>
      <Section className="max-w-4xl"><QuoteForm defaultKind="corporate-driver-staffing" /></Section>
    </>
  ),
});
