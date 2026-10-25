import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/site/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("About Us", "Prajeta is a PAN-India driver services platform connecting customers with verified professional drivers."),
  component: () => (
    <TextPage eyebrow="About" title="About Us" draft={false} sections={[{ h: "Who we are", p: "Prajeta connects individuals, families, companies, societies, hotels and event organisers with professional drivers for their own vehicles." }, { h: "Our drivers", p: "We work with directly managed drivers and approved partner drivers. Every driver is reviewed by our team before taking bookings." }, { h: "Where we operate", p: "We accept requests from across India and expand city by city as we onboard verified drivers." }]} />
  ),
});
