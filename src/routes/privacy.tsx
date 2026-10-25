import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/site/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => seo("Privacy Policy", "How Prajeta collects, uses and protects your personal information."),
  component: () => (
    <TextPage eyebrow="Legal" title="Privacy Policy" draft={true} sections={[{ h: "Information we collect", p: "Name, mobile number, addresses and booking details you provide; for drivers, licence and identity details required for verification." }, { h: "How we use it", p: "To arrange bookings, verify drivers, provide support and meet legal obligations." }, { h: "Document security", p: "Driver documents are stored privately and are accessible only to authorised staff." }, { h: "Your rights", p: "You may request access to or correction of your data by contacting us." }]} />
  ),
});
