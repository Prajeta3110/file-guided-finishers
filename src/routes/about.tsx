import { createFileRoute, Link } from "@tanstack/react-router";
import { CarFront, ShieldCheck, HeartHandshake, MapPin, ArrowRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { AdSlot } from "@/components/site/AdSlot";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("About Prajeta", "Prajeta connects families, professionals and businesses across India with carefully reviewed drivers for their own vehicles."),
  component: About,
});

const VALUES = [
  { icon: CarFront, t: "Your car, your comfort", d: "We provide the driver, never the vehicle — so you travel in the car you know and trust." },
  { icon: ShieldCheck, t: "Trust before everything", d: "Every driver partner is reviewed by a real person on our team before taking a booking." },
  { icon: HeartHandshake, t: "Honest communication", d: "Charges and availability are confirmed with you up front, with friendly support when plans change." },
  { icon: MapPin, t: "Built for all of India", d: "We welcome requests from every city and grow our driver network city by city." },
];

function About() {
  return (
    <>
      <PageHero eyebrow="About us" title="Professional drivers, for the car you already own">Prajeta is a driver services company by Nascent Auto Infrastructure, helping individuals, families and organisations travel safely and comfortably without giving up their own vehicle.</PageHero>
      <Section className="grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">Who we serve</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">From a few hours of errands to a long outstation drive, from a regular monthly driver to a team for a wedding or conference — we match the right driver to the journey. Our customers include households, working professionals, senior citizens, companies, hotels and residential societies.</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">We work with directly managed drivers and approved partner drivers, and every one of them goes through our manual review before they can be assigned.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/book">Book a driver <ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/become-a-driver">Join as a driver</Link></Button></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {VALUES.map((v) => (
            <div key={v.t} className="group rounded-lg border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-card">
              <v.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-semibold">{v.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{v.d}</p>
            </div>
          ))}
        </div>
      </Section>
      <section className="container-page pb-16"><AdSlot id="about-banner" /></section>
    </>
  );
}
