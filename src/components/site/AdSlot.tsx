import { Megaphone } from "lucide-react";
import { Link } from "@tanstack/react-router";

/** Reserved advertising space. Replace the placeholder with a real ad/banner when a partner is booked. */
export function AdSlot({ id, size = "banner" }: { id: string; size?: "banner" | "box" }) {
  return (
    <aside
      data-ad-slot={id}
      aria-label="Advertisement"
      className={`flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/60 p-6 text-center text-muted-foreground ${size === "box" ? "min-h-64" : "min-h-28"}`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest">Advertisement</span>
      <Megaphone className="h-5 w-5" />
      <p className="text-sm">Your brand could appear here.</p>
      <Link to="/contact" className="text-xs font-semibold text-primary">Advertise with Prajeta →</Link>
    </aside>
  );
}
