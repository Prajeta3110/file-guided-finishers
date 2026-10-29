import { createFileRoute } from "@tanstack/react-router";
import { LoginExperience } from "@/components/site/LoginExperience";
import { seo } from "@/lib/seo";
export const Route=createFileRoute("/employee/login")({head:()=>seo("Employee login","Secure employee and business owner access to the Prajeta ERP."),component:()=> <LoginExperience kind="employee"/>});