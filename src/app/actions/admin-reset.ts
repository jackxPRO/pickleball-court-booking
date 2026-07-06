"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentAdmin } from "@/lib/auth";

// A UUID that never matches a real row — lets us delete "all rows".
const NEVER = "00000000-0000-0000-0000-000000000000";

// Delete children before parents (foreign keys).
const TABLES_IN_ORDER = [
  "bookings",
  "court_blocks",
  "gallery",
  "announcements",
  "faqs",
  "pricing_rules",
  "activity_log",
  "payment_methods",
  "courts",
];

async function wipeStorage(admin: ReturnType<typeof createAdminClient>) {
  for (const bucket of ["media", "payments"]) {
    try {
      const { data: files } = await admin.storage
        .from(bucket)
        .list("", { limit: 1000 });
      const paths: string[] = [];
      for (const f of files ?? []) {
        if (f.id === null) {
          const { data: sub } = await admin.storage
            .from(bucket)
            .list(f.name, { limit: 1000 });
          for (const s of sub ?? []) paths.push(`${f.name}/${s.name}`);
        } else {
          paths.push(f.name);
        }
      }
      if (paths.length) await admin.storage.from(bucket).remove(paths);
    } catch {
      // best-effort
    }
  }
}

async function reseed(admin: ReturnType<typeof createAdminClient>) {
  await admin.from("courts").insert([
    { name: "Court 1", description: "Premium outdoor pickleball court", hourly_rate: 150, display_order: 1 },
    { name: "Court 2", description: "Premium outdoor pickleball court", hourly_rate: 150, display_order: 2 },
    { name: "Court 3", description: "Premium outdoor pickleball court", hourly_rate: 150, display_order: 3 },
  ]);
  await admin.from("payment_methods").insert([
    { type: "gcash", label: "GCash", display_order: 1 },
    { type: "instapay", label: "InstaPay", display_order: 2 },
    { type: "bank", label: "Bank Transfer", display_order: 3 },
  ]);
  await admin.from("faqs").insert([
    { question: "What are your operating hours?", answer: "We are open daily from 7:00 AM to 12:00 midnight.", display_order: 1 },
    { question: "How much does it cost to rent a court?", answer: "Rates are time-based: ₱150 per hour from 7:00 AM to 4:00 PM, and ₱200 per hour from 4:00 PM to 12:00 midnight (per court).", display_order: 2 },
    { question: "How do I pay for my booking?", answer: "After booking, choose a payment method and scan its QR. Then send your payment screenshot with your Booking ID via our Facebook Page.", display_order: 3 },
    { question: "How long is my slot reserved?", answer: "Your slot is held for 30 minutes. If payment is not verified within that time, the reservation is automatically cancelled and the slot is released.", display_order: 4 },
  ]);
}

/**
 * Wipes all business data and re-seeds defaults.
 * Requires the currently signed-in admin to re-enter their password.
 * Admin accounts are always preserved.
 */
export async function resetDatabase(
  password: string
): Promise<{ success?: boolean; error?: string; cleared?: string[] }> {
  const me = await getCurrentAdmin();
  if (!me) return { error: "Unauthorized. Please sign in again." };
  if (!password) return { error: "Password is required." };

  // Verify the admin's password by re-authenticating.
  const supabase = createClient();
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: me.email,
    password,
  });
  if (authError) {
    return { error: "Incorrect password. Reset cancelled." };
  }

  const admin = createAdminClient();
  const cleared: string[] = [];

  try {
    for (const table of TABLES_IN_ORDER) {
      const { error } = await admin.from(table).delete().neq("id", NEVER);
      if (error) {
        return { error: `Failed clearing ${table}: ${error.message}` };
      }
      cleared.push(table);
    }

    // Reset singleton settings rows to defaults.
    await admin.from("website_settings").delete().neq("id", NEVER);
    await admin.from("payment_settings").delete().neq("id", NEVER);
    await admin.from("website_settings").insert({});
    await admin.from("payment_settings").insert({});
    cleared.push("website_settings", "payment_settings");

    await wipeStorage(admin);
    await reseed(admin);

    // Record the action.
    await admin.from("activity_log").insert({
      action: "database_reset",
      entity: "system",
      description: `Database reset performed by ${me.email}`,
    });

    return { success: true, cleared };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
