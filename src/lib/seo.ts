export function seo(title: string, description: string, image?: string) {
  const t = `${title} | Prajeta`;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(image?.startsWith("https://") ? [{property:"og:image",content:image},{name:"twitter:image",content:image}] : []),
    ],
  };
}

export const FAQS = [
  { q: "Do you provide the car?", a: "No. Prajeta provides professional drivers for your own vehicle — car, SUV or luxury car." },
  { q: "How are drivers verified?", a: "Each driver submits licence and ID details, which our team checks against originals. Police verification status is recorded. A driver is only approved after manual review — never automatically." },
  { q: "How is the fare calculated?", a: "Fares depend on the city, service and duration. Our team confirms the tariff before your booking is accepted, including any night, waiting or outstation charges." },
  { q: "Which cities do you serve?", a: "We accept requests from across India and confirm availability in your area before assigning a driver." },
  { q: "Can I hire a monthly or permanent driver?", a: "Yes. Use the quote request on the Monthly, Permanent or Corporate pages and our team will get in touch." },
  { q: "How do I cancel?", a: "Contact support with your booking reference. Cancellation charges, if any, follow our Cancellation & Refund Policy." },
];
