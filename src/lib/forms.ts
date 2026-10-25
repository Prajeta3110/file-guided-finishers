import { z } from "zod";

const phone = z
  .string()
  .trim()
  .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

export const bookingSchema = z.object({
  service_slug: z.string().min(1).max(60),
  city: z.string().trim().min(2, "City is required").max(80),
  pickup_address: z.string().trim().min(5, "Enter the pickup address").max(300),
  destination: z.string().trim().max(300).optional().or(z.literal("")),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Pick a time"),
  duration_hours: z.coerce.number().int().min(1).max(240),
  trip_type: z.string().max(40).optional(),
  transmission: z.enum(["manual", "automatic", "any"]),
  vehicle_type: z.string().trim().max(60).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  customer_name: z.string().trim().min(2, "Enter your name").max(100),
  customer_phone: phone,
  accept_terms: z.literal(true, { errorMap: () => ({ message: "Please accept the terms" }) }),
});

export const quoteSchema = z.object({
  kind: z.string().min(1).max(60),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  contact_name: z.string().trim().min(2, "Enter your name").max(100),
  phone,
  email: z.string().trim().email("Invalid email").max(255).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required").max(80),
  drivers_needed: z.coerce.number().int().min(1).max(1000),
  details: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const driverSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(100),
  phone,
  email: z.string().trim().email("Invalid email").max(255).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required").max(80),
  preferred_areas: z.string().trim().max(300).optional().or(z.literal("")),
  experience_years: z.coerce.number().int().min(0).max(50),
  licence_number: z.string().trim().min(6, "Enter your licence number").max(30),
  licence_expiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter licence expiry"),
  id_type: z.enum(["aadhaar", "pan", "voter_id", "passport"]),
  id_last4: z.string().regex(/^[A-Za-z0-9]{4}$/, "Last 4 characters only"),
  police_verification: z.enum(["not_started", "applied", "completed"]),
  transmissions: z.array(z.enum(["manual", "automatic"])).min(1, "Select at least one"),
  services: z.array(z.string().max(60)).min(1, "Select at least one service"),
  availability: z.string().max(60).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: "Consent is required" }) }),
});

export const trackSchema = z.object({
  reference: z.string().trim().toUpperCase().regex(/^PRJ-[A-Z0-9]{4}-[A-Z0-9]{4}$/, "Reference looks like PRJ-XXXX-XXXX"),
  phone,
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone,
  email: z.string().trim().email().max(255).optional().or(z.literal("")),
  message: z.string().trim().min(5, "Tell us a bit more").max(1000),
});

export const normalizePhone = (p: string) => p.replace(/^\+91/, "");
