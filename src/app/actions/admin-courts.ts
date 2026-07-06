"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { CourtStatus } from "@/types/database";

export async function createCourt(input: {
  name: string;
  description?: string;
  hourly_rate: number;
}) {
  await requireAdmin();
  const supabase = createClient();
  const { count } = await supabase
    .from("courts")
    .select("*", { count: "exact", head: true });
  const { error } = await supabase.from("courts").insert({
    name: input.name,
    description: input.description ?? null,
    hourly_rate: input.hourly_rate,
    display_order: (count ?? 0) + 1,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/courts");
  revalidatePath("/");
  return { success: true };
}

export async function updateCourt(
  id: string,
  patch: {
    name?: string;
    description?: string;
    hourly_rate?: number;
    status?: CourtStatus;
  }
) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("courts").update(patch).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/courts");
  revalidatePath("/");
  return { success: true };
}

export async function deleteCourt(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("courts").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/courts");
  return { success: true };
}

export async function addCourtBlock(input: {
  court_id: string;
  block_date: string;
  start_time: string;
  end_time: string;
  reason?: string;
}) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("court_blocks").insert(input);
  if (error) return { error: error.message };
  revalidatePath("/admin/courts");
  revalidatePath("/admin/calendar");
  return { success: true };
}

export async function removeCourtBlock(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("court_blocks").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/courts");
  return { success: true };
}
