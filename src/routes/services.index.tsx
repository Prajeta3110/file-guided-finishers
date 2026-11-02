import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, ShieldCheck } from "lucide-react";
import { Section } from "@/components/site/Layout";
import { ServiceGrid } from "@/components/site/ServiceGrid";
import { ServiceFinder } from "@/components/site/ServiceFinder";
import { AdSlot } from "@/components/site/AdSlot";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";
import heroImg from "@/assets/chauffeur-welcome.jpg.asset.json";

export const Route = createFileRoute("/services/")({
  head: () => seo("Driver Services for Your Own Car", "Hourly, full-day, night, outstation, monthly, permanent, corporate and event driver services — choose what fits your journey."),
  component: () => (
    <>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-[110px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-charcoal blur-[90px]" />
        <div className="container-page relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:py-20">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full bg-charcoal/80 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
              <ShieldCheck className="h-4 w-4" /> Our services
            </div>
            <h1 className="mt-5 max-w-xl text-3xl font-extrabold leading-tight md:text-4xl lg:text-5xl">
              The Right Driver for Every Journey
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed opacity-80 md:text-lg">
              Whether it is a quick errand or a regular daily commute, choose a service and we will take
              care of the rest. Charges are confirmed with you before your booking is accepted.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium opacity-90">
              <li className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-primary" /> Verified professional drivers</li>
              <li className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-primary" /> Charges confirmed before your trip</li>
              <li className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-primary" /> Available across India</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/book">Book a Driver <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="secondary"><Link to="/corporate">Request a business quote</Link></Button>
            </div>
          </div>
          <figure className="relative min-w-0">
            <div className="overflow-hidden rounded-2xl shadow-lift ring-1 ring-ink-foreground/10">
              <img
                src={heroImg.url}
                alt="Chauffeur in a navy suit holding open the rear door of a car for a passenger"
                width={1672}
                height={941}
                loading="eager"
                className="aspect-[16/11] w-full object-cover object-[62%_50%] sm:aspect-[4/3] lg:aspect-[5/4]"
              />
            </div>
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-ink/85 px-3 py-2 text-xs font-semibold shadow-card ring-1 ring-ink-foreground/10 sm:bottom-5 sm:left-5 sm:text-sm">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" /> Your car, our professional driver
            </div>
            <figcaption className="mt-2 text-xs opacity-50">Image is illustrative.</figcaption>
          </figure>
        </div>
      </section>
      <Section>
        <h2 className="text-2xl font-bold md:text-3xl">Not sure which to choose?</h2>
        <p className="mt-2 text-muted-foreground">Tell us what the trip is for and we will suggest a service.</p>
        <ServiceFinder />
      </Section>
      <section className="container-page"><AdSlot id="services-banner" /></section>
      <Section>
        <h2 className="mb-8 text-2xl font-bold md:text-3xl">All services</h2>
        <ServiceGrid />
        <div className="mt-10 flex flex-wrap gap-3"><Button asChild><Link to="/book">Book a driver</Link></Button><Button asChild variant="outline"><Link to="/corporate">Request a business quote</Link></Button></div>
      </Section>
    </>
  ),
});
