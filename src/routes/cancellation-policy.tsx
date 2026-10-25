import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/site/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/cancellation-policy")({
  head: () => seo("Cancellation and Refund Policy", "Prajeta cancellation charges and refund process."),
  component: () => (
    <TextPage eyebrow="Legal" title="Cancellation and Refund Policy" draft={true} sections={[{ h: "Cancellations by customer", p: "Cancellation fees, if any, depend on how close to the start time you cancel and are set per city tariff." }, { h: "Cancellations by Prajeta", p: "If we cannot assign a driver, the booking is cancelled at no charge." }, { h: "Refunds", p: "Eligible refunds are processed to the original payment method after verification." }]} />
  ),
});
