import { activeAd } from "@/lib/ads";

/** Optional promotional slot. Renders nothing unless an approved, in-date campaign is configured for it. */
export function AdSlot({ id, size = "banner" }: { id: string; size?: "banner" | "box" }) {
  const ad = activeAd(id);
  if (!ad) return null;
  return (
    <aside data-ad-slot={id} aria-label={ad.sponsored ? "Sponsored" : "Promotion"} className={`overflow-hidden rounded-lg border bg-card ${size === "box" ? "min-h-64" : ""}`}>
      <a href={ad.ctaUrl} rel={ad.sponsored ? "sponsored noopener" : undefined} className="block">
        <picture>
          {ad.mobileImage && <source media="(max-width: 640px)" srcSet={ad.mobileImage} />}
          <img src={ad.desktopImage} alt={ad.alt} loading="lazy" className="w-full object-cover" />
        </picture>
        <div className="flex items-center justify-between gap-3 p-3 text-sm">
          <span><span className="mr-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{ad.sponsored ? "Sponsored" : "Promotion"}</span>{ad.title}</span>
          <span className="font-semibold text-primary">{ad.ctaLabel} →</span>
        </div>
      </a>
    </aside>
  );
}
