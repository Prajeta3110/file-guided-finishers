import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

export function Field({ label, error, children, hint }: { label: string; error?: string | undefined; hint?: string | undefined; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

export const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function fieldErrors(issues: { path: (string | number)[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) {
    const k = String(i.path[0]);
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

export function Confirmation({ title, reference, children }: { title: string; reference: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-8 text-center shadow-card">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-2xl text-accent-foreground">✓</div>
      <h2 className="mt-4 text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-muted-foreground">Your reference number</p>
      <div className="mt-2 inline-block rounded-lg bg-muted px-4 py-2 font-mono text-xl font-bold tracking-wider">{reference}</div>
      <div className="mt-4 text-sm text-muted-foreground">{children}</div>
    </div>
  );
}
