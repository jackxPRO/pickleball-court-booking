"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  upsertPricingRule,
  deletePricingRule,
  togglePricingRule,
} from "@/app/actions/admin-pricing";
import type { PricingRule } from "@/types/database";

type RuleType = "weekday" | "weekend" | "holiday" | "promo";

const TYPE_LABEL: Record<RuleType, string> = {
  weekday: "Weekday",
  weekend: "Weekend",
  holiday: "Holiday",
  promo: "Promo",
};

export function PricingManager({ rules }: { rules: PricingRule[] }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Partial<PricingRule> | null>(null);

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
        <button
          className="btn-primary"
          onClick={() =>
            setEditing({ rule_type: "promo", rate: 300, discount_percent: 0, active: true })
          }
        >
          <Plus size={16} /> Add Rule
        </button>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-stone-400">
              <th className="p-4">Name</th>
              <th className="p-4">Type</th>
              <th className="p-4">Rate</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rules.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-stone-400">
                  No pricing rules yet.
                </td>
              </tr>
            ) : (
              rules.map((r) => (
                <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4 font-medium text-white">{r.name}</td>
                  <td className="p-4">
                    <Badge className="border-brand-gold/30 bg-brand-gold/10 text-brand-gold">
                      {TYPE_LABEL[r.rule_type]}
                    </Badge>
                  </td>
                  <td className="p-4 text-white">{formatCurrency(r.rate)}</td>
                  <td className="p-4 text-stone-300">
                    {r.discount_percent ? `${r.discount_percent}%` : "—"}
                  </td>
                  <td className="p-4 text-stone-300">
                    {r.specific_date ? formatDate(r.specific_date) : "—"}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() =>
                        run(
                          () => togglePricingRule(r.id, !r.active),
                          r.active ? "Rule disabled" : "Rule enabled"
                        )
                      }
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        r.active
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-stone-500/15 text-stone-400"
                      }`}
                    >
                      {r.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setEditing(r)}
                        className="rounded-lg px-3 py-1.5 text-xs text-stone-300 hover:bg-white/10"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          run(() => deletePricingRule(r.id), "Rule deleted")
                        }
                        className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <RuleModal
          rule={editing}
          onClose={() => setEditing(null)}
          pending={pending}
          run={run}
        />
      )}
    </>
  );
}

function RuleModal({
  rule,
  onClose,
  pending,
  run,
}: {
  rule: Partial<PricingRule>;
  onClose: () => void;
  pending: boolean;
  run: (fn: () => Promise<{ error?: string }>, msg: string, after?: () => void) => void;
}) {
  const [form, setForm] = useState({
    id: rule.id,
    name: rule.name ?? "",
    rule_type: (rule.rule_type ?? "promo") as RuleType,
    rate: rule.rate ?? 300,
    discount_percent: rule.discount_percent ?? 0,
    specific_date: rule.specific_date ?? "",
    active: rule.active ?? true,
  });

  return (
    <Modal open onClose={onClose} title={rule.id ? "Edit Pricing Rule" : "Add Pricing Rule"}>
      <div className="space-y-3">
        <div>
          <label className="label">Name</label>
          <input
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Holiday Rate, Summer Promo"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Type</label>
            <select
              className="input"
              value={form.rule_type}
              onChange={(e) =>
                setForm({ ...form, rule_type: e.target.value as RuleType })
              }
            >
              <option value="weekday">Weekday</option>
              <option value="weekend">Weekend</option>
              <option value="holiday">Holiday</option>
              <option value="promo">Promo</option>
            </select>
          </div>
          <div>
            <label className="label">Rate (₱)</label>
            <input
              type="number"
              className="input"
              value={form.rate}
              onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })}
            />
          </div>
        </div>
        {form.rule_type === "promo" && (
          <div>
            <label className="label">Discount %</label>
            <input
              type="number"
              className="input"
              value={form.discount_percent}
              onChange={(e) =>
                setForm({ ...form, discount_percent: Number(e.target.value) })
              }
            />
          </div>
        )}
        {form.rule_type === "holiday" && (
          <div>
            <label className="label">Specific Date</label>
            <input
              type="date"
              className="input [color-scheme:dark]"
              value={form.specific_date}
              onChange={(e) =>
                setForm({ ...form, specific_date: e.target.value })
              }
            />
          </div>
        )}
        <label className="flex items-center gap-2 text-sm text-stone-300">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
            className="h-4 w-4 accent-brand-gold"
          />
          Active
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={pending || !form.name}
            onClick={() =>
              run(
                () =>
                  upsertPricingRule({
                    ...form,
                    specific_date: form.specific_date || null,
                  }),
                "Pricing rule saved",
                onClose
              )
            }
          >
            <Save size={16} /> Save
          </button>
        </div>
      </div>
    </Modal>
  );
}
