import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, ArrowRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { AdSlot } from "@/components/site/AdSlot";
import { BLOG_POSTS } from "@/lib/blog";
import { seo } from "@/lib/seo";
import heroBlog from "@/assets/hero-blog.jpg";

export const Route = createFileRoute("/blog/")({
  head: () => seo("Blog — Tips, Guides & Safety", "Practical guides on hiring drivers for your own car, trip preparation, safety and driver staffing for businesses."),
  component: BlogIndex,
});

const CATS = ["All", "Guides", "Safety", "Business", "Travel"] as const;

function BlogIndex() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const posts = BLOG_POSTS.filter((p) => cat === "All" || p.category === cat);
  return (
    <>
      <PageHero eyebrow="Blog" title="Insights for Every Journey." image={{ src: heroBlog, alt: "A premium sedan travelling along a scenic Indian highway at golden hour" }}>Explore useful information, travel advice, driving insights and updates from the world of professional driver services.</PageHero>
      <Section className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter articles">
            {CATS.map((c) => (
              <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${cat === c ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>{c}</button>
            ))}
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {posts.map((p) => (
              <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group flex flex-col rounded-lg border bg-card p-6 transition-shadow hover:shadow-card">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary">{p.category}</span>
                <h2 className="mt-3 text-lg font-bold group-hover:underline">{p.title}</h2>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.excerpt}</p>
                <span className="mt-5 flex items-center justify-between text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.readMins} min read</span><ArrowRight className="h-4 w-4 text-primary" /></span>
              </Link>
            ))}
            {posts.length === 0 && <p className="text-muted-foreground">New articles in this category are coming soon.</p>}
          </div>
          <div className="mt-10"><AdSlot id="blog-index-inline" /></div>
        </div>
        <div className="space-y-6"><AdSlot id="blog-index-sidebar" size="box" /></div>
      </Section>
    </>
  );
}
