// Business configuration. Contact details are placeholders until the business supplies real ones.
export const SITE = {
  name: "Prajeta",
  tagline: "Trusted drivers for your own car, across India",
  phone: "", // e.g. "+91XXXXXXXXXX" — not yet provided
  whatsapp: "", // digits only, e.g. "91XXXXXXXXXX" — not yet provided
  email: "", // not yet provided
  address: "", // not yet provided
};

export const PLACEHOLDER = "To be announced";

export function whatsappHref(text = "Hi Prajeta, I need a driver.") {
  if (!SITE.whatsapp) return null;
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export type Service = {
  slug: string;
  title: string;
  short: string;
  description: string;
  points: string[];
  flow: "booking" | "quote";
  tripType?: string;
};

export const SERVICES: Service[] = [
  {
    slug: "hourly-driver",
    title: "Hourly Driver",
    short: "A driver for a few hours — errands, meetings, shopping.",
    description:
      "Book a professional driver for your own car by the hour. Ideal for meetings, hospital visits, shopping trips or a night out when you'd rather not drive.",
    points: ["Minimum package set by your city", "Manual & automatic cars", "Extra hours billed per configured rate"],
    flow: "booking",
    tripType: "hourly",
  },
  {
    slug: "full-day-driver",
    title: "Full-Day Driver",
    short: "8–12 hour packages for busy days in the city.",
    description:
      "A dedicated driver for the whole day. Perfect for weddings, family outings, multiple appointments or business days on the move.",
    points: ["8 or 12 hour packages", "Meal break arrangements", "Overtime as per tariff"],
    flow: "booking",
    tripType: "full_day",
  },
  {
    slug: "night-driver",
    title: "Night Driver",
    short: "Late-night pickups and safe drops home.",
    description:
      "Out late? A verified driver brings you and your car home safely. Also suitable for airport runs and late-night pickup/drop.",
    points: ["Night surcharge as per tariff", "Pickup & drop", "Airport runs"],
    flow: "booking",
    tripType: "night",
  },
  {
    slug: "outstation-driver",
    title: "Outstation Driver",
    short: "Long drives, one-way or round trips.",
    description:
      "Travel intercity in your own car with an experienced highway driver. One-way and round trips, with driver stay and return arrangements handled transparently.",
    points: ["One-way or round trip", "Driver allowance & stay as per tariff", "Highway-experienced drivers"],
    flow: "booking",
    tripType: "outstation",
  },
  {
    slug: "monthly-driver",
    title: "Monthly Driver",
    short: "A fixed driver on a monthly contract.",
    description:
      "Get a regular driver for daily office commutes, school runs or family needs on a monthly arrangement with backup support.",
    points: ["Fixed schedule", "Replacement on leave days", "Monthly invoicing"],
    flow: "quote",
  },
  {
    slug: "permanent-driver",
    title: "Permanent Driver",
    short: "Hire a full-time driver, screened by us.",
    description:
      "We source and screen candidates for a long-term, full-time position with your household or business.",
    points: ["Shortlisted, screened candidates", "Trial period", "Documentation support"],
    flow: "quote",
  },
  {
    slug: "corporate-driver-staffing",
    title: "Corporate Staffing",
    short: "Driver staffing for companies and fleets.",
    description:
      "Reliable drivers for executive cars, company fleets, hotels and residential societies, with consolidated billing and an account manager.",
    points: ["Multiple drivers & shifts", "Consolidated invoicing", "Dedicated coordinator"],
    flow: "quote",
  },
  {
    slug: "event-valet-drivers",
    title: "Event & Valet",
    short: "Valet and driver teams for events.",
    description:
      "Uniformed valet and driver teams for weddings, corporate events, hotels and venues.",
    points: ["Uniformed teams", "Supervisor on site", "Scales to event size"],
    flow: "quote",
  },
];

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);

export const STATES_NOTE =
  "We're onboarding drivers city by city. Submit a request for any Indian city — our team confirms availability before anything is assigned.";

export const BOOKING_STATUS_LABEL: Record<string, string> = {
  REQUESTED: "Requested",
  AWAITING_ASSIGNMENT: "Awaiting assignment",
  ASSIGNED: "Driver assigned",
  ACCEPTED: "Confirmed",
  DRIVER_ARRIVED: "Driver arrived",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_DRIVER_AVAILABLE: "No driver available",
  NEW: "Received",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SUSPENDED: "Suspended",
};
