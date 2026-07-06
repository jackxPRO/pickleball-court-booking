import { PageHeader } from "@/components/admin/page-header";
import { BookingsManager } from "@/components/admin/bookings-manager";
import { createClient } from "@/lib/supabase/server";
import type { BookingWithCourt } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("bookings")
    .select("*, courts(id,name)")
    .order("created_at", { ascending: false })
    .limit(300);

  const bookings = (data as BookingWithCourt[]) ?? [];

  return (
    <>
      <PageHeader
        title="Booking Management"
        description="Approve payments, edit, cancel and complete bookings."
      />
      <BookingsManager bookings={bookings} />
    </>
  );
}
