import type { Metadata } from "next";
import { BookingForm } from "@/components/booking/booking-form";
import { getActiveCourts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Book a Court",
  description:
    "Reserve a pickleball court at 5 Point Pickleball Kiblawan. Choose your date, court and time slot online.",
};

export const dynamic = "force-dynamic";

export default async function BookingPage() {
  const [courts] = await Promise.all([getActiveCourts()]);

  return (
    <div className="pt-28">
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold">
            Reserve Your Slot
          </p>
          <h1 className="section-title">Book a Court</h1>
          <p className="mx-auto mt-4 max-w-2xl text-stone-300">
            Select your preferred date, court and time. Availability updates in
            real time.
          </p>
        </div>

        {courts.length === 0 ? (
          <p className="text-center text-stone-400">
            No courts are currently available. Please check back later.
          </p>
        ) : (
          <BookingForm courts={courts} />
        )}
      </div>
    </div>
  );
}
