import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Admin } from "@/types/database";

/**
 * Returns the current authenticated admin record, or null.
 * Used to guard admin server actions / pages.
 */
export async function getCurrentAdmin(): Promise<Admin | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data } = await supabase
      .from("admins")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    return (data as Admin) ?? null;
  } catch {
    return null;
  }
}

/** Throws if the caller is not an admin. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new Error("Unauthorized");
  }
  return admin;
}
