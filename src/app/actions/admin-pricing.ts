"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

export async function upsertPricingRule(input: {
  id?: string;
  name: string;
  rule_type: "weekday" | "weekend" | "holiday" | "promo";
  rate: number;
  discount_percent?: number;
  specific_date?: string | null;
  active?: boolean;
}) {
  await requireAdmin();
  const supabase = createClient();
  const payload = {
    name: input.name,
    rule_type: input.rule_type,
    rate: input.rate,
    discount_percent: input.discount_percent ?? 0,
    specific_date: input.specific_date || null,
    active: input.active ?? true,
  };
  const { error } = input.id
    ? await supabase.from("pricing_rules").update(payload).eq("id", input.id)
    : await supabase.from("pricing_rules").insert(payload);
  if (error) return { error: error.message };
  revalidatePath("/admin/pricing");
  revalidatePath("/");
  revalidatePath("/booking");
  return { success: true };
}

export async function deletePricingRule(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("pricing_rules").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/pricing");
  return { success: true };
}

export async function togglePricingRule(id: string, active: boolean) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase
    .from("pricing_rules")
    .update({ active })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/pricing");
  return { success: true };
}
