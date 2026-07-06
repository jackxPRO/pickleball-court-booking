import {
  CalendarCheck,
  Clock,
  Wallet,
  TrendingUp,
  Activity,
  BarChart3,
} from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, formatTime, todayISO } from "@/lib/utils";
import type { BookingWithCourt, ActivityLog, Court } from "@/types/database";

export const dynamic = "force-dynamic";

function startOfWeekISO() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().slice(0, 10);
}
function startOfMonthISO() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
}

export default async function AdminDashboard() {
  const supabase = createClient();
  const today = todayISO();

  const [
    todayRes,
    upcomingRes,
    pendingRes,
    confirmedRes,
    activityRes,
    courtsRes,
  ] = await Promise.all([
    supabase
      .from("bookings")
      .select("*, courts(id,name)")
      .eq("booking_date", today)
      .order("start_time"),
    supabase
      .from("bookings")
      .select("*, courts(id,name)")
      .gt("booking_date", today)
      .in("booking_status", ["confirmed", "pending_payment"])
      .order("booking_date")
      .limit(8),
    supabase
      .from("bookings")
      .select("*, courts(id,name)")
      .eq("booking_status", "pending_payment")
      .order("created_at", { ascending: false }),
    supabase
      .from("bookings")
      .select("amount, booking_date, booking_status, start_time, court_id")
      .in("booking_status", ["confirmed", "completed"]),
    supabase
      .from("activity_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("courts").select("*"),
  ]);

  const todayBookings = (todayRes.data as BookingWithCourt[]) ?? [];
  const upcoming = (upcomingRes.data as BookingWithCourt[]) ?? [];
  const pending = (pendingRes.data as BookingWithCourt[]) ?? [];
  const revenueRows = confirmedRes.data ?? [];
  const activity = (activityRes.data as ActivityLog[]) ?? [];
  const courts = (courtsRes.data as Court[]) ?? [];

  const weekStart = startOfWeekISO();
  const monthStart = startOfMonthISO();

  const dailyRevenue = revenueRows
    .filter((r) => r.booking_date === today)
    .reduce((s, r) => s + Number(r.amount), 0);
  const weeklyRevenue = revenueRows
    .filter((r) => r.booking_date >= weekStart)
    .reduce((s, r) => s + Number(r.amount), 0);
  const monthlyRevenue = revenueRows
    .filter((r) => r.booking_date >= monthStart)
    .reduce((s, r) => s + Number(r.amount), 0);

  // Court utilization today: booked hours / available hours (14h * courts)
  const totalHoursToday = courts.length * 14;
  const bookedHoursToday = todayBookings
    .filter((b) => b.booking_status !== "cancelled")
    .reduce((s, b) => s + Number(b.hours), 0);
  const utilization =
    totalHoursToday > 0
      ? Math.round((bookedHoursToday / totalHoursToday) * 100)
      : 0;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Overview of bookings, revenue and court activity."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's Bookings"
          value={todayBookings.length}
          icon={<CalendarCheck size={20} />}
          accent="gold"
        />
        <StatCard
          label="Pending Payments"
          value={pending.length}
          icon={<Clock size={20} />}
          accent="amber"
          hint="Awaiting verification"
        />
        <StatCard
          label="Daily Revenue"
          value={formatCurrency(dailyRevenue)}
          icon={<Wallet size={20} />}
          accent="green"
        />
        <StatCard
          label="Court Utilization"
          value={`${utilization}%`}
          icon={<BarChart3 size={20} />}
          accent="sky"
          hint="Today"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Weekly Revenue"
          value={formatCurrency(weeklyRevenue)}
          icon={<TrendingUp size={20} />}
          accent="green"
        />
        <StatCard
          label="Monthly Revenue"
          value={formatCurrency(monthlyRevenue)}
          icon={<TrendingUp size={20} />}
          accent="green"
        />
        <StatCard
          label="Upcoming Bookings"
          value={upcoming.length}
          icon={<CalendarCheck size={20} />}
          accent="sky"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Today's schedule */}
        <div className="card">
          <h3 className="mb-4 font-display text-lg font-bold text-white">
            Today&apos;s Bookings
          </h3>
          {todayBookings.length === 0 ? (
            <p className="text-sm text-stone-400">No bookings for today.</p>
          ) : (
            <div className="space-y-3">
              {todayBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 p-3"
                >
                  <div>
                    <p className="font-medium text-white">{b.customer_name}</p>
                    <p className="text-xs text-stone-400">
                      {b.courts?.name} · {formatTime(b.start_time)}–
                      {formatTime(b.end_time)}
                    </p>
                  </div>
                  <StatusBadge status={b.booking_status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending payments */}
        <div className="card">
          <h3 className="mb-4 font-display text-lg font-bold text-white">
            Pending Payments
          </h3>
          {pending.length === 0 ? (
            <p className="text-sm text-stone-400">No pending payments.</p>
          ) : (
            <div className="space-y-3">
              {pending.slice(0, 6).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"
                >
                  <div>
                    <p className="font-medium text-white">
                      {b.booking_ref} · {b.customer_name}
                    </p>
                    <p className="text-xs text-stone-400">
                      {b.courts?.name} · {formatDate(b.booking_date)}
                    </p>
                  </div>
                  <span className="font-display font-bold gold-text">
                    {formatCurrency(Number(b.amount))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div className="card mt-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
          <Activity size={18} className="text-brand-gold" /> Recent Activity
        </h3>
        {activity.length === 0 ? (
          <p className="text-sm text-stone-400">No recent activity.</p>
        ) : (
          <ul className="space-y-2">
            {activity.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between border-b border-white/5 pb-2 text-sm last:border-0"
              >
                <span className="text-stone-200">{a.description}</span>
                <span className="text-xs text-stone-500">
                  {new Date(a.created_at).toLocaleString("en-PH", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
