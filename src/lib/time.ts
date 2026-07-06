import { OPEN_HOUR, CLOSE_HOUR } from "./constants";

export interface TimeSlot {
  /** 24h start e.g. "08:00" */
  start: string;
  /** 24h end e.g. "09:00" */
  end: string;
  /** friendly label e.g. "8:00 AM" */
  label: string;
  hour: number;
}

/** All hourly slots between opening and closing time. */
export function generateHourlySlots(
  openHour = OPEN_HOUR,
  closeHour = CLOSE_HOUR
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  for (let h = openHour; h < closeHour; h++) {
    const start = `${String(h).padStart(2, "0")}:00`;
    const end = `${String(h + 1).padStart(2, "0")}:00`;
    const period = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    slots.push({ start, end, label: `${hour12}:00 ${period}`, hour: h });
  }
  return slots;
}

/** Whether a slot (by hour) is in the past for a given date. */
export function isSlotInPast(date: string, hour: number): boolean {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  if (date > localToday) return false;
  if (date < todayStr) return true;
  // same day — compare hour
  return hour <= now.getHours();
}

/** True if two [start,end) hour ranges overlap. */
export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return aStart < bEnd && bStart < aEnd;
}
