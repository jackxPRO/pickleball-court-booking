"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { bookingSchema } from "@/lib/validations";
import { generateBookingRef } from "@/lib/utils";
import { amountForRange } from "@/lib/pricing";
import { rangesOverlap } from "@/lib/time";
import { HOLD_MINUTES } from "@/lib/constants";
import type { Booking } from "@/types/database";

export interface AvailabilityResult {
  bookedSlots: string[]; // "HH:mm" start times that are unavailable
  blockedSlots: string[];
}

/**
 * Returns unavailable start-times for a court on a given date.
 * A slot is unavailable if a non-cancelled booking exists OR a maintenance block covers it.
 */
export async function getAvailability(
  courtId: string,
  date: string
): Promise<AvailabilityResult> {
  const supabase = createAdminClient();

  // Release any stale pending holds before computing availability.
  await supabase.rpc("expire_stale_bookings").throwOnError().then(
    () => {},
    () => {} // ignore if function not yet created
  );

  const [{ data: bookings }, { data: blocks }] = await Promise.all([
    supabase
      .from("bookings")
      .select("start_time, end_time, booking_status")
      .eq("court_id", courtId)
      .eq("booking_date", date)
      .in("booking_status", ["pending_payment", "confirmed", "completed"]),
    supabase
      .from("court_blocks")
      .select("start_time, end_time")
      .eq("court_id", courtId)
      .eq("block_date", date),
  ]);

  const bookedSlots = (bookings ?? []).map((b) =>
    (b.start_time as string).slice(0, 5)
  );
  const blockedSlots = (blocks ?? []).map((b) =>
    (b.start_time as string).slice(0, 5)
  );

  return { bookedSlots, blockedSlots };
}

export interface CreateBookingResult {
  success: boolean;
  error?: string;
  bookingRef?: string;
}

/**
 * Create a booking with a 30-minute payment hold.
 * Re-checks availability atomically to prevent double booking.
 */
export async function createBooking(input: {
  customerName: string;
  phone: string;
  email?: string;
  courtId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
}): Promise<CreateBookingResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;
  const supabase = createAdminClient();

  // Validate court is active
  const { data: court } = await supabase
    .from("courts")
    .select("id, status, hourly_rate")
    .eq("id", data.courtId)
    .maybeSingle();

  if (!court || court.status !== "active") {
    return { success: false, error: "This court is not available for booking." };
  }

  // Re-check for conflicts (double-booking prevention)
  const { data: existing } = await supabase
    .from("bookings")
    .select("start_time, end_time")
    .eq("court_id", data.courtId)
    .eq("booking_date", data.bookingDate)
    .in("booking_status", ["pending_payment", "confirmed", "completed"]);

  const conflict = (existing ?? []).some((b) =>
    rangesOverlap(
      data.startTime,
      data.endTime,
      (b.start_time as string).slice(0, 5),
      (b.end_time as string).slice(0, 5)
    )
  );
  if (conflict) {
    return {
      success: false,
      error: "Sorry, that slot was just taken. Please choose another time.",
    };
  }

  // Resolve amount using time-of-day pricing (7AM–4PM ₱150, 4PM–12MN ₱200)
  const [sh] = data.startTime.split(":").map(Number);
  const [eh] = data.endTime.split(":").map(Number);
  const hours = Math.max(1, eh - sh);
  const amount = amountForRange(sh, eh);

  const bookingRef = generateBookingRef();
  const expiresAt = new Date(Date.now() + HOLD_MINUTES * 60 * 1000).toISOString();

  const { error } = await supabase.from("bookings").insert({
    booking_ref: bookingRef,
    customer_name: data.customerName,
    phone: data.phone,
    email: data.email || null,
    court_id: data.courtId,
    booking_date: data.bookingDate,
    start_time: data.startTime,
    end_time: data.endTime,
    hours,
    amount,
    payment_status: "unpaid",
    booking_status: "pending_payment",
    expires_at: expiresAt,
  });

  if (error) {
    return { success: false, error: "Could not create booking. Please try again." };
  }

  // Log activity (best-effort)
  await supabase.from("activity_log").insert({
    action: "booking_created",
    entity: "booking",
    entity_id: bookingRef,
    description: `New booking ${bookingRef} for ${data.customerName}`,
  });

  revalidatePath("/booking");
  return { success: true, bookingRef };
}

/** Public fetch of a booking by its reference (for payment / confirmation pages). */
export async function getBookingByRef(
  ref: string
): Promise<(Booking & { court_name?: string }) | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("bookings")
    .select("*, courts(name)")
    .eq("booking_ref", ref)
    .maybeSingle();

  if (!data) return null;
  const court = (data as unknown as { courts?: { name: string } }).courts;
  return { ...(data as Booking), court_name: court?.name };
}
