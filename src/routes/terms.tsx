import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/site/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => seo("Terms and Conditions", "Terms governing the use of Prajeta driver services."),
  component: () => (
    <TextPage eyebrow="Legal" title="Terms and Conditions" draft={true} sections={[{ h: "Service", p: "Prajeta arranges drivers for vehicles owned or controlled by customers. We do not provide vehicles." }, { h: "Bookings", p: "A booking request is confirmed only after our team confirms availability and the tariff." }, { h: "Customer responsibilities", p: "The vehicle must be roadworthy, insured and carry valid documents." }, { h: "Charges", p: "Fares follow the applicable city tariff, including night, waiting and outstation charges where applicable." }]} />
  ),
});
