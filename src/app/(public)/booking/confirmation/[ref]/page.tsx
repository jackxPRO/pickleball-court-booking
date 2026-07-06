import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Calendar, MapPin, Clock, User, Hash } from "lucide-react";
import { getBookingByRef } from "@/app/actions/booking";
import { StatusBadge } from "@/components/ui/badge";
import { formatCurrency, formatDateLong, formatTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Booking Confirmation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({
  params,
}: {
  params: { ref: string };
}) {
  const booking = await getBookingByRef(params.ref);
  if (!booking) notFound();

  const rows = [
    { icon: Hash, label: "Booking ID", value: booking.booking_ref },
    { icon: User, label: "Customer Name", value: booking.customer_name },
    { icon: MapPin, label: "Court", value: booking.court_name ?? "—" },
    { icon: Calendar, label: "Date", value: formatDateLong(booking.booking_date) },
    {
      icon: Clock,
      label: "Time",
      value: `${formatTime(booking.start_time)} – ${formatTime(booking.end_time)}`,
    },
  ];

  return (
    <div className="pt-28">
      <div className="mx-auto max-w-2xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="card text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 size={36} />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            Booking Received
          </h1>
          <p className="mt-2 text-stone-300">
            Thank you, {booking.customer_name.split(" ")[0]}! Here are your
            booking details.
          </p>

          <div className="mt-6">
            <StatusBadge status={booking.booking_status} />
          </div>

          <div className="mt-8 space-y-3 text-left">
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <span className="flex items-center gap-2 text-sm text-stone-400">
                  <r.icon size={16} className="text-brand-gold" /> {r.label}
                </span>
                <span className="font-medium text-white">{r.value}</span>
              </div>
            ))}
            <div className="flex items-center justify-between rounded-xl border border-brand-gold/20 bg-brand-gold/5 px-4 py-3">
              <span className="text-sm text-stone-300">Amount</span>
              <span className="font-display text-xl font-black gold-text">
                {formatCurrency(booking.amount)}
              </span>
            </div>
          </div>

          {booking.booking_status === "pending_payment" && (
            <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
              Your reservation is pending payment. Please complete payment and
              send your proof via Messenger with your Booking ID.
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {booking.booking_status === "pending_payment" && (
              <Link
                href={`/booking/payment/${booking.booking_ref}`}
                className="btn-primary flex-1"
              >
                Go to Payment
              </Link>
            )}
            <Link href="/" className="btn-ghost flex-1">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
