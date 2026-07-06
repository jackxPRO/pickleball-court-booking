/** Business-wide constants and safe fallbacks. */

export const BUSINESS = {
  name: "5 Point Pickleball Kiblawan",
  tagline: "Play. Compete. Connect.",
  address: "Kiblawan, Davao del Sur, Philippines",
  operatingHours: "Open Daily: 7:00 AM – 12:00 MN",
  defaultRate: 150,
  currency: "PHP",
  numberOfCourts: 3,
  facebook: "https://www.facebook.com/share/1BVhtjtzm9/",
  messenger:
    process.env.NEXT_PUBLIC_FACEBOOK_PAGE ??
    "https://www.facebook.com/share/1BVhtjtzm9/",
} as const;

/** Opening / closing hour in 24h format (7:00 AM – 12:00 MN). */
export const OPEN_HOUR = 7; // 7:00 AM
export const CLOSE_HOUR = 24; // 12:00 MN (midnight)

/**
 * Time-of-day pricing tiers. Rate applies per hour whose start falls in range.
 * 7:00 AM – 4:00 PM → ₱150 · 4:00 PM – 12:00 MN → ₱200
 */
export const TIME_PRICING = [
  { startHour: 7, endHour: 16, rate: 150, label: "7:00 AM – 4:00 PM" },
  { startHour: 16, endHour: 24, rate: 200, label: "4:00 PM – 12:00 MN" },
] as const;

export const HOLD_MINUTES = 30;

export const GALLERY_CATEGORIES = [
  { value: "all", label: "All" },
  { value: "courts", label: "Courts" },
  { value: "facility", label: "Facility" },
  { value: "events", label: "Events" },
  { value: "tournaments", label: "Tournaments" },
] as const;

export const BOOKING_STATUS_STYLES: Record<
  string,
  { label: string; className: string }
> = {
  pending_payment: {
    label: "Pending Payment",
    className: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-500/15 text-red-300 border-red-500/30",
  },
  completed: {
    label: "Completed",
    className: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
};
