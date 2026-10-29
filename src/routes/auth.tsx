import { createFileRoute } from "@tanstack/react-router";
import { LoginExperience } from "@/components/site/LoginExperience";
import { seo } from "@/lib/seo";
import photo from "@/assets/chauffeur-reference.asset.json";
export const Route=createFileRoute("/auth")({head:()=>seo("Account sign in","Secure access to your Prajeta customer account.",photo.url),component:()=> <LoginExperience kind="customer"/>});
