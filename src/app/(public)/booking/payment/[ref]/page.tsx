import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PaymentClient } from "@/components/booking/payment-client";
import { getBookingByRef } from "@/app/actions/booking";
import { getPaymentSettings, getPaymentMethods, getWebsiteSettings } from "@/lib/data";
import { BUSINESS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PaymentPage({
  params,
}: {
  params: { ref: string };
}) {
  const [booking, payment, methods, settings] = await Promise.all([
    getBookingByRef(params.ref),
    getPaymentSettings(),
    getPaymentMethods(true),
    getWebsiteSettings(),
  ]);

  if (!booking) notFound();

  const messengerHref =
    settings.messenger && settings.messenger !== "https://m.me/"
      ? settings.messenger
      : settings.facebook ?? BUSINESS.facebook;

  return (
    <div className="pt-28">
      <div className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold">
            Almost There
          </p>
          <h1 className="section-title">Complete Your Payment</h1>
        </div>
        <PaymentClient
          booking={booking}
          payment={payment}
          methods={methods}
          messengerHref={messengerHref}
        />
      </div>
    </div>
  );
}
