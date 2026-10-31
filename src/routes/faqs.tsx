import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AdSlot } from "@/components/site/AdSlot";
import { FAQS, seo } from "@/lib/seo";

export const Route = createFileRoute("/faqs")({
  head: () => seo("Frequently Asked Questions", "Quick answers about booking a Prajeta driver for your own car, charges, safety, cancellations and becoming a driver partner."),
  component: Faqs,
});

function Faqs() {
  const [q, setQ] = useState("");
  const list = FAQS.filter((f) => (f.q + " " + f.a).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <PageHero eyebrow="Help centre" title="How can we help?">Find quick answers below, or reach our team directly — we are happy to help.</PageHero>
      <Section className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Search questions" placeholder="Search e.g. cancellation, outstation, payment" value={q} onChange={(e) => setQ(e.target.value)} className="h-12 pl-11" />
          </div>
          <Accordion type="single" collapsible className="mt-6 rounded-lg border bg-card px-6">
            {list.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          {list.length === 0 && <p className="mt-6 text-muted-foreground">No matching questions. Try another word, or contact us.</p>}
        </div>
        <aside className="space-y-6">
          <div className="rounded-lg bg-ink p-6 text-ink-foreground">
            <h2 className="text-lg font-bold">Still have a question?</h2>
            <p className="mt-2 text-sm opacity-75">Our team will get back to you as soon as possible.</p>
            <Button asChild className="mt-4 w-full"><Link to="/contact">Contact us</Link></Button>
          </div>
          <AdSlot id="faqs-sidebar" size="box" />
        </aside>
      </Section>
    </>
  );
}
