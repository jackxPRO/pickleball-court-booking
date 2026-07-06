"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin, getCurrentAdmin } from "@/lib/auth";
import type { Admin, AdminRole } from "@/types/database";

export async function listAdmins(): Promise<Admin[]> {
  await requireAdmin();
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("admins")
    .select("*")
    .order("created_at", { ascending: true });
  return (data as Admin[]) ?? [];
}

/** Create a new admin: an auth user + a linked admins row. */
export async function createAdminAccount(input: {
  email: string;
  password: string;
  full_name?: string;
  role?: AdminRole;
}) {
  await requireAdmin();
  const email = input.email.trim().toLowerCase();
  if (!email || input.password.length < 6) {
    return { error: "Valid email and a password (min 6 chars) are required." };
  }

  const admin = createAdminClient();

  // Create the auth user (email confirmed so they can log in immediately)
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: true,
  });
  if (createErr || !created.user) {
    return { error: createErr?.message ?? "Could not create user." };
  }

  const { error: rowErr } = await admin.from("admins").insert({
    user_id: created.user.id,
    email,
    full_name: input.full_name ?? null,
    role: input.role ?? "admin",
  });
  if (rowErr) {
    // rollback the auth user if the admins row failed
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: rowErr.message };
  }

  revalidatePath("/admin/admins");
  return { success: true };
}

/** Change another admin's password (super_admin / admin action). */
export async function changeAdminPassword(input: {
  adminId: string;
  password: string;
}) {
  await requireAdmin();
  if (input.password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }
  const admin = createAdminClient();
  const { data: row } = await admin
    .from("admins")
    .select("user_id")
    .eq("id", input.adminId)
    .maybeSingle();
  if (!row?.user_id) return { error: "Admin not found." };

  const { error } = await admin.auth.admin.updateUserById(row.user_id, {
    password: input.password,
  });
  if (error) return { error: error.message };
  return { success: true };
}

export async function updateAdminRole(adminId: string, role: AdminRole) {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin
    .from("admins")
    .update({ role })
    .eq("id", adminId);
  if (error) return { error: error.message };
  revalidatePath("/admin/admins");
  return { success: true };
}

export async function deleteAdminAccount(adminId: string) {
  const me = await getCurrentAdmin();
  if (!me) return { error: "Unauthorized" };

  const admin = createAdminClient();
  const { data: row } = await admin
    .from("admins")
    .select("id, user_id")
    .eq("id", adminId)
    .maybeSingle();
  if (!row) return { error: "Admin not found." };
  if (row.id === me.id) return { error: "You cannot delete your own account." };

  await admin.from("admins").delete().eq("id", adminId);
  if (row.user_id) await admin.auth.admin.deleteUser(row.user_id);

  revalidatePath("/admin/admins");
  return { success: true };
}

/** Change the currently signed-in admin's own password. */
export async function changeOwnPassword(password: string) {
  const me = await getCurrentAdmin();
  if (!me) return { error: "Unauthorized" };
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }
  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  return { success: true };
}
