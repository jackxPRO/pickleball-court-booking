"use client";

import { useEffect, useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Calendar, Clock, User, Phone, Mail, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SlotGridSkeleton } from "@/components/ui/skeleton";
import { generateHourlySlots, isSlotInPast } from "@/lib/time";
import { formatCurrency, formatDateLong, formatTime, todayISO } from "@/lib/utils";
import { rateForHour, amountForHours } from "@/lib/pricing";
import { getAvailability, createBooking } from "@/app/actions/booking";
import type { Court } from "@/types/database";

interface Props {
  courts: Court[];
}

export function BookingForm({ courts }: Props) {
  const router = useRouter();
  const slots = useMemo(() => generateHourlySlots(), []);

  const [date, setDate] = useState(todayISO());
  const [courtId, setCourtId] = useState(courts[0]?.id ?? "");
  const [selected, setSelected] = useState<number[]>([]); // selected hours
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pending, startTransition] = useTransition();

  // Load availability whenever court/date changes
  useEffect(() => {
    if (!courtId || !date) return;
    let active = true;
    setLoadingSlots(true);
    setSelected([]);
    getAvailability(courtId, date)
      .then((res) => {
        if (!active) return;
        setUnavailable(new Set([...res.bookedSlots, ...res.blockedSlots]));
      })
      .finally(() => active && setLoadingSlots(false));
    return () => {
      active = false;
    };
  }, [courtId, date]);

  const toggleSlot = (hour: number) => {
    setSelected((prev) => {
      if (prev.includes(hour)) return prev.filter((h) => h !== hour);
      // enforce contiguous selection for a single booking
      const next = [...prev, hour].sort((a, b) => a - b);
      const contiguous = next.every((h, i) => i === 0 || h === next[i - 1] + 1);
      if (!contiguous) {
        toast.error("Please select consecutive hours.");
        return prev;
      }
      return next;
    });
  };

  const hours = selected.length;
  const amount = amountForHours(selected);
  const startHour = selected[0];
  const endHour = selected[selected.length - 1] + 1;

  const canSubmit =
    name.trim().length >= 2 && phone.trim().length >= 7 && hours > 0 && courtId;

  const handleSubmit = () => {
    if (!canSubmit) {
      toast.error("Please complete the form and select a time slot.");
      return;
    }
    const startTime = `${String(startHour).padStart(2, "0")}:00`;
    const endTime = `${String(endHour).padStart(2, "0")}:00`;

    startTransition(async () => {
      const res = await createBooking({
        customerName: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        courtId,
        bookingDate: date,
        startTime,
        endTime,
      });
      if (res.success && res.bookingRef) {
        toast.success("Booking reserved! Redirecting to payment...");
        router.push(`/booking/payment/${res.bookingRef}`);
      } else {
        toast.error(res.error ?? "Something went wrong.");
        // refresh availability in case of conflict
        getAvailability(courtId, date).then((r) =>
          setUnavailable(new Set([...r.bookedSlots, ...r.blockedSlots]))
        );
      }
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Left: selection */}
      <div className="space-y-6 lg:col-span-2">
        {/* Date & court */}
        <div className="card space-y-5">
          <div>
            <label className="label flex items-center gap-2">
              <Calendar size={16} className="text-brand-gold" /> Select Date
            </label>
            <input
              type="date"
              value={date}
              min={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              className="input [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="label flex items-center gap-2">
              <span className="text-brand-gold">🏓</span> Select Court
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {courts.map((court) => {
                const disabled = court.status !== "active";
                return (
                  <button
                    key={court.id}
                    disabled={disabled}
                    onClick={() => setCourtId(court.id)}
                    className={`rounded-xl border p-4 text-left transition ${
                      courtId === court.id
                        ? "border-brand-gold bg-brand-gold/10"
                        : "border-white/10 bg-white/5 hover:border-white/20"
                    } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                  >
                    <p className="font-display font-bold text-white">
                      {court.name}
                    </p>
                    <p className="text-xs text-stone-400">
                      {disabled
                        ? court.status === "maintenance"
                          ? "Maintenance"
                          : "Unavailable"
                        : "₱150 – ₱200/hr"}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Slots */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <label className="label mb-0 flex items-center gap-2">
              <Clock size={16} className="text-brand-gold" /> Available Time Slots
            </label>
            <div className="flex items-center gap-3 text-xs text-stone-400">
              <span className="flex items-center gap-1">
                <span className="h-3 w-3 rounded bg-brand-gold" /> Selected
              </span>
              <span className="flex items-center gap-1">
                <span className="h-3 w-3 rounded bg-red-500/40" /> Booked
              </span>
            </div>
          </div>

          {loadingSlots ? (
            <SlotGridSkeleton />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {slots.map((slot) => {
                const taken = unavailable.has(slot.start);
                const past = isSlotInPast(date, slot.hour);
                const isSelected = selected.includes(slot.hour);
                const disabled = taken || past;
                return (
                  <button
                    key={slot.start}
                    disabled={disabled}
                    onClick={() => toggleSlot(slot.hour)}
                    className={`flex flex-col items-center rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                      isSelected
                        ? "border-brand-gold bg-gold-gradient text-brand-green-900"
                        : disabled
                        ? "cursor-not-allowed border-white/5 bg-red-500/10 text-stone-500 line-through"
                        : "border-white/10 bg-white/5 text-white hover:border-brand-gold/50"
                    }`}
                  >
                    <span>{slot.label}</span>
                    <span className={`text-[10px] ${isSelected ? "text-brand-green-800" : "text-brand-gold"}`}>
                      {formatCurrency(rateForHour(slot.hour))}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Customer info */}
        <div className="card space-y-4">
          <h3 className="font-display text-lg font-bold text-white">
            Your Details
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label flex items-center gap-2">
                <User size={14} className="text-brand-gold" /> Full Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Juan Dela Cruz"
                className="input"
              />
            </div>
            <div>
              <label className="label flex items-center gap-2">
                <Phone size={14} className="text-brand-gold" /> Mobile Number *
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09XX XXX XXXX"
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label flex items-center gap-2">
              <Mail size={14} className="text-brand-gold" /> Email (optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Right: summary */}
      <div className="lg:col-span-1">
        <motion.div
          layout
          className="card sticky top-24 space-y-4 border-brand-gold/20"
        >
          <h3 className="font-display text-lg font-bold text-white">
            Booking Summary
          </h3>
          <SummaryRow label="Date" value={formatDateLong(date)} />
          <SummaryRow
            label="Court"
            value={courts.find((c) => c.id === courtId)?.name ?? "—"}
          />
          <SummaryRow
            label="Time"
            value={
              hours > 0
                ? `${slots.find((s) => s.hour === startHour)?.label} – ${formatTime(
                    `${String(endHour).padStart(2, "0")}:00`
                  )}`
                : "Select slots"
            }
          />
          <SummaryRow label="Duration" value={`${hours} hour${hours !== 1 ? "s" : ""}`} />
          <SummaryRow label="Rate" value="₱150 – ₱200/hr" />

          <div className="border-t border-white/10 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-stone-300">Total</span>
              <span className="font-display text-3xl font-black gold-text">
                {formatCurrency(amount)}
              </span>
            </div>
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={handleSubmit}
            disabled={!canSubmit || pending}
          >
            {pending ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Reserving...
              </>
            ) : (
              "Reserve & Continue to Payment"
            )}
          </Button>
          <p className="text-center text-xs text-stone-500">
            Your slot will be held for 30 minutes to complete payment.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-stone-400">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  );
}
