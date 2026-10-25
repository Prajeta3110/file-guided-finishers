import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/site/TextPage";
import { FAQS, seo } from "@/lib/seo";

export const Route = createFileRoute("/faqs")({
  head: () => seo("FAQs", "Answers to common questions about hiring drivers with Prajeta."),
  component: () => <TextPage eyebrow="Help" title="Frequently asked questions" sections={FAQS.map((f) => ({ h: f.q, p: f.a }))} />,
});
