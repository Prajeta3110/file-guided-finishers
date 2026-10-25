// Fare estimate from an admin-entered tariff. Pure, shared by form and server.
export type TariffRates = {
  base_amount: number;
  included_hours: number | null;
  extra_hour_amount: number | null;
  night_charge: number | null;
};

export type Estimate = {
  lines: { label: string; amount: number }[];
  total: number;
  /** Extra hours exist but no extra-hour rate is set, so total excludes them. */
  extraUnpriced: boolean;
};

/** True if any hour of the trip falls between 10 pm and 6 am IST. */
export function touchesNight(startHourIst: number, hours: number) {
  for (let i = 0; i < Math.min(hours, 24); i++) {
    const h = (startHourIst + i) % 24;
    if (h >= 22 || h < 6) return true;
  }
  return false;
}

export function estimateFare(t: TariffRates, hours: number, startHourIst: number | null, isNightService = false): Estimate {
  const lines: Estimate["lines"] = [];
  const base = Number(t.base_amount);
  const incl = t.included_hours;
  lines.push({ label: incl ? `Base fare (first ${incl} hours)` : "Base fare", amount: base });
  let extraUnpriced = false;
  if (incl && hours > incl) {
    const extra = hours - incl;
    if (t.extra_hour_amount != null) lines.push({ label: `Extra ${extra} hour${extra > 1 ? "s" : ""} × ₹${Number(t.extra_hour_amount)}`, amount: extra * Number(t.extra_hour_amount) });
    else extraUnpriced = true;
  }
  const night = t.night_charge != null && Number(t.night_charge) > 0 && (isNightService || (startHourIst != null && touchesNight(startHourIst, hours)));
  if (night) lines.push({ label: "Night charge (10 pm – 6 am)", amount: Number(t.night_charge) });
  const total = Math.round(lines.reduce((s, l) => s + l.amount, 0) * 100) / 100;
  return { lines, total, extraUnpriced };
}
