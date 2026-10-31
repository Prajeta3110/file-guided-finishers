export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: "Guides" | "Safety" | "Business" | "Travel";
  readMins: number;
  body: { h?: string; p: string }[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "when-to-hire-a-driver-for-your-own-car",
    title: "When does it make sense to hire a driver for your own car?",
    excerpt: "Long meetings, late nights and family trips — the everyday moments when a professional driver makes life easier.",
    category: "Guides",
    readMins: 4,
    body: [
      { p: "Owning a car gives you freedom, but driving it yourself is not always the best use of your time or energy. A professional driver lets you keep the comfort and privacy of your own vehicle while someone else handles the road." },
      { h: "Busy work days", p: "If your day is a chain of meetings across the city, a driver means no parking hunts and time to take calls or prepare between stops." },
      { h: "Late evenings", p: "After a late dinner, celebration or a long flight, getting home safely matters more than anything. A night driver brings you and your car back together." },
      { h: "Family and elderly travel", p: "Hospital visits, school runs or trips with elderly parents are calmer when you can sit beside your family instead of focusing on traffic." },
      { h: "Long drives", p: "For outstation trips, sharing the load with a professional reduces fatigue and lets you arrive ready for what is next." },
    ],
  },
  {
    slug: "preparing-your-car-for-a-hired-driver",
    title: "A simple checklist before your driver arrives",
    excerpt: "Five quick things to sort out so your trip starts smoothly and on time.",
    category: "Guides",
    readMins: 3,
    body: [
      { p: "A little preparation helps your driver get going quickly and keeps the trip stress-free." },
      { h: "1. Share the right details", p: "Confirm the pickup address, a landmark and your car's transmission type (manual or automatic) when booking." },
      { h: "2. Keep documents in the car", p: "Registration, insurance and pollution certificates should be in the vehicle, as they would be for any journey." },
      { h: "3. Check fuel and tyres", p: "Make sure there is enough fuel for the planned trip and that tyres look properly inflated." },
      { h: "4. Plan your stops", p: "If you have several stops, list them in order so the driver can plan the best route." },
      { h: "5. Keep your booking reference handy", p: "Your reference and phone number let you track the booking and help our support team assist you quickly." },
    ],
  },
  {
    slug: "how-we-review-driver-partners",
    title: "How we review driver partners before they take bookings",
    excerpt: "Why uploading documents is never enough — and what our manual review looks at.",
    category: "Safety",
    readMins: 3,
    body: [
      { p: "Trust is the foundation of letting someone drive your car. That is why no driver is approved automatically on Prajeta." },
      { h: "A real person reviews every application", p: "Applications move from submitted to under review, and only our team can approve them after checking the details." },
      { h: "Licence and identity", p: "Licence details and expiry dates are recorded, and identity is checked as part of the review." },
      { h: "Ongoing responsibility", p: "Drivers whose documents expire are not assigned until they are renewed. Any concern you raise with your booking reference is looked into by our team." },
    ],
  },
  {
    slug: "drivers-for-businesses-and-societies",
    title: "Driver staffing for offices, hotels and residential societies",
    excerpt: "How organisations can arrange regular, dependable drivers without managing hiring themselves.",
    category: "Business",
    readMins: 4,
    body: [
      { p: "Many organisations need drivers on a regular schedule — for executives, guests, residents or company vehicles — but do not want the effort of hiring and managing them directly." },
      { h: "Tell us the requirement", p: "Share your city, schedule, number of drivers and the type of vehicles. We use this to prepare a quote that fits your needs." },
      { h: "Monthly arrangements", p: "Regular drivers on a monthly basis give you continuity, with one point of contact for changes." },
      { h: "Events and peak days", p: "For weddings, conferences and launches, valet and driver teams can be planned in advance." },
    ],
  },
];

export const getPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
