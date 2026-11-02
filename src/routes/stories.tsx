import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, ArrowRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { AdSlot } from "@/components/site/AdSlot";
import { seo } from "@/lib/seo";
import heroStories from "@/assets/hero-stories.jpg";

export const Route = createFileRoute("/stories")({
  head: () => seo("Stories", "Every journey has a story. Real customer, family and driver partner stories from the Prajeta community."),
  component: Stories,
});

const CATEGORIES = ["Customer Stories", "Family Journeys", "Driver Partner Stories", "Corporate Experiences", "Journey Highlights", "Prajeta Community"];

function Stories() {
  return (
    <>
      <PageHero eyebrow="Stories" title="Every Journey Has a Story." image={{ src: heroStories, alt: "A family relaxing in the back seat of their car while a professional chauffeur drives" }}>Behind every journey is a person, a purpose and an experience worth sharing. Discover the stories that bring the Prajeta community together.</PageHero>
      <section className="container-page pt-8"><AdSlot id="stories-banner" /></section>
      <Section>
        <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <span key={c} className="rounded-full border px-3 py-1 text-sm text-muted-foreground">{c}</span>)}</div>
        <div className="mt-10 rounded-2xl border border-dashed bg-muted/50 p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-2xl font-bold">Our first stories are on their way</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted-foreground">We only share genuine journeys, with the permission of the people in them. Travelled with Prajeta or drive with us? We would love to hear your story.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild><Link to="/contact">Share your story <ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/blog">Read the blog</Link></Button></div>
        </div>
      </Section>
    </>
  );
}
