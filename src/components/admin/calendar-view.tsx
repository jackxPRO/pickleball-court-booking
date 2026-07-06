"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { generateHourlySlots } from "@/lib/time";
import { formatDateLong, todayISO } from "@/lib/utils";
import { BOOKING_STATUS_STYLES } from "@/lib/constants";
import type { Court, BookingWithCourt } from "@/types/database";

export function CalendarView({ courts }: { courts: Court[] }) {
  const slots = useMemo(() => generateHourlySlots(), []);
  const [date, setDate] = useState(todayISO());
  const [bookings, setBookings] = useState<BookingWithCourt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    setLoading(true);
    supabase
      .from("bookings")
      .select("*, courts(id,name)")
      .eq("booking_date", date)
      .neq("booking_status", "cancelled")
      .then(({ data }) => {
        if (active) {
          setBookings((data as BookingWithCourt[]) ?? []);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [date]);

  const shift = (days: number) => {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + days);
    setDate(d.toISOString().slice(0, 10));
  };

  const cellFor = (courtId: string, hour: number) =>
    bookings.find((b) => {
      const start = parseInt(b.start_time.slice(0, 2), 10);
      const end = parseInt(b.end_time.slice(0, 2), 10);
      return b.court_id === courtId && hour >= start && hour < end;
    });

  return (
    <div className="card p-4">
      <div className="mb-4 flex items-center justify-between">
        <button onClick={() => shift(-1)} className="btn-ghost px-3 py-2">
          <ChevronLeft size={18} />
        </button>
        <div className="text-center">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input [color-scheme:dark] w-auto py-1.5 text-center text-sm"
          />
          <p className="mt-1 text-xs text-stone-400">{formatDateLong(date)}</p>
        </div>
        <button onClick={() => shift(1)} className="btn-ghost px-3 py-2">
          <ChevronRight size={18} />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-stone-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-24 p-2 text-left text-xs text-stone-400">Time</th>
                {courts.map((c) => (
                  <th
                    key={c.id}
                    className="p-2 text-center font-display text-sm font-bold text-white"
                  >
                    {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => (
                <tr key={slot.start} className="border-t border-white/5">
                  <td className="p-2 text-xs text-stone-400">{slot.label}</td>
                  {courts.map((court) => {
                    const b = cellFor(court.id, slot.hour);
                    const style = b
                      ? BOOKING_STATUS_STYLES[b.booking_status]
                      : null;
                    return (
                      <td key={court.id} className="p-1">
                        {b ? (
                          <div
                            className={`rounded-lg border px-2 py-1.5 text-xs ${style?.className}`}
                            title={`${b.customer_name} · ${b.booking_ref}`}
                          >
                            <p className="truncate font-medium">
                              {b.customer_name}
                            </p>
                            <p className="truncate opacity-70">{b.booking_ref}</p>
                          </div>
                        ) : (
                          <div className="rounded-lg border border-dashed border-white/5 px-2 py-1.5 text-center text-xs text-stone-600">
                            Open
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
