import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageSquareQuote, ArrowRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";
import heroReviews from "@/assets/hero-reviews.jpg";

export const Route = createFileRoute("/testimonials")({
  head: () => seo("Customer Reviews", "Trusted journeys, real experiences. Genuine, approved feedback from people who have chosen Prajeta."),
  component: Testimonials,
});

function Testimonials() {
  return (
    <>
      <PageHero eyebrow="Customer reviews" title="Trusted Journeys. Real Experiences." image={{ src: heroReviews, alt: "A professional chauffeur chatting warmly with a customer beside their car", position: "60% 0%" }}>Every customer's experience matters. Discover feedback and experiences shared by people who have chosen Prajeta.</PageHero>
      <Section>
        <div className="rounded-2xl border border-dashed bg-muted/50 p-10 text-center">
          <MessageSquareQuote className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-2xl font-bold">No reviews published yet</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted-foreground">Only genuine feedback that has been approved for publication appears here — we never show invented reviews, names or ratings. Recently travelled with us? Tell us how it went.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild><Link to="/contact">Share your feedback <ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/book">Book a Driver</Link></Button></div>
        </div>
      </Section>
    </>
  );
}
