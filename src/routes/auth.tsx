import { createFileRoute } from "@tanstack/react-router";
import { LoginExperience } from "@/components/site/LoginExperience";
import { seo } from "@/lib/seo";
export const Route=createFileRoute("/auth")({head:()=>seo("Account sign in","Secure access to your Prajeta customer account."),component:()=> <LoginExperience kind="customer"/>});
