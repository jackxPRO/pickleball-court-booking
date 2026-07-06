import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Expires stale pending reservations.
 * Call from an external scheduler (e.g. Vercel Cron, cron-job.org) every minute,
 * or rely on pg_cron via supabase/functions.sql.
 */
export async function GET() {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("expire_stale_bookings");

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, expired: data ?? 0 });
}
