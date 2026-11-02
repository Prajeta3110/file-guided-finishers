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
  { q: "What is Prajeta?", a: "Prajeta is a professional driver-service platform that helps individuals, families and businesses arrange drivers for their own vehicles." },
  { q: "Do you provide the car?", a: "No. Prajeta arranges a professional driver for your own vehicle. You travel in the car you know and prefer." },
  { q: "Are Prajeta drivers verified?", a: "Prajeta's driver onboarding framework includes third-party background checks, police verification and verification of essential identity and driving licence documents. Verification status is subject to completion of the applicable checks." },
  { q: "What documents are verified?", a: "The driver onboarding process includes PAN Card, Aadhaar and driving licence verification through applicable verification methods." },
  { q: "Does Prajeta conduct police verification?", a: "Police verification forms part of our driver screening process. The verification status is subject to completion and validation of the applicable process." },
  { q: "Does Prajeta use a third-party agency for background checks?", a: "Yes. Driver background checks are conducted through a professional third-party verification agency as part of the onboarding framework." },
  { q: "What types of driver services are available?", a: "Depending on availability, customers can enquire about on-demand, hourly, half-day, full-day, night, outstation, monthly, permanent placement, corporate and event driver services." },
  { q: "Can I book a driver for a few hours?", a: "Yes. Hourly booking options are intended for customers who need a driver for a limited duration." },
  { q: "Can I arrange a monthly driver?", a: "Yes. You can submit your monthly driver requirement for coordination." },
  { q: "How do I confirm my booking?", a: "Select your service, enter the required details, review the fare and booking terms, and complete the required advance payment. Confirmation is subject to successful payment verification and the applicable allocation process." },
  { q: "Can I cancel or reschedule a booking?", a: "Yes, subject to the applicable cancellation, refund and rescheduling policy." },
];
