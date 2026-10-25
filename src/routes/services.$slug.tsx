import { createFileRoute, notFound } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { PageHero, Section } from "@/components/site/Layout";
import { BookingForm } from "@/components/site/BookingForm";
import { QuoteForm } from "@/components/site/QuoteForm";
import { getService, STATES_NOTE } from "@/lib/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    const service = getService(params.slug);
    if (!service) throw notFound();
    return { service };
  },
  head: ({ loaderData }) =>
    loaderData ? seo(`${loaderData.service.title} Service`, loaderData.service.description) : { meta: [{ title: "Service not found | Prajeta" }, { name: "robots", content: "noindex" }] },
  component: ServicePage,
});

function ServicePage() {
  const { service } = Route.useLoaderData();
  return (
    <>
      <PageHero eyebrow="Service" title={`${service.title} Service`}>{service.description}</PageHero>
      <Section className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="text-2xl font-bold">What's included</h2>
          <ul className="mt-4 space-y-3">
            {service.points.map((p) => (
              <li key={p} className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-primary" /> {p}</li>
            ))}
          </ul>
          <div className="mt-8 rounded-xl bg-muted p-5 text-sm text-muted-foreground">
            <div className="font-semibold text-foreground">Availability</div>
            <p className="mt-1">{STATES_NOTE}</p>
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-2xl font-bold">{service.flow === "quote" ? "Request a quote" : "Book this service"}</h2>
          {service.flow === "quote" ? <QuoteForm defaultKind={service.slug} /> : <BookingForm defaultService={service.slug} />}
        </div>
      </Section>
    </>
  );
}
