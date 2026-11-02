import { Link } from "@tanstack/react-router";
import { Zap, Clock, Sun, Moon, Route as RouteIcon, CalendarDays, UserRound, Building2, Sparkles, ArrowRight } from "lucide-react";
import { SERVICES } from "@/lib/site";

const ICONS: Record<string, typeof Clock> = {
  "on-demand-driver": Zap,
  "hourly-driver": Clock,
  "full-day-driver": Sun,
  "night-driver": Moon,
  "outstation-driver": RouteIcon,
  "monthly-driver": CalendarDays,
  "permanent-driver": UserRound,
  "corporate-driver-staffing": Building2,
  "event-valet-drivers": Sparkles,
};

export function ServiceGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {SERVICES.map((s) => {
        const Icon = ICONS[s.slug] ?? Clock;
        return (
          <Link key={s.slug} to="/services/$slug" params={{ slug: s.slug }}
            className="group rounded-2xl border bg-card p-6 shadow-card transition hover:-translate-y-1 hover:border-primary hover:shadow-lift">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="h-5 w-5" /></span>
            <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.short}</p>
            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary">
              {s.flow === "quote" ? "Get a quote" : "Book now"} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
