import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Briefcase, Moon, Route as RouteIcon, ShoppingBag, CalendarDays, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getService } from "@/lib/site";

const NEEDS = [
  { id: "errands", label: "A few hours", icon: ShoppingBag, slug: "hourly-driver", why: "Ideal for meetings, shopping, hospital visits or airport runs in your own car." },
  { id: "day", label: "A busy day", icon: Briefcase, slug: "full-day-driver", why: "One driver stays with you through a full day of city travel." },
  { id: "night", label: "Late night", icon: Moon, slug: "night-driver", why: "Get yourself and your car home safely after a late event or dinner." },
  { id: "trip", label: "Out of town", icon: RouteIcon, slug: "outstation-driver", why: "Long one-way or round trips without the fatigue of driving yourself." },
  { id: "regular", label: "Every day", icon: CalendarDays, slug: "monthly-driver", why: "A regular driver on a monthly arrangement for your daily routine." },
  { id: "business", label: "For a company", icon: Users, slug: "corporate-driver-staffing", why: "Driver staffing for offices, hotels, societies and fleets." },
] as const;

export function ServiceFinder() {
  const [active, setActive] = useState<(typeof NEEDS)[number]["id"]>("errands");
  const need = NEEDS.find((n) => n.id === active)!;
  const service = getService(need.slug);
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div role="tablist" aria-label="What do you need a driver for?" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {NEEDS.map((n) => (
          <button
            key={n.id}
            role="tab"
            aria-selected={active === n.id}
            onClick={() => setActive(n.id)}
            className={`flex min-h-24 flex-col items-start justify-between rounded-lg border p-4 text-left transition-colors ${active === n.id ? "border-primary bg-accent" : "bg-card hover:border-foreground/30"}`}
          >
            <n.icon className={`h-5 w-5 ${active === n.id ? "text-primary" : "text-muted-foreground"}`} />
            <span className="mt-3 text-sm font-semibold">{n.label}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" className="flex flex-col justify-between rounded-lg bg-ink p-7 text-ink-foreground">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Recommended</p>
          <h3 className="mt-2 text-2xl font-bold">{service?.title}</h3>
          <p className="mt-3 opacity-80">{need.why}</p>
          <p className="mt-2 text-sm opacity-60">{service?.short}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild><Link to="/book">Book this service <ArrowRight /></Link></Button>
          <Button asChild variant="secondary"><Link to="/services/$slug" params={{ slug: need.slug }}>Learn more</Link></Button>
        </div>
      </div>
    </div>
  );
}
