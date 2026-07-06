"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  /** ISO timestamp when the reservation expires. */
  expiresAt: string;
  onExpire?: () => void;
  className?: string;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function CountdownTimer({ expiresAt, onExpire, className }: CountdownProps) {
  const [remaining, setRemaining] = useState<number>(() =>
    Math.max(0, new Date(expiresAt).getTime() - Date.now())
  );

  useEffect(() => {
    const target = new Date(expiresAt).getTime();
    const tick = () => {
      const ms = Math.max(0, target - Date.now());
      setRemaining(ms);
      if (ms <= 0) onExpire?.();
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  const totalSeconds = Math.floor(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const expired = remaining <= 0;

  return (
    <div className={className}>
      <div
        className={`flex items-center justify-center gap-2 font-display text-4xl font-bold tabular-nums ${
          expired ? "text-red-400" : "text-brand-gold"
        }`}
      >
        <span className="rounded-xl bg-brand-green-900/60 px-4 py-2">
          {pad(minutes)}
        </span>
        <span className="animate-pulse">:</span>
        <span className="rounded-xl bg-brand-green-900/60 px-4 py-2">
          {pad(seconds)}
        </span>
      </div>
      <p className="mt-2 text-center text-xs text-stone-400">
        {expired ? "Reservation expired" : "until reservation expires"}
      </p>
    </div>
  );
}
