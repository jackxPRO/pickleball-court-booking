"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Save, Smartphone, Landmark, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { ImageUpload } from "@/components/admin/image-upload";
import {
  upsertPaymentMethod,
  togglePaymentMethod,
  deletePaymentMethod,
} from "@/app/actions/admin-payment";
import type { PaymentMethod, PaymentMethodType } from "@/types/database";

const TYPE_META: Record<PaymentMethodType, { label: string; icon: typeof QrCode }> = {
  gcash: { label: "GCash", icon: Smartphone },
  maya: { label: "Maya", icon: Smartphone },
  instapay: { label: "InstaPay", icon: QrCode },
  bank: { label: "Bank Transfer", icon: Landmark },
};

export function PaymentMethodsManager({ methods }: { methods: PaymentMethod[] }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Partial<PaymentMethod> | null>(null);

  const run = (fn: () => Promise<{ error?: string }>, msg: string, after?: () => void) =>
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else {
        toast.success(msg);
        after?.();
      }
    });

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-white">
          Payment Methods
        </h3>
        <button
          className="btn-primary"
          onClick={() => setEditing({ type: "gcash", active: true })}
        >
          <Plus size={16} /> Add Method
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {methods.length === 0 && (
          <p className="text-sm text-stone-400">
            No payment methods yet. Add GCash, InstaPay or a Bank account.
          </p>
        )}
        {methods.map((m) => {
          const meta = TYPE_META[m.type] ?? TYPE_META.gcash;
          return (
            <div key={m.id} className="card space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gold/10 text-brand-gold">
                    <meta.icon size={18} />
                  </span>
                  <div>
                    <p className="font-display font-bold text-white">
                      {m.label ?? meta.label}
                    </p>
                    <p className="text-xs capitalize text-stone-500">{m.type}</p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    run(
                      () => togglePaymentMethod(m.id, !m.active),
                      m.active ? "Disabled" : "Enabled"
                    )
                  }
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    m.active
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-stone-500/15 text-stone-400"
                  }`}
                >
                  {m.active ? "Active" : "Inactive"}
                </button>
              </div>

              {m.qr_image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={m.qr_image_url}
                  alt={`${m.label} QR`}
                  className="h-32 w-32 rounded-lg bg-white object-contain p-1"
                />
              )}

              <div className="space-y-1 text-sm text-stone-300">
                {m.account_name && <p>Name: {m.account_name}</p>}
                {m.account_number && <p>Number: {m.account_number}</p>}
                {m.bank_name && <p>Bank: {m.bank_name}</p>}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  className="btn-ghost px-3 py-1.5 text-xs"
                  onClick={() => setEditing(m)}
                >
                  Edit
                </button>
                <button
                  className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                  onClick={() => {
                    if (confirm("Delete this payment method?"))
                      run(() => deletePaymentMethod(m.id), "Deleted");
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <MethodModal
          method={editing}
          onClose={() => setEditing(null)}
          pending={pending}
          run={run}
        />
      )}
    </>
  );
}

function MethodModal({
  method,
  onClose,
  pending,
  run,
}: {
  method: Partial<PaymentMethod>;
  onClose: () => void;
  pending: boolean;
  run: (fn: () => Promise<{ error?: string }>, msg: string, after?: () => void) => void;
}) {
  const [f, setF] = useState({
    id: method.id,
    type: (method.type ?? "gcash") as PaymentMethodType,
    label: method.label ?? "",
    qr_image_url: method.qr_image_url ?? null,
    account_name: method.account_name ?? "",
    account_number: method.account_number ?? "",
    bank_name: method.bank_name ?? "",
    instructions: method.instructions ?? "",
    active: method.active ?? true,
  });

  return (
    <Modal open onClose={onClose} title={method.id ? "Edit Payment Method" : "Add Payment Method"} maxWidth="max-w-lg">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Type</label>
            <select
              className="input"
              value={f.type}
              onChange={(e) =>
                setF({ ...f, type: e.target.value as PaymentMethodType })
              }
            >
              <option value="gcash">GCash</option>
              <option value="maya">Maya</option>
              <option value="instapay">InstaPay</option>
              <option value="bank">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="label">Display Label</label>
            <input
              className="input"
              value={f.label}
              placeholder="e.g. GCash"
              onChange={(e) => setF({ ...f, label: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="label">QR Code</label>
          <ImageUpload
            value={f.qr_image_url}
            folder="payments"
            label="Upload QR"
            onUploaded={(url) => setF({ ...f, qr_image_url: url })}
            onCleared={() => setF({ ...f, qr_image_url: null })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Account Name</label>
            <input
              className="input"
              value={f.account_name}
              onChange={(e) => setF({ ...f, account_name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Account Number</label>
            <input
              className="input"
              value={f.account_number}
              onChange={(e) => setF({ ...f, account_number: e.target.value })}
            />
          </div>
        </div>

        {f.type === "bank" && (
          <div>
            <label className="label">Bank Name</label>
            <input
              className="input"
              value={f.bank_name}
              onChange={(e) => setF({ ...f, bank_name: e.target.value })}
              placeholder="e.g. BDO, BPI, Landbank"
            />
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-stone-300">
          <input
            type="checkbox"
            checked={f.active}
            onChange={(e) => setF({ ...f, active: e.target.checked })}
            className="h-4 w-4 accent-brand-gold"
          />
          Active (shown to customers)
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={pending}
            onClick={() => run(() => upsertPaymentMethod(f), "Saved", onClose)}
          >
            <Save size={16} /> Save
          </button>
        </div>
      </div>
    </Modal>
  );
}
