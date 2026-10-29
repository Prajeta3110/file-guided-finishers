import { createFileRoute } from "@tanstack/react-router";
import { LoginExperience } from "@/components/site/LoginExperience";
import { seo } from "@/lib/seo";
import photo from "@/assets/chauffeur-reference.asset.json";
export const Route=createFileRoute("/driver/login")({head:()=>seo("Driver login","Secure Prajeta driver access to verification and assigned duties.",photo.url),component:()=> <LoginExperience kind="driver"/>});