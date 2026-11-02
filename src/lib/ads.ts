// Promotional campaigns. Only add approved, real campaigns here; empty slots are hidden automatically.
export type Ad = {
  slot: string; title: string; alt: string; desktopImage: string; mobileImage?: string;
  ctaLabel: string; ctaUrl: string; sponsored: boolean; start: string; end: string; active: boolean; priority: number;
};

export const ADS: Ad[] = [];

const safeUrl = (u: string) => u.startsWith("/") || u.startsWith("https://");

export function activeAd(slot: string, now = new Date(), ads: Ad[] = ADS): Ad | null {
  return ads
    .filter((a) => a.slot === slot && a.active && safeUrl(a.ctaUrl) && safeUrl(a.desktopImage) && new Date(a.start) <= now && now <= new Date(a.end))
    .sort((a, b) => b.priority - a.priority)[0] ?? null;
}
