"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Wrench, Power, Save } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import {
  createCourt,
  updateCourt,
  deleteCourt,
  addCourtBlock,
  removeCourtBlock,
} from "@/app/actions/admin-courts";
import type { Court, CourtBlock, CourtStatus } from "@/types/database";

const STATUS_LABEL: Record<CourtStatus, string> = {
  active: "Active",
  disabled: "Disabled",
  maintenance: "Maintenance",
};
const STATUS_STYLE: Record<CourtStatus, string> = {
  active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  disabled: "bg-stone-500/15 text-stone-300 border-stone-500/30",
  maintenance: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};

export function CourtsManager({
  courts,
  blocks,
}: {
  courts: Court[];
  blocks: CourtBlock[];
}) {
  const [pending, startTransition] = useTransition();
  const [addOpen, setAddOpen] = useState(false);
  const [blockCourt, setBlockCourt] = useState<Court | null>(null);
  const [newCourt, setNewCourt] = useState({ name: "", hourly_rate: 300 });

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
      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setAddOpen(true)}>
          <Plus size={16} /> Add Court
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courts.map((court) => (
          <div key={court.id} className="card space-y-4">
            <div className="flex items-start justify-between">
              <input
                defaultValue={court.name}
                onBlur={(e) => {
                  if (e.target.value !== court.name)
                    run(
                      () => updateCourt(court.id, { name: e.target.value }),
                      "Court renamed"
                    );
                }}
                className="bg-transparent font-display text-lg font-bold text-white focus:outline-none"
              />
              <Badge className={STATUS_STYLE[court.status]}>
                {STATUS_LABEL[court.status]}
              </Badge>
            </div>

            <div>
              <label className="label">Hourly Rate</label>
              <div className="flex items-center gap-2">
                <span className="text-stone-400">₱</span>
                <input
                  type="number"
                  defaultValue={court.hourly_rate}
                  onBlur={(e) => {
                    const val = Number(e.target.value);
                    if (val !== court.hourly_rate)
                      run(
                        () => updateCourt(court.id, { hourly_rate: val }),
                        "Rate updated"
                      );
                  }}
                  className="input py-2"
                />
              </div>
              <p className="mt-1 text-xs text-stone-500">
                Currently {formatCurrency(court.hourly_rate)}/hour
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={court.status}
                disabled={pending}
                onChange={(e) =>
                  run(
                    () =>
                      updateCourt(court.id, {
                        status: e.target.value as CourtStatus,
                      }),
                    "Status updated"
                  )
                }
                className="input flex-1 py-2 text-sm"
              >
                <option value="active">Active</option>
                <option value="disabled">Disabled</option>
                <option value="maintenance">Maintenance</option>
              </select>
              <button
                className="btn-ghost px-3 py-2 text-xs"
                onClick={() => setBlockCourt(court)}
                title="Maintenance blocks"
              >
                <Wrench size={15} />
              </button>
              <button
                className="btn-ghost px-3 py-2 text-xs text-red-400"
                onClick={() => {
                  if (confirm(`Delete ${court.name}? This cannot be undone.`))
                    run(() => deleteCourt(court.id), "Court deleted");
                }}
                title="Delete court"
              >
                <Trash2 size={15} />
              </button>
            </div>

            {blocks.filter((b) => b.court_id === court.id).length > 0 && (
              <div className="border-t border-white/10 pt-3">
                <p className="mb-2 text-xs font-medium text-stone-400">
                  Maintenance Blocks
                </p>
                <div className="space-y-1">
                  {blocks
                    .filter((b) => b.court_id === court.id)
                    .map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between rounded-lg bg-white/5 px-2 py-1 text-xs"
                      >
                        <span className="text-stone-300">
                          {formatDate(b.block_date)} · {formatTime(b.start_time)}–
                          {formatTime(b.end_time)}
                        </span>
                        <button
                          onClick={() =>
                            run(() => removeCourtBlock(b.id), "Block removed")
                          }
                          className="text-red-400"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add court modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Court">
        <div className="space-y-3">
          <div>
            <label className="label">Court Name</label>
            <input
              className="input"
              value={newCourt.name}
              onChange={(e) => setNewCourt({ ...newCourt, name: e.target.value })}
              placeholder="Court 4"
            />
          </div>
          <div>
            <label className="label">Hourly Rate (₱)</label>
            <input
              type="number"
              className="input"
              value={newCourt.hourly_rate}
              onChange={(e) =>
                setNewCourt({ ...newCourt, hourly_rate: Number(e.target.value) })
              }
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button
              className="btn-primary"
              disabled={pending || !newCourt.name}
              onClick={() =>
                run(
                  () => createCourt(newCourt),
                  "Court added",
                  () => {
                    setAddOpen(false);
                    setNewCourt({ name: "", hourly_rate: 300 });
                  }
                )
              }
            >
              <Save size={16} /> Add Court
            </button>
          </div>
        </div>
      </Modal>

      {/* Maintenance block modal */}
      <BlockModal
        court={blockCourt}
        onClose={() => setBlockCourt(null)}
        pending={pending}
        run={run}
      />
    </>
  );
}

function BlockModal({
  court,
  onClose,
  pending,
  run,
}: {
  court: Court | null;
  onClose: () => void;
  pending: boolean;
  run: (fn: () => Promise<{ error?: string }>, msg: string, after?: () => void) => void;
}) {
  const [form, setForm] = useState({
    block_date: "",
    start_time: "08:00",
    end_time: "10:00",
    reason: "",
  });
  if (!court) return null;

  return (
    <Modal open={!!court} onClose={onClose} title={`Block ${court.name} for Maintenance`}>
      <div className="space-y-3">
        <div>
          <label className="label">Date</label>
          <input
            type="date"
            className="input [color-scheme:dark]"
            value={form.block_date}
            onChange={(e) => setForm({ ...form, block_date: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Start</label>
            <input
              type="time"
              className="input [color-scheme:dark]"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
            />
          </div>
          <div>
            <label className="label">End</label>
            <input
              type="time"
              className="input [color-scheme:dark]"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label">Reason (optional)</label>
          <input
            className="input"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="Resurfacing, repairs..."
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={pending || !form.block_date}
            onClick={() =>
              run(
                () => addCourtBlock({ court_id: court.id, ...form }),
                "Maintenance block added",
                onClose
              )
            }
          >
            <Power size={16} /> Add Block
          </button>
        </div>
      </div>
    </Modal>
  );
}
