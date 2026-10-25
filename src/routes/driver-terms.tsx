import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/site/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/driver-terms")({
  head: () => seo("Driver Partner Terms", "Terms for drivers joining the Prajeta platform."),
  component: () => (
    <TextPage eyebrow="Legal" title="Driver Partner Terms" draft={true} sections={[{ h: "Eligibility", p: "Valid driving licence, identity documents and successful review by our team." }, { h: "Conduct", p: "Drivers must be punctual, courteous, follow traffic laws and never drive under the influence." }, { h: "Documents", p: "Drivers must keep documents valid. Accounts may be suspended when documents expire." }, { h: "Payouts", p: "Payouts are based on verified completed trips and recorded payout transactions." }]} />
  ),
});
