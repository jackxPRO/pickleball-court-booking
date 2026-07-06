"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { PaymentMethodType } from "@/types/database";

export async function updatePaymentSettings(patch: {
  qr_image_url?: string | null;
  account_name?: string;
  account_number?: string;
  instructions?: string;
  hold_minutes?: number;
}) {
  await requireAdmin();
  const supabase = createClient();

  const { data: existing } = await supabase
    .from("payment_settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  const { error } = existing
    ? await supabase.from("payment_settings").update(patch).eq("id", existing.id)
    : await supabase.from("payment_settings").insert(patch);

  if (error) return { error: error.message };
  revalidatePath("/admin/payment");
  revalidatePath("/booking");
  return { success: true };
}

// -------- Payment methods (GCash / InstaPay / Bank / Maya) --------
export async function upsertPaymentMethod(input: {
  id?: string;
  type: PaymentMethodType;
  label?: string;
  qr_image_url?: string | null;
  account_name?: string;
  account_number?: string;
  bank_name?: string;
  instructions?: string;
  active?: boolean;
}) {
  await requireAdmin();
  const supabase = createClient();
  const payload = {
    type: input.type,
    label: input.label ?? null,
    qr_image_url: input.qr_image_url ?? null,
    account_name: input.account_name ?? null,
    account_number: input.account_number ?? null,
    bank_name: input.bank_name ?? null,
    instructions: input.instructions ?? null,
    active: input.active ?? true,
  };
  const { error } = input.id
    ? await supabase.from("payment_methods").update(payload).eq("id", input.id)
    : await supabase.from("payment_methods").insert(payload);
  if (error) return { error: error.message };
  revalidatePath("/admin/payment");
  revalidatePath("/booking");
  return { success: true };
}

export async function togglePaymentMethod(id: string, active: boolean) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase
    .from("payment_methods")
    .update({ active })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/payment");
  return { success: true };
}

export async function deletePaymentMethod(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("payment_methods").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/payment");
  return { success: true };
}
