import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, HeartHandshake, Briefcase, UserRound, Eye, Sparkles, ArrowRight, Target, Compass } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { AdSlot } from "@/components/site/AdSlot";
import { seo } from "@/lib/seo";
import heroAbout from "@/assets/hero-about.jpg";

export const Route = createFileRoute("/about")({
  head: () => seo("About Prajeta", "Prajeta is a professional driver-service platform making everyday travel and special journeys easier for individuals, families and businesses."),
  component: About,
});

const MISSION = [
  "To make professional driver services accessible and convenient.",
  "To build a dependable network of professionally screened drivers.",
  "To promote responsible driver onboarding and verification.",
  "To provide flexible solutions for personal, family and corporate requirements.",
  "To use technology to simplify bookings, communication and service management.",
  "To promote professionalism, accountability and transparency.",
];
const VALUES = [
  { icon: HeartHandshake, t: "Trust", d: "Building confidence through responsible driver onboarding and consistent service." },
  { icon: ShieldCheck, t: "Safety", d: "Giving importance to driver screening, verification and responsible conduct." },
  { icon: Briefcase, t: "Professionalism", d: "Encouraging punctuality, courtesy and accountability." },
  { icon: UserRound, t: "Customer First", d: "Keeping customer comfort, requirements and experience at the centre of our operations." },
  { icon: Eye, t: "Transparency", d: "Clear service information, understandable pricing and honest communication." },
  { icon: Sparkles, t: "Convenience", d: "Making driver booking and service management easier through technology." },
];

function About() {
  return (
    <>
      <PageHero eyebrow="About Prajeta" title="Making Every Journey More Comfortable, Convenient and Dependable." image={{ src: heroAbout, alt: "A team of professional Prajeta chauffeurs in navy uniforms standing beside premium sedans" }}>Prajeta is a professional driver-service platform created to make everyday travel and special journeys easier for individuals, families and businesses.</PageHero>
      <Section className="grid gap-12 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4 leading-relaxed text-muted-foreground">
          <p>We understand that owning a car is about more than transportation. It represents comfort, convenience, independence and the freedom to travel on your own terms.</p>
          <p>But there are times when you would rather not drive. A busy workday, a family commitment, a late-night return, a long-distance journey or simply the need for a dedicated driver can make professional driving assistance invaluable.</p>
          <p className="font-semibold text-foreground">That is where Prajeta comes in.</p>
          <p>We connect customers with driver services designed around different travel needs, from on-demand and hourly bookings to full-day, outstation, monthly and permanent driver arrangements. Our business model combines independent registered driver partners, company-managed drivers and dedicated solutions for corporate customers.</p>
          <p>We place importance on responsible driver onboarding and verification. Our screening framework includes third-party background checks, police verification and verification of essential identity and driving licence documents.</p>
          <p>Our focus is not merely on arranging a driver. It is on making the overall experience more convenient, transparent and dependable.</p>
          <p className="font-bold text-foreground">Prajeta – Your Journey, In Trusted Hands.</p>
          <div className="flex flex-wrap gap-3 pt-2"><Button asChild><Link to="/book">Book a Driver <ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/safety">Driver verification</Link></Button></div>
        </div>
        <div className="space-y-5">
          <div className="rounded-lg bg-ink p-6 text-ink-foreground"><Compass className="h-6 w-6 text-primary" /><h2 className="mt-3 text-xl font-bold">Our Vision</h2><p className="mt-2 text-sm opacity-80">To become a trusted and preferred driver-service brand, transforming the way individuals, families and businesses access professional driving assistance through convenience, reliability and technology.</p></div>
          <div className="rounded-lg border bg-card p-6"><Target className="h-6 w-6 text-primary" /><h2 className="mt-3 text-xl font-bold">Our Mission</h2><ul className="mt-3 space-y-2 text-sm text-muted-foreground">{MISSION.map((m) => <li key={m} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{m}</li>)}</ul></div>
        </div>
      </Section>
      <section className="bg-muted"><Section>
        <h2 className="text-center text-3xl font-bold">Our Values</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.t} className="rounded-lg border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-card">
              <v.icon className="h-6 w-6 text-primary" /><h3 className="mt-3 font-semibold">{v.t}</h3><p className="mt-1 text-sm text-muted-foreground">{v.d}</p>
            </div>
          ))}
        </div>
      </Section></section>
      <section className="container-page py-8"><AdSlot id="about-banner" /></section>
    </>
  );
}
