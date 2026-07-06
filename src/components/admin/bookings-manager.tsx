"use client";

import { useMemo, useState, useTransition } from "react";
import { Search, Check, X, CheckCircle2, Ban, Pencil } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import {
  approvePayment,
  rejectPayment,
  cancelBooking,
  markCompleted,
  editBooking,
} from "@/app/actions/admin-bookings";
import type { BookingWithCourt } from "@/types/database";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "pending_payment", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export function BookingsManager({ bookings }: { bookings: BookingWithCourt[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<BookingWithCourt | null>(null);
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchStatus = status === "all" || b.booking_status === status;
      const matchQuery =
        !q ||
        b.booking_ref.toLowerCase().includes(q) ||
        b.customer_name.toLowerCase().includes(q) ||
        b.phone.includes(q);
      return matchStatus && matchQuery;
    });
  }, [bookings, query, status]);

  const run = (fn: () => Promise<{ error?: string; success?: boolean }>, msg: string) => {
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else toast.success(msg);
    });
  };

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatus(f.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                status === f.value
                  ? "bg-gold-gradient text-brand-green-900"
                  : "bg-white/5 text-stone-300 hover:bg-white/10"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ref, name, phone..."
            className="input pl-10 py-2 text-sm"
          />
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-stone-400">
              <th className="p-4">Booking</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Schedule</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-stone-400">
                  No bookings found.
                </td>
              </tr>
            ) : (
              filtered.map((b) => (
                <tr key={b.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4">
                    <p className="font-medium text-brand-gold">{b.booking_ref}</p>
                    <p className="text-xs text-stone-500">
                      {b.courts?.name ?? "—"}
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="text-white">{b.customer_name}</p>
                    <p className="text-xs text-stone-500">{b.phone}</p>
                  </td>
                  <td className="p-4 text-stone-300">
                    <p>{formatDate(b.booking_date)}</p>
                    <p className="text-xs text-stone-500">
                      {formatTime(b.start_time)}–{formatTime(b.end_time)}
                    </p>
                  </td>
                  <td className="p-4 font-medium text-white">
                    {formatCurrency(Number(b.amount))}
                  </td>
                  <td className="p-4">
                    <StatusBadge status={b.booking_status} />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-1">
                      {b.booking_status === "pending_payment" && (
                        <>
                          <IconBtn
                            title="Approve payment"
                            className="text-emerald-400 hover:bg-emerald-500/10"
                            disabled={pending}
                            onClick={() =>
                              run(() => approvePayment(b.id), "Payment approved")
                            }
                          >
                            <Check size={16} />
                          </IconBtn>
                          <IconBtn
                            title="Reject payment"
                            className="text-red-400 hover:bg-red-500/10"
                            disabled={pending}
                            onClick={() =>
                              run(() => rejectPayment(b.id), "Payment rejected")
                            }
                          >
                            <X size={16} />
                          </IconBtn>
                        </>
                      )}
                      {b.booking_status === "confirmed" && (
                        <IconBtn
                          title="Mark completed"
                          className="text-sky-400 hover:bg-sky-500/10"
                          disabled={pending}
                          onClick={() =>
                            run(() => markCompleted(b.id), "Marked completed")
                          }
                        >
                          <CheckCircle2 size={16} />
                        </IconBtn>
                      )}
                      <IconBtn
                        title="Edit"
                        className="text-stone-300 hover:bg-white/10"
                        onClick={() => setEditing(b)}
                      >
                        <Pencil size={15} />
                      </IconBtn>
                      {b.booking_status !== "cancelled" &&
                        b.booking_status !== "completed" && (
                          <IconBtn
                            title="Cancel"
                            className="text-red-400 hover:bg-red-500/10"
                            disabled={pending}
                            onClick={() =>
                              run(() => cancelBooking(b.id), "Booking cancelled")
                            }
                          >
                            <Ban size={15} />
                          </IconBtn>
                        )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <EditModal booking={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function IconBtn({
  children,
  className,
  title,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  className?: string;
  title: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-2 transition disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

function EditModal({
  booking,
  onClose,
}: {
  booking: BookingWithCourt | null;
  onClose: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    email: "",
    booking_date: "",
    notes: "",
  });

  // sync when booking changes
  useMemo(() => {
    if (booking) {
      setForm({
        customer_name: booking.customer_name,
        phone: booking.phone,
        email: booking.email ?? "",
        booking_date: booking.booking_date,
        notes: booking.notes ?? "",
      });
    }
  }, [booking]);

  if (!booking) return null;

  const save = () => {
    startTransition(async () => {
      const res = await editBooking(booking.id, {
        customer_name: form.customer_name,
        phone: form.phone,
        email: form.email,
        booking_date: form.booking_date,
        notes: form.notes,
      });
      if (res?.error) toast.error(res.error);
      else {
        toast.success("Booking updated");
        onClose();
      }
    });
  };

  return (
    <Modal open={!!booking} onClose={onClose} title={`Edit ${booking.booking_ref}`}>
      <div className="space-y-3">
        <div>
          <label className="label">Full Name</label>
          <input
            className="input"
            value={form.customer_name}
            onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Phone</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input [color-scheme:dark]"
              value={form.booking_date}
              onChange={(e) => setForm({ ...form, booking_date: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <input
            className="input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Notes</label>
          <textarea
            className="input min-h-[80px]"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={save} disabled={pending}>
            {pending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
