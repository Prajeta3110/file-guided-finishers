import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/site/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/safety")({
  head: () => seo("Safety and Verification", "How Prajeta verifies driver partners and keeps every trip safe."),
  component: () => (
    <TextPage eyebrow="Safety" title="Safety and Verification" draft={false} sections={[{ h: "Manual approval", p: "Applications move from Submitted to Under Review, and are approved only after our team checks originals. Uploading documents alone never verifies a driver." }, { h: "Licence and identity", p: "Licence numbers and expiry dates are recorded. Drivers with expired documents are suspended until renewed." }, { h: "Police verification", p: "Police verification status is recorded for each driver partner." }, { h: "Trip OTP", p: "A trip starts only after you share the OTP with your driver, so you know the right person has arrived." }, { h: "Support", p: "Raise any concern with your booking reference and our team will investigate." }]} />
  ),
});
