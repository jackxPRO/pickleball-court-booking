"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, KeyRound, Save, ShieldCheck, UserCog } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import {
  createAdminAccount,
  changeAdminPassword,
  deleteAdminAccount,
  changeOwnPassword,
} from "@/app/actions/admin-users";
import type { Admin, AdminRole } from "@/types/database";

export function AdminsManager({
  admins,
  currentAdminId,
}: {
  admins: Admin[];
  currentAdminId: string;
}) {
  const [pending, startTransition] = useTransition();
  const [addOpen, setAddOpen] = useState(false);
  const [pwFor, setPwFor] = useState<Admin | null>(null);
  const [ownPwOpen, setOwnPwOpen] = useState(false);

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
      <div className="mb-4 flex flex-wrap justify-end gap-2">
        <button className="btn-ghost" onClick={() => setOwnPwOpen(true)}>
          <KeyRound size={16} /> Change My Password
        </button>
        <button className="btn-primary" onClick={() => setAddOpen(true)}>
          <Plus size={16} /> Add Admin
        </button>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-stone-400">
              <th className="p-4">Email</th>
              <th className="p-4">Name</th>
              <th className="p-4">Role</th>
              <th className="p-4">Created</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="p-4 font-medium text-white">
                  {a.email}
                  {a.id === currentAdminId && (
                    <span className="ml-2 text-xs text-brand-gold">(you)</span>
                  )}
                </td>
                <td className="p-4 text-stone-300">{a.full_name ?? "—"}</td>
                <td className="p-4">
                  <Badge className="border-brand-gold/30 bg-brand-gold/10 text-brand-gold">
                    <ShieldCheck size={12} className="mr-1" />
                    {a.role.replace("_", " ")}
                  </Badge>
                </td>
                <td className="p-4 text-stone-400">{formatDate(a.created_at)}</td>
                <td className="p-4">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => setPwFor(a)}
                      className="rounded-lg p-2 text-stone-300 hover:bg-white/10"
                      title="Change password"
                    >
                      <KeyRound size={15} />
                    </button>
                    {a.id !== currentAdminId && (
                      <button
                        onClick={() => {
                          if (confirm(`Remove admin ${a.email}?`))
                            run(() => deleteAdminAccount(a.id), "Admin removed");
                        }}
                        className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add admin */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Admin Account">
        <AddAdminForm
          pending={pending}
          onSubmit={(data) =>
            run(() => createAdminAccount(data), "Admin created", () => setAddOpen(false))
          }
        />
      </Modal>

      {/* Change another admin's password */}
      {pwFor && (
        <PasswordModal
          title={`Change password — ${pwFor.email}`}
          pending={pending}
          onClose={() => setPwFor(null)}
          onSubmit={(password) =>
            run(
              () => changeAdminPassword({ adminId: pwFor.id, password }),
              "Password updated",
              () => setPwFor(null)
            )
          }
        />
      )}

      {/* Change own password */}
      {ownPwOpen && (
        <PasswordModal
          title="Change My Password"
          pending={pending}
          onClose={() => setOwnPwOpen(false)}
          onSubmit={(password) =>
            run(() => changeOwnPassword(password), "Password updated", () =>
              setOwnPwOpen(false)
            )
          }
        />
      )}
    </>
  );
}

function AddAdminForm({
  pending,
  onSubmit,
}: {
  pending: boolean;
  onSubmit: (data: {
    email: string;
    password: string;
    full_name?: string;
    role?: AdminRole;
  }) => void;
}) {
  const [f, setF] = useState({
    email: "",
    password: "",
    full_name: "",
    role: "admin" as AdminRole,
  });
  return (
    <div className="space-y-3">
      <div>
        <label className="label">Email</label>
        <input
          className="input"
          type="email"
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
          placeholder="name@example.com"
        />
      </div>
      <div>
        <label className="label">Full Name</label>
        <input
          className="input"
          value={f.full_name}
          onChange={(e) => setF({ ...f, full_name: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={f.password}
            onChange={(e) => setF({ ...f, password: e.target.value })}
            placeholder="min 6 characters"
          />
        </div>
        <div>
          <label className="label">Role</label>
          <select
            className="input"
            value={f.role}
            onChange={(e) => setF({ ...f, role: e.target.value as AdminRole })}
          >
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
            <option value="staff">Staff</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end pt-2">
        <button
          className="btn-primary"
          disabled={pending || !f.email || f.password.length < 6}
          onClick={() => onSubmit(f)}
        >
          <UserCog size={16} /> Create Admin
        </button>
      </div>
    </div>
  );
}

function PasswordModal({
  title,
  pending,
  onClose,
  onSubmit,
}: {
  title: string;
  pending: boolean;
  onClose: () => void;
  onSubmit: (password: string) => void;
}) {
  const [password, setPassword] = useState("");
  return (
    <Modal open onClose={onClose} title={title}>
      <div className="space-y-3">
        <div>
          <label className="label">New Password</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="min 6 characters"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={pending || password.length < 6}
            onClick={() => onSubmit(password)}
          >
            <Save size={16} /> Update Password
          </button>
        </div>
      </div>
    </Modal>
  );
}
