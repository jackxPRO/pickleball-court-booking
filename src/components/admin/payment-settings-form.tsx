"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { updatePaymentSettings } from "@/app/actions/admin-payment";
import type { PaymentSettings } from "@/types/database";

export function PaymentSettingsForm({ settings }: { settings: PaymentSettings | null }) {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    instructions:
      settings?.instructions ??
      "Please scan the QR of your preferred payment method using your banking app or e-wallet. After completing your payment, send your payment screenshot together with your Booking ID through our official Facebook Page. Your reservation will remain Pending Payment until an administrator verifies your payment.",
    hold_minutes: settings?.hold_minutes ?? 30,
  });

  const save = () =>
    startTransition(async () => {
      const res = await updatePaymentSettings(form);
      if (res?.error) toast.error(res.error);
      else toast.success("Payment settings saved");
    });

  return (
    <div className="card space-y-4">
      <div>
        <label className="label">
          Payment Instructions (shown on the payment page)
        </label>
        <textarea
          className="input min-h-[120px]"
          value={form.instructions}
          onChange={(e) => setForm({ ...form, instructions: e.target.value })}
        />
      </div>
      <div className="max-w-xs">
        <label className="label">Reservation Hold (minutes)</label>
        <input
          type="number"
          className="input"
          value={form.hold_minutes}
          onChange={(e) =>
            setForm({ ...form, hold_minutes: Number(e.target.value) })
          }
        />
      </div>
      <div className="flex justify-end">
        <button className="btn-primary" onClick={save} disabled={pending}>
          <Save size={16} /> {pending ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}
