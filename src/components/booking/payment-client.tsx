"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Copy, Check, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { CountdownTimer } from "@/components/ui/countdown-timer";
import { formatCurrency, formatDateLong, formatTime } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import type { Booking, PaymentSettings, PaymentMethod } from "@/types/database";

interface Props {
  booking: Booking & { court_name?: string };
  payment: PaymentSettings | null;
  methods: PaymentMethod[];
  messengerHref: string;
}

export function PaymentClient({ booking, payment, methods, messengerHref }: Props) {
  const [expired, setExpired] = useState(
    booking.booking_status === "cancelled" ||
      (booking.expires_at ? new Date(booking.expires_at) < new Date() : false)
  );
  const [copied, setCopied] = useState<string | null>(null);
  const [activeMethod, setActiveMethod] = useState(0);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(null), 1500);
  };

  const isPending = booking.booking_status === "pending_payment" && !expired;
  const current = methods[activeMethod];

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Left: QR & instructions */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="card space-y-6"
      >
        <div className="text-center">
          <h2 className="font-display text-xl font-bold text-white">
            Choose a Payment Method
          </h2>
          <p className="mt-1 text-sm text-stone-400">
            Scan the QR with your banking app or e-wallet
          </p>
        </div>

        {/* Method tabs */}
        {methods.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {methods.map((m, i) => (
              <button
                key={m.id}
                onClick={() => setActiveMethod(i)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  activeMethod === i
                    ? "bg-gold-gradient text-brand-green-900"
                    : "bg-white/5 text-stone-300 hover:bg-white/10"
                }`}
              >
                {m.label ?? m.type}
              </button>
            ))}
          </div>
        )}

        <div className="mx-auto flex max-w-xs flex-col items-center">
          <div className="rounded-2xl bg-white p-4 shadow-lg">
            {current?.qr_image_url ? (
              <Image
                src={current.qr_image_url}
                alt={`${current.label ?? current.type} QR Code`}
                width={280}
                height={280}
                className="h-64 w-64 object-contain"
              />
            ) : (
              <div className="flex h-64 w-64 items-center justify-center text-center text-sm text-stone-500">
                {methods.length === 0
                  ? "No payment methods configured yet. Please contact us on Messenger."
                  : "QR not uploaded for this method. Use the account details below or contact us on Messenger."}
              </div>
            )}
          </div>

          <div className="mt-4 w-full space-y-2">
            {current?.account_name && (
              <PayRow
                label="Account Name"
                value={current.account_name}
                onCopy={() => copy(current.account_name!, "name")}
                copied={copied === "name"}
              />
            )}
            {current?.account_number && (
              <PayRow
                label="Account Number"
                value={current.account_number}
                onCopy={() => copy(current.account_number!, "num")}
                copied={copied === "num"}
              />
            )}
            {current?.bank_name && (
              <PayRow
                label="Bank"
                value={current.bank_name}
                onCopy={() => copy(current.bank_name!, "bank")}
                copied={copied === "bank"}
              />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-brand-gold/20 bg-brand-gold/5 p-4 text-sm leading-relaxed text-stone-200">
          {payment?.instructions ??
            "Please scan the QR of your preferred payment method using your banking app or e-wallet. After completing your payment, send your payment screenshot together with your Booking ID through our official Facebook Page. Your reservation will remain Pending Payment until an administrator verifies your payment."}
        </div>

        <a
          href={messengerHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn w-full bg-gradient-to-r from-[#00B2FF] to-[#006AFF] text-white hover:brightness-110"
        >
          <MessageCircle size={18} fill="white" /> Open Messenger to Send Proof
        </a>
      </motion.div>

      {/* Right: booking details & timer */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-6"
      >
        {isPending && booking.expires_at && (
          <div className="card border-brand-gold/30 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-wider text-stone-400">
              Complete Payment Within
            </p>
            <CountdownTimer
              expiresAt={booking.expires_at}
              onExpire={() => setExpired(true)}
            />
          </div>
        )}

        {expired && booking.booking_status !== "confirmed" && (
          <div className="card border-red-500/30 bg-red-500/5 text-center">
            <p className="font-display text-lg font-bold text-red-400">
              Reservation Expired
            </p>
            <p className="mt-2 text-sm text-stone-300">
              This reservation has expired and the slot has been released. You
              can create a new booking anytime.
            </p>
            <Link href="/booking" className="btn-secondary mt-4">
              Make a New Booking
            </Link>
          </div>
        )}

        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">
              Booking Details
            </h3>
            <StatusBadge status={expired && booking.booking_status === "pending_payment" ? "cancelled" : booking.booking_status} />
          </div>

          <div className="rounded-xl border border-brand-gold/20 bg-brand-green-900/40 p-4 text-center">
            <p className="text-xs uppercase tracking-wider text-stone-400">
              Booking ID
            </p>
            <div className="mt-1 flex items-center justify-center gap-2">
              <p className="font-display text-2xl font-black gold-text">
                {booking.booking_ref}
              </p>
              <button
                onClick={() => copy(booking.booking_ref, "ref")}
                className="text-stone-400 hover:text-brand-gold"
                aria-label="Copy Booking ID"
              >
                {copied === "ref" ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          <DetailRow label="Customer" value={booking.customer_name} />
          <DetailRow label="Court" value={booking.court_name ?? "—"} />
          <DetailRow label="Date" value={formatDateLong(booking.booking_date)} />
          <DetailRow
            label="Time"
            value={`${formatTime(booking.start_time)} – ${formatTime(booking.end_time)}`}
          />
          <DetailRow label="Duration" value={`${booking.hours} hour(s)`} />

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-stone-300">Amount Due</span>
            <span className="font-display text-2xl font-black gold-text">
              {formatCurrency(booking.amount)}
            </span>
          </div>
        </div>

        {booking.booking_status === "confirmed" && (
          <div className="card flex items-center gap-3 border-emerald-500/30 bg-emerald-500/5">
            <CheckCircle2 className="text-emerald-400" />
            <p className="text-sm text-emerald-200">
              Payment verified! Your booking is confirmed. See you on the court.
            </p>
          </div>
        )}

        <Link
          href={`/booking/confirmation/${booking.booking_ref}`}
          className="btn-ghost w-full"
        >
          View Confirmation Page
        </Link>
      </motion.div>
    </div>
  );
}

function PayRow({
  label,
  value,
  onCopy,
  copied,
}: {
  label: string;
  value: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-sm">
      <div>
        <span className="text-xs text-stone-400">{label}</span>
        <p className="font-medium text-white">{value}</p>
      </div>
      <button onClick={onCopy} className="text-stone-400 hover:text-brand-gold">
        {copied ? <Check size={16} /> : <Copy size={16} />}
      </button>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-stone-400">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  );
}
