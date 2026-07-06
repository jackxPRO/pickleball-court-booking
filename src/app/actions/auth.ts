"use server";

import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";

export async function loginAction(formData: FormData) {
  if (!isSupabaseConfigured) {
    return {
      error:
        "Supabase is not configured yet. Add your keys to .env.local and restart the server.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: "Invalid email or password." };
  }

  // Ensure the user is a registered admin
  const admin = createAdminClient();
  const { data: adminRow } = await admin
    .from("admins")
    .select("id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!adminRow) {
    // Auto-link if an admin record exists by email (first-time login)
    const { data: byEmail } = await admin
      .from("admins")
      .select("id")
      .eq("email", parsed.data.email)
      .maybeSingle();
    if (byEmail) {
      await admin
        .from("admins")
        .update({ user_id: data.user.id })
        .eq("id", byEmail.id);
    } else {
      await supabase.auth.signOut();
      return { error: "This account is not authorized as an admin." };
    }
  }

  return { success: true };
}

export async function logoutAction() {
  const supabase = createClient();
  await supabase.auth.signOut();
  revalidatePath("/admin");
}

/** Guarded wrapper used by admin mutation actions. */
export async function assertAdmin() {
  await requireAdmin();
}
