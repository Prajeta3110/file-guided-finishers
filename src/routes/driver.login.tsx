import { createFileRoute } from "@tanstack/react-router";
import { LoginExperience } from "@/components/site/LoginExperience";
import { seo } from "@/lib/seo";
export const Route=createFileRoute("/driver/login")({head:()=>seo("Driver login","Secure Prajeta driver access to verification and assigned duties."),component:()=> <LoginExperience kind="driver"/>});