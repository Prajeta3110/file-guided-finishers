import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Clock } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { AdSlot } from "@/components/site/AdSlot";
import { Button } from "@/components/ui/button";
import { BLOG_POSTS, getPost } from "@/lib/blog";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => loaderData ? { ...seo(loaderData.title, loaderData.excerpt), meta: [...seo(loaderData.title, loaderData.excerpt).meta.map((m) => ("property" in m && m.property === "og:type" ? { property: "og:type", content: "article" } : m))] } : { meta: [{ title: "Article not found | Prajeta" }, { name: "robots", content: "noindex" }] },
  notFoundComponent: () => <Section><h1 className="text-2xl font-bold">Article not found</h1><Button asChild className="mt-4"><Link to="/blog">Back to blog</Link></Button></Section>,
  component: Post,
});

function Post() {
  const post = Route.useLoaderData();
  const more = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);
  return (
    <>
      <PageHero eyebrow={post.category} title={post.title}><span className="flex items-center gap-1 text-sm"><Clock className="h-4 w-4" />{post.readMins} min read</span></PageHero>
      <Section className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <article className="max-w-2xl">
          <Link to="/blog" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="h-4 w-4" />All articles</Link>
          {post.body.map((b, i) => (
            <div key={i} className="mt-6">
              {b.h && <h2 className="text-xl font-bold">{b.h}</h2>}
              <p className="mt-2 leading-relaxed text-muted-foreground">{b.p}</p>
              {i === 1 && <div className="mt-8"><AdSlot id="blog-post-inline" /></div>}
            </div>
          ))}
          <div className="mt-10 rounded-lg bg-ink p-6 text-ink-foreground">
            <h3 className="text-lg font-bold">Need a driver for your car?</h3>
            <p className="mt-1 text-sm opacity-75">Tell us when and where — our team will confirm the details with you.</p>
            <Button asChild className="mt-4"><Link to="/book">Book a driver</Link></Button>
          </div>
        </article>
        <aside className="space-y-6">
          <AdSlot id="blog-post-sidebar" size="box" />
          <div className="rounded-lg border p-5">
            <h3 className="font-bold">Keep reading</h3>
            <ul className="mt-3 space-y-3 text-sm">{more.map((p) => <li key={p.slug}><Link to="/blog/$slug" params={{ slug: p.slug }} className="hover:text-primary">{p.title}</Link></li>)}</ul>
          </div>
        </aside>
      </Section>
    </>
  );
}
