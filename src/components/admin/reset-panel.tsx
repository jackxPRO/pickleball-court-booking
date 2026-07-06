"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Trash2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { resetDatabase } from "@/app/actions/admin-reset";

export function ResetPanel({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [pending, startTransition] = useTransition();

  const handleReset = () => {
    startTransition(async () => {
      const res = await resetDatabase(password);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success("Database reset complete. Defaults restored.");
        setConfirmOpen(false);
        setPassword("");
        router.push("/admin");
        router.refresh();
      }
    });
  };

  return (
    <div className="max-w-2xl">
      <div className="card border-red-500/30 bg-red-500/5">
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
            <ShieldAlert size={22} />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Reset Database
            </h2>
            <p className="mt-1 text-sm text-stone-300">
              This permanently deletes <strong>all bookings, gallery photos,
              announcements, FAQs, pricing rules, courts and payment methods</strong>,
              clears uploaded files, and restores the default courts, payment
              methods and FAQs.
            </p>
          </div>
        </div>

        <ul className="mb-5 space-y-1.5 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-stone-300">
          <li className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-red-400" /> This action
            cannot be undone.
          </li>
          <li className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-red-400" /> Your admin
            accounts are kept — you stay logged in.
          </li>
          <li className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-red-400" /> You must enter
            your admin password to confirm.
          </li>
        </ul>

        <button
          onClick={() => setConfirmOpen(true)}
          className="btn bg-red-500/90 text-white hover:bg-red-500"
        >
          <Trash2 size={16} /> Delete All Data
        </button>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => {
          if (!pending) {
            setConfirmOpen(false);
            setPassword("");
          }
        }}
        title="Are you sure?"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
            <AlertTriangle className="mt-0.5 shrink-0 text-red-400" size={20} />
            <p className="text-sm text-stone-200">
              This will permanently delete all data. To confirm, enter the
              password for <strong>{adminEmail}</strong>.
            </p>
          </div>

          <div>
            <label className="label">Admin Password</label>
            <input
              type="password"
              value={password}
              autoFocus
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && password) handleReset();
              }}
              placeholder="Enter your password"
              className="input"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              className="btn-ghost"
              disabled={pending}
              onClick={() => {
                setConfirmOpen(false);
                setPassword("");
              }}
            >
              Cancel
            </button>
            <button
              className="btn bg-red-500/90 text-white hover:bg-red-500 disabled:opacity-50"
              disabled={pending || !password}
              onClick={handleReset}
            >
              {pending ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} /> Yes, Delete Everything
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
