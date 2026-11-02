// Business configuration. Contact details supplied by the business.
export const SITE = {
  name: "Prajeta",
  tagline: "Your Journey, In Trusted Hands",
  phone: "+918087222736",
  whatsapp: "918087222736", // digits only
  email: "nascentautoinfrastructure@gmail.com",
  address: "Bopodi, Pune",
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
    slug: "on-demand-driver",
    title: "On-Demand Driver",
    short: "Arrange a driver for local travel, errands, meetings, shopping and everyday requirements.",
    description:
      "Need a driver at short notice? Arrange a professional driver for your own car for local travel, errands, meetings, shopping and everyday requirements, subject to availability.",
    points: ["Local travel and errands", "Manual & automatic cars", "Charges confirmed before the trip"],
    flow: "booking",
    tripType: "hourly",
  },
  {
    slug: "hourly-driver",
    title: "Hourly Driver Services",
    short: "Hire a driver for the hours you need, including short trips, appointments and multiple stops.",
    description:
      "Book a professional driver for your own car by the hour. Ideal for meetings, hospital visits, shopping trips or a night out when you'd rather not drive.",
    points: ["Minimum package set by your city", "Manual & automatic cars", "Extra hours billed per configured rate"],
    flow: "booking",
    tripType: "hourly",
  },
  {
    slug: "full-day-driver",
    title: "Half-Day & Full-Day Driver",
    short: "Enjoy your day without worrying about driving — family outings, business schedules or personal commitments.",
    description:
      "A dedicated driver for the whole day. Perfect for weddings, family outings, multiple appointments or business days on the move.",
    points: ["8 or 12 hour packages", "Meal break arrangements", "Overtime as per tariff"],
    flow: "booking",
    tripType: "full_day",
  },
  {
    slug: "night-driver",
    title: "Night Driver",
    short: "Driving assistance for late-night travel and scheduled returns, subject to availability.",
    description:
      "Out late? A verified driver brings you and your car home safely. Also suitable for airport runs and late-night pickup/drop.",
    points: ["Night surcharge as per tariff", "Pickup & drop", "Airport runs"],
    flow: "booking",
    tripType: "night",
  },
  {
    slug: "outstation-driver",
    title: "Outstation Driver",
    short: "Plan road trips, intercity travel and long-distance journeys in your own vehicle.",
    description:
      "Travel intercity in your own car with an experienced highway driver. One-way and round trips, with driver stay and return arrangements handled transparently.",
    points: ["One-way or round trip", "Driver allowance & stay as per tariff", "Highway-experienced drivers"],
    flow: "booking",
    tripType: "outstation",
  },
  {
    slug: "monthly-driver",
    title: "Monthly & Dedicated Driver",
    short: "Regular driver arrangements for your family, daily commute or business.",
    description:
      "Get a regular driver for daily office commutes, school runs or family needs on a monthly arrangement with backup support.",
    points: ["Fixed schedule", "Replacement on leave days", "Monthly invoicing"],
    flow: "quote",
  },
  {
    slug: "permanent-driver",
    title: "Permanent Driver Placement",
    short: "Find a dedicated driver for your home or organisation.",
    description:
      "We source and screen candidates for a long-term, full-time position with your household or business.",
    points: ["Shortlisted, screened candidates", "Trial period", "Documentation support"],
    flow: "quote",
  },
  {
    slug: "corporate-driver-staffing",
    title: "Corporate Driver Solutions",
    short: "Professional driver arrangements for companies, institutions and business operations.",
    description:
      "Reliable drivers for executive cars, company fleets, hotels and residential societies, with consolidated billing and an account manager.",
    points: ["Multiple drivers & shifts", "Consolidated invoicing", "Dedicated coordinator"],
    flow: "quote",
  },
  {
    slug: "event-valet-drivers",
    title: "Event & Valet Drivers",
    short: "Driving support for weddings, celebrations, corporate events and hospitality requirements.",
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
