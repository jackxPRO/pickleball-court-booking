"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { BookingStatus } from "@/types/database";

async function logActivity(action: string, description: string, entityId?: string) {
  const supabase = createClient();
  await supabase.from("activity_log").insert({
    action,
    entity: "booking",
    entity_id: entityId,
    description,
  });
}

export async function approvePayment(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase
    .from("bookings")
    .update({
      booking_status: "confirmed",
      payment_status: "paid",
      expires_at: null,
    })
    .eq("id", id);
  if (error) return { error: error.message };
  await logActivity("payment_approved", `Payment approved for booking ${id}`, id);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  return { success: true };
}

export async function rejectPayment(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase
    .from("bookings")
    .update({ booking_status: "cancelled", payment_status: "unpaid" })
    .eq("id", id);
  if (error) return { error: error.message };
  await logActivity("payment_rejected", `Payment rejected for booking ${id}`, id);
  revalidatePath("/admin/bookings");
  return { success: true };
}

export async function updateBookingStatus(id: string, status: BookingStatus) {
  await requireAdmin();
  const supabase = createClient();
  const patch: Record<string, unknown> = { booking_status: status };
  if (status === "confirmed") {
    patch.payment_status = "paid";
    patch.expires_at = null;
  }
  const { error } = await supabase.from("bookings").update(patch).eq("id", id);
  if (error) return { error: error.message };
  await logActivity("booking_status_changed", `Booking ${id} set to ${status}`, id);
  revalidatePath("/admin/bookings");
  return { success: true };
}

export async function editBooking(
  id: string,
  patch: {
    customer_name?: string;
    phone?: string;
    email?: string;
    booking_date?: string;
    start_time?: string;
    end_time?: string;
    amount?: number;
    notes?: string;
  }
) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("bookings").update(patch).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/bookings");
  return { success: true };
}

export async function cancelBooking(id: string) {
  return updateBookingStatus(id, "cancelled");
}

export async function markCompleted(id: string) {
  return updateBookingStatus(id, "completed");
}
