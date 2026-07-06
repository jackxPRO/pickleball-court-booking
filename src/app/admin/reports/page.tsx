import { Wallet, CalendarCheck, BarChart3, Clock } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { BarChart } from "@/components/admin/bar-chart";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatTime, todayISO } from "@/lib/utils";
import type { Booking, Court } from "@/types/database";

export const dynamic = "force-dynamic";

function startOfWeekISO() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().slice(0, 10);
}
function startOfMonthISO() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
}

export default async function AdminReportsPage() {
  const supabase = createClient();
  const today = todayISO();
  const weekStart = startOfWeekISO();
  const monthStart = startOfMonthISO();

  const [bookingsRes, courtsRes] = await Promise.all([
    supabase
      .from("bookings")
      .select("*")
      .in("booking_status", ["confirmed", "completed"]),
    supabase.from("courts").select("*"),
  ]);

  const bookings = (bookingsRes.data as Booking[]) ?? [];
  const courts = (courtsRes.data as Court[]) ?? [];

  const sum = (rows: Booking[]) =>
    rows.reduce((s, b) => s + Number(b.amount), 0);

  const daily = sum(bookings.filter((b) => b.booking_date === today));
  const weekly = sum(bookings.filter((b) => b.booking_date >= weekStart));
  const monthly = sum(bookings.filter((b) => b.booking_date >= monthStart));

  // Revenue per court (this month)
  const perCourt = courts.map((c) => ({
    label: c.name,
    value: sum(
      bookings.filter(
        (b) => b.court_id === c.id && b.booking_date >= monthStart
      )
    ),
  }));

  // Court utilization (this month): booked hours / (open days * 14h)
  const monthBookings = bookings.filter((b) => b.booking_date >= monthStart);
  const bookedHours = monthBookings.reduce((s, b) => s + Number(b.hours), 0);
  const daysElapsed = new Date().getDate();
  const capacity = courts.length * 14 * daysElapsed;
  const utilization = capacity > 0 ? Math.round((bookedHours / capacity) * 100) : 0;

  // Peak booking hours (all confirmed/completed)
  const hourCounts = new Array(24).fill(0);
  bookings.forEach((b) => {
    const h = parseInt(b.start_time.slice(0, 2), 10);
    hourCounts[h] += 1;
  });
  const peakHours = hourCounts
    .map((count, hour) => ({ hour, count }))
    .filter((h) => h.hour >= 8 && h.hour < 22)
    .map((h) => ({
      label: formatTime(`${String(h.hour).padStart(2, "0")}:00`),
      value: h.count,
    }));

  return (
    <>
      <PageHeader
        title="Reports"
        description="Revenue, bookings, court utilization and peak hours."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Daily Revenue" value={formatCurrency(daily)} icon={<Wallet size={20} />} accent="green" />
        <StatCard label="Weekly Revenue" value={formatCurrency(weekly)} icon={<Wallet size={20} />} accent="green" />
        <StatCard label="Monthly Revenue" value={formatCurrency(monthly)} icon={<Wallet size={20} />} accent="green" />
        <StatCard label="Total Bookings" value={bookings.length} icon={<CalendarCheck size={20} />} accent="gold" hint="Confirmed & completed" />
      </div>

      <div className="mt-4">
        <StatCard
          label="Court Utilization (This Month)"
          value={`${utilization}%`}
          icon={<BarChart3 size={20} />}
          accent="sky"
          hint={`${bookedHours} booked hours`}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
            <Wallet size={18} className="text-brand-gold" /> Revenue by Court (This Month)
          </h3>
          {perCourt.length === 0 ? (
            <p className="text-sm text-stone-400">No data yet.</p>
          ) : (
            <BarChart data={perCourt} valuePrefix="₱" />
          )}
        </div>

        <div className="card">
          <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
            <Clock size={18} className="text-brand-gold" /> Peak Booking Hours
          </h3>
          {bookings.length === 0 ? (
            <p className="text-sm text-stone-400">No data yet.</p>
          ) : (
            <BarChart data={peakHours} />
          )}
        </div>
      </div>
    </>
  );
}
