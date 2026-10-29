import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LoginExperience } from "@/components/site/LoginExperience";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/site/Field";
import { Section } from "@/components/site/Layout";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Prajeta" },
      { name: "description", content: "Sign in to see your Prajeta bookings." },
      { property: "og:title", content: "Sign in — Prajeta" },
      { property: "og:description", content: "Sign in to see your Prajeta bookings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <LoginExperience kind="customer" />,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/account" }); });
    const { data: sub } = supabase.auth.onAuthStateChange((e) => { if (e === "SIGNED_IN") navigate({ to: "/account" }); });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")), password = String(f.get("password"));
    setBusy(true);
    const { data, error } = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth" } });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    if (mode === "up" && !data.session) setCheckEmail(true);
  }

  async function google() {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (r.error) toast.error("Google sign-in failed");
  }

  return (
    <Section className="max-w-md">
      <h1 className="text-2xl font-bold">{mode === "in" ? "Sign in" : "Create your account"}</h1>
      {checkEmail ? (
        <p className="mt-4 text-muted-foreground">Check your inbox and tap the confirmation link, then sign in.</p>
      ) : (
        <>
          <Button variant="outline" className="mt-6 w-full" onClick={google}>Continue with Google</Button>
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <Field label="Email"><Input name="email" type="email" required /></Field>
            <Field label="Password"><Input name="password" type="password" minLength={8} required /></Field>
            <Button type="submit" className="w-full" disabled={busy}>{mode === "in" ? "Sign in" : "Create account"}</Button>
          </form>
          <button className="mt-4 text-sm underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
            {mode === "in" ? "First time? Create an account" : "Have an account? Sign in"}
          </button>
        </>
      )}
    </Section>
  );
}
