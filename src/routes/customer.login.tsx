import { createFileRoute } from "@tanstack/react-router";
import { LoginExperience } from "@/components/site/LoginExperience";
import { seo } from "@/lib/seo";
import photo from "@/assets/chauffeur-reference.asset.json";
export const Route=createFileRoute("/customer/login")({head:()=>seo("Customer login","Secure customer access to Prajeta bookings and payments.",photo.url),component:()=> <LoginExperience kind="customer"/>});