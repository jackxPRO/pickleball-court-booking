import type { PricingRule } from "@/types/database";
import { TIME_PRICING } from "@/lib/constants";

/**
 * Resolve the applicable hourly rate for a single hour-of-day using the
 * business time-of-day pricing tiers (7AM–4PM ₱150, 4PM–12MN ₱200).
 */
export function rateForHour(hour: number): number {
  const tier = TIME_PRICING.find(
    (t) => hour >= t.startHour && hour < t.endHour
  );
  return tier ? tier.rate : TIME_PRICING[TIME_PRICING.length - 1].rate;
}

/** Total amount for a set of selected hours using time-of-day pricing. */
export function amountForHours(hours: number[]): number {
  return hours.reduce((sum, h) => sum + rateForHour(h), 0);
}

/** Total amount for a contiguous [startHour, endHour) range. */
export function amountForRange(startHour: number, endHour: number): number {
  let total = 0;
  for (let h = startHour; h < endHour; h++) total += rateForHour(h);
  return total;
}

/**
 * Legacy: resolve a flat hourly rate for a date from pricing rules.
 * Kept for compatibility; time-of-day pricing is the primary model.
 */
export function resolveHourlyRate(
  date: string,
  fallbackRate: number,
  rules: PricingRule[] = []
): number {
  const d = new Date(`${date}T00:00:00`);
  const day = d.getDay(); // 0 Sun ... 6 Sat
  const isWeekend = day === 0 || day === 6;

  const active = rules.filter((r) => r.active);

  const holiday = active.find(
    (r) => r.rule_type === "holiday" && r.specific_date === date
  );
  let rate = fallbackRate;
  if (holiday) {
    rate = holiday.rate;
  } else {
    const typeRule = active.find((r) =>
      isWeekend ? r.rule_type === "weekend" : r.rule_type === "weekday"
    );
    if (typeRule) rate = typeRule.rate;
  }

  const promo = active
    .filter((r) => r.rule_type === "promo" && (r.discount_percent ?? 0) > 0)
    .sort((a, b) => (b.discount_percent ?? 0) - (a.discount_percent ?? 0))[0];
  if (promo) {
    rate = rate * (1 - (promo.discount_percent ?? 0) / 100);
  }

  return Math.round(rate);
}

/** Total amount for a number of hours at a resolved rate. */
export function calculateAmount(hours: number, hourlyRate: number): number {
  return Math.round(hours * hourlyRate);
}
