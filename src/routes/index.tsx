import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, ShieldCheck, FileCheck2, UserCheck, Clock, MapPin, CarFront, ArrowRight, MessageCircle, BadgeCheck, Layers, Receipt, Headset, Quote } from "lucide-react";
import { AdSlot } from "@/components/site/AdSlot";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Section } from "@/components/site/Layout";
import { ServiceGrid } from "@/components/site/ServiceGrid";
import { SITE, SERVICES, STATES_NOTE, whatsappHref } from "@/lib/site";
import { FAQS, seo } from "@/lib/seo";
import hero from "@/assets/hero-driver.jpg";
import chauffeur from "@/assets/chauffeur-reference.asset.json";
import familyImg from "@/assets/lifestyle-family.jpg";
import proImg from "@/assets/lifestyle-professional.jpg";
import corporateImg from "@/assets/corporate-driver.jpg";
import { BookingForm } from "@/components/site/BookingForm";
import { ServiceFinder } from "@/components/site/ServiceFinder";

export const Route = createFileRoute("/")({
  head: () => ({...seo("Prajeta — Your Journey, In Trusted Hands", "Your car, your schedule, a driver you can rely on. Book verified professional drivers for your own car — hourly, full-day, night, outstation, monthly and corporate."),meta:[...seo("Prajeta — Your Journey, In Trusted Hands", "Your car, your schedule, a driver you can rely on. Book verified professional drivers for your own car — hourly, full-day, night, outstation, monthly and corporate.").meta,{property:"og:image",content:chauffeur.url},{name:"twitter:image",content:chauffeur.url}]}),
  component: Index,
});

function Index() {
  const wa = whatsappHref();
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <img src={chauffeur.url} alt="Illustrative professional chauffeur opening a car door" width={1376} height={768} className="absolute inset-0 h-full w-full object-cover object-right" />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="container-page relative py-12 md:py-20">
          <div className="inline-flex items-center gap-2 rounded-full bg-charcoal/80 px-3 py-1 text-xs font-medium">
            <ShieldCheck className="h-4 w-4 text-primary" /> PRAJETA · Your Journey, In Trusted Hands.
          </div>
          <h1 className="mt-5 max-w-2xl text-3xl font-extrabold leading-tight md:text-5xl">
            Your Car. Your Schedule. A Driver You Can Rely On.
          </h1>
          <p className="mt-5 max-w-xl text-lg opacity-80">
            Enjoy the freedom of travelling in your own car without having to drive yourself. Whether it is your daily commute, a family outing, an important business meeting, a night out or a long-distance journey, Prajeta helps you arrange professional drivers around your schedule.
          </p>
          <p className="mt-4 text-sm font-semibold tracking-wide">Professional Drivers. Personal Comfort. Effortless Journeys.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/book">Book a Driver <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="secondary"><Link to="/services">Explore Our Services</Link></Button>
          </div>
          <p className="mt-6 text-xs opacity-50">Image is illustrative.</p>
        </div>
      </section>

      <Section>
        <Heading eyebrow="Our driver verification commitment" title="Your Safety Begins with a Verified Driver." />
        <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">We understand that allowing someone to drive your vehicle requires trust. That is why driver verification is an important part of Prajeta's onboarding process.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {VERIFY.map((v, i) => (
            <div key={v.t} className="rounded-xl border-t-4 border-primary bg-card p-6 shadow-card transition hover:-translate-y-1 hover:shadow-lift">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-lg bg-accent text-accent-foreground"><v.icon className="h-5 w-5" /></span><span className="text-sm font-bold text-muted-foreground">0{i + 1}</span></div>
              <h3 className="mt-4 text-lg font-semibold">{v.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{v.d}</p>
              {v.docs && <div className="mt-4 flex flex-wrap gap-2">{v.docs.map((d) => <span key={d} className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{d}</span>)}</div>}
            </div>
          ))}
        </div>
        <p className="mt-8 text-center font-semibold">Your vehicle deserves responsible hands. Your journey deserves confidence.</p>
        <div className="mt-4 text-center"><Button asChild variant="outline"><Link to="/safety">Our verification process <ArrowRight /></Link></Button></div>
      </Section>

      <section className="container-page grid items-start gap-8 py-8 lg:grid-cols-[1fr_1.15fr]"><div><div className="flex items-center justify-between gap-4"><h2 className="text-lg font-extrabold uppercase">Service categories</h2><Link to="/services" className="text-xs font-semibold text-primary">All services →</Link></div><div className="mt-5 grid grid-cols-2 gap-3">{SERVICES.filter(s=>["on-demand-driver","outstation-driver","night-driver","monthly-driver"].includes(s.slug)).map((s,i)=><Link key={s.slug} to="/services/$slug" params={{slug:s.slug}} className={`flex min-h-40 flex-col justify-between rounded-lg border bg-card p-4 ${i===0?'border-primary bg-accent':''}`}><span className="grid h-8 w-8 place-items-center rounded-md bg-muted"><CarFront className="h-4 w-4"/></span><div><h3 className="mt-4 text-base font-bold">{s.title}</h3><p className="mt-2 text-xs text-muted-foreground">{s.short}</p></div></Link>)}</div><div className="mt-5 grid grid-cols-3 gap-3">{[{icon:ShieldCheck,label:"Verified onboarding"},{icon:CarFront,label:"Your own car"},{icon:MapPin,label:"PAN-India"}].map(x=><div key={x.label} className="bg-muted px-2 py-5 text-center"><x.icon className="mx-auto h-5 w-5"/><p className="mt-2 text-xs font-medium">{x.label}</p></div>)}</div><Button asChild variant="outline" className="mt-5"><Link to="/become-a-driver">Become a driver<ArrowRight/></Link></Button></div><div className="concierge-form min-w-0"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><CarFront className="h-5 w-5 text-primary"/>Book a driver</h2><BookingForm/></div></section>

      <section className="bg-muted">
        <Section>
          <Heading eyebrow="How Prajeta works" title="Booking a Driver Is Simple." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((s, i) => (
              <div key={s.t} className="rounded-2xl bg-card p-5 shadow-card">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                <h3 className="mt-4 font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center"><Button asChild><Link to="/book">Book a Driver <ArrowRight /></Link></Button></div>
        </Section>
      </section>

      <Section>
        <Heading eyebrow="Our services" title="The Right Driver for Every Journey." />
        <ServiceFinder />
      </Section>

      <Section>
        <ServiceGrid />
        <div className="mt-8 text-center"><Button asChild variant="outline"><Link to="/services">Explore All Services <ArrowRight /></Link></Button></div>
      </Section>

      <Section>
        <Heading eyebrow="Made for everyday life" title="Comfort and Convenience, Wherever the Day Takes You." />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {LIFE.map((l) => (
            <figure key={l.t} className="group overflow-hidden rounded-xl bg-card shadow-card">
              <div className="overflow-hidden"><img src={l.img} alt={l.alt} width={1280} height={864} loading="lazy" className="aspect-[3/2] w-full object-cover transition duration-500 group-hover:scale-105" /></div>
              <figcaption className="p-6"><h3 className="text-lg font-semibold">{l.t}</h3><p className="mt-2 text-sm text-muted-foreground">{l.d}</p></figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">{["Daily commute","Family outings","Business meetings","Airport runs","Nights out","Long journeys"].map(x=><span key={x} className="rounded-full border bg-card px-4 py-1.5 text-sm">{x}</span>)}</div>
        <p className="mt-4 text-center text-xs text-muted-foreground">Images are illustrative.</p>
      </Section>

      <section className="bg-muted">
        <Section>
          <Heading eyebrow="Our standards" title="Professionalism You Can Count On." />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PRO.map((p) => (
              <div key={p.t} className="rounded-xl bg-card p-6 shadow-card">
                <p.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 font-semibold">{p.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.d}</p>
              </div>
            ))}
          </div>
        </Section>
      </section>

      <section className="border-y bg-card">
        <Section>
          <Heading eyebrow="Why choose Prajeta?" title="More Than Just a Driver. A Better Way to Travel." />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((x) => (
              <div key={x.t} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><x.icon className="h-5 w-5" /></span>
                <div><div className="font-semibold">{x.t}</div><p className="mt-1 text-sm text-muted-foreground">{x.d}</p></div>
              </div>
            ))}
          </div>
        </Section>
      </section>

      <Section className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <Heading eyebrow="About Prajeta" title="Making Every Journey More Comfortable, Convenient and Dependable." left />
          <p className="mt-4 leading-relaxed text-muted-foreground">Prajeta is a professional driver-service platform created to make everyday travel and special journeys easier for individuals, families and businesses. From on-demand and hourly bookings to full-day, outstation, monthly and permanent driver arrangements, we aim to provide flexible driving solutions around your requirements.</p>
          <p className="mt-3 leading-relaxed text-muted-foreground">Our focus is not merely on arranging a driver. It is on making the overall experience more convenient, transparent and dependable.</p>
          <Button asChild variant="outline" className="mt-6"><Link to="/about">Know More <ArrowRight /></Link></Button>
        </div>
        <div className="rounded-2xl bg-muted p-8">
          <Quote className="h-8 w-8 text-primary" />
          <h3 className="mt-3 text-xl font-bold">Trusted Journeys. Real Experiences.</h3>
          <p className="mt-2 text-sm text-muted-foreground">Customer reviews will appear here once genuine, approved feedback has been collected. We never publish invented reviews or ratings.</p>
          <Button asChild variant="link" className="mt-2 px-0"><Link to="/testimonials">View customer reviews →</Link></Button>
        </div>
      </Section>

      <section className="container-page"><AdSlot id="home-mid" /></section>

      <section className="bg-ink text-ink-foreground">
        <Section className="grid items-center gap-10 md:grid-cols-2">
          <img src={corporateImg} alt="Uniformed chauffeur beside a sedan at a hotel entrance (illustrative)" width={1280} height={864} loading="lazy" className="w-full rounded-xl object-cover" />
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">For businesses</div>
            <h2 className="mt-2 text-3xl font-bold md:text-4xl">Dedicated Drivers for Companies, Hotels and Institutions.</h2>
            <p className="mt-4 opacity-75">Structured driver arrangements for executives, guest transport, staff movement and long-term requirements — coordinated by a single point of contact.</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {CORP.map((c) => <li key={c} className="flex items-start gap-2 text-sm"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{c}</li>)}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild><Link to="/corporate">Request a corporate quote</Link></Button>
              <Button asChild variant="secondary"><Link to="/book">Check my city</Link></Button>
            </div>
            <p className="mt-4 text-xs opacity-50">{STATES_NOTE}</p>
          </div>
        </Section>
      </section>



      <section className="bg-muted">
        <Section className="grid gap-10 md:grid-cols-[1fr_1.5fr]">
          <Heading eyebrow="FAQs" title="Questions, answered" left />
          <Accordion type="single" collapsible className="rounded-2xl bg-card px-6 shadow-card">
            {FAQS.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>
      </section>

      <Section className="text-center">
        <div className="text-sm font-semibold uppercase tracking-widest text-primary">Our brand promise</div>
        <h2 className="mt-2 text-3xl font-bold md:text-4xl">Your Comfort. Our Commitment.</h2>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">At Prajeta, we believe a good journey begins with confidence. From structured driver onboarding and document verification to convenient booking and responsive support, we are committed to building a dependable driver-service experience.</p>
        <p className="mt-3 text-muted-foreground">Book online{wa ? " or message us on WhatsApp" : ""}. {SITE.phone && `Call ${SITE.phone}.`}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link to="/book">Book Your Driver Today</Link></Button>
          {wa ? (
            <Button asChild size="lg" variant="outline"><a href={wa} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp us</a></Button>
          ) : (
            <Button asChild size="lg" variant="outline"><Link to="/contact"><MessageCircle /> Contact us</Link></Button>
          )}
        </div>
      </Section>
    </>
  );
}

const LIFE = [
  { img: familyImg, alt: "Family relaxing in the back seat while a driver drives (illustrative)", t: "Families travel relaxed", d: "Weekend outings, family functions and school runs — everyone sits back while a professional driver handles the road." },
  { img: proImg, alt: "Professional working on a laptop during a chauffeured commute (illustrative)", t: "Professionals reclaim their time", d: "Turn the daily commute into time for calls, email or simply resting before your next meeting." },
];
const PRO = [
  { icon: UserCheck, t: "Structured driver onboarding", d: "Document checks and screening before any driver is approved — approval is always done manually by our team." },
  { icon: ShieldCheck, t: "Clear service standards", d: "Courteous conduct, punctuality and responsible driving are expected on every booking." },
  { icon: Headset, t: "Real customer support", d: "Talk to our team by phone or WhatsApp for booking help and service queries." },
];
const CORP = ["Executive and staff drivers", "Hotel and guest transport", "Monthly and permanent arrangements", "Consolidated monthly invoicing"];
const VERIFY = [
  { icon: ShieldCheck, t: "Third-Party Background Verification", d: "Driver background checks conducted through a professional third-party verification agency as part of our onboarding process." },
  { icon: BadgeCheck, t: "Police Verification", d: "Police verification of driver identity and antecedents as part of our driver screening process." },
  { icon: FileCheck2, t: "Identity & Licence Verification", d: "Verification of essential driver documents, including PAN Card, Aadhaar and Driving Licence.", docs: ["PAN Card", "Aadhaar", "Driving Licence"] },
];
const WHY = [
  { icon: UserCheck, t: "Verified Driver Onboarding", d: "Third-party background checks, police verification and identity and driving licence document verification." },
  { icon: Clock, t: "Convenience on Your Schedule", d: "Arrange a driver for a few hours, a full day, a planned journey or a longer-term requirement." },
  { icon: CarFront, t: "Comfort of Your Own Car", d: "Travel in the vehicle you know and prefer, while your assigned driver takes care of the driving." },
  { icon: Layers, t: "Flexible Services", d: "From on-demand bookings to monthly, permanent and corporate driver requirements." },
  { icon: Receipt, t: "Transparent Booking", d: "Understand your service requirements, applicable charges and booking details before confirming." },
  { icon: Headset, t: "Customer Support", d: "Our service team assists with booking coordination, service queries and support." },
];
const STEPS = [
  { t: "Share Your Requirement", d: "Enter your pickup location, destination, date, time and service duration." },
  { t: "Review Your Booking", d: "Check the available service, estimated fare and applicable terms." },
  { t: "Confirm Your Booking", d: "Complete the required advance payment." },
  { t: "Meet Your Driver", d: "View the assigned driver's details and relevant booking updates." },
  { t: "Enjoy Your Journey", d: "Sit back, relax and travel comfortably in your own vehicle." },
];

function Heading({ eyebrow, title, left }: { eyebrow: string; title: string; left?: boolean }) {
  return (
    <div className={left ? "" : "mx-auto max-w-2xl text-center"}>
      <div className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</div>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">{title}</h2>
    </div>
  );
}
