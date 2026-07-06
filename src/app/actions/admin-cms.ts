"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { WebsiteSettings } from "@/types/database";

export async function updateWebsiteSettings(
  patch: Partial<Omit<WebsiteSettings, "id" | "updated_at">>
) {
  await requireAdmin();
  const supabase = createClient();

  const { data: existing } = await supabase
    .from("website_settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  const { error } = existing
    ? await supabase.from("website_settings").update(patch).eq("id", existing.id)
    : await supabase.from("website_settings").insert(patch);

  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { success: true };
}

// -------- Announcements / Promotions --------
export async function upsertAnnouncement(input: {
  id?: string;
  title: string;
  description?: string;
  image_url?: string | null;
  type: "announcement" | "promotion" | "event" | "tournament";
  start_date?: string | null;
  end_date?: string | null;
  active?: boolean;
}) {
  await requireAdmin();
  const supabase = createClient();
  const payload = {
    title: input.title,
    description: input.description ?? null,
    image_url: input.image_url ?? null,
    type: input.type,
    start_date: input.start_date || null,
    end_date: input.end_date || null,
    active: input.active ?? true,
  };
  const { error } = input.id
    ? await supabase.from("announcements").update(payload).eq("id", input.id)
    : await supabase.from("announcements").insert(payload);
  if (error) return { error: error.message };
  revalidatePath("/admin/cms");
  revalidatePath("/");
  return { success: true };
}

export async function deleteAnnouncement(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/cms");
  revalidatePath("/");
  return { success: true };
}

// -------- FAQs --------
export async function upsertFaq(input: {
  id?: string;
  question: string;
  answer: string;
  active?: boolean;
}) {
  await requireAdmin();
  const supabase = createClient();
  const payload = {
    question: input.question,
    answer: input.answer,
    active: input.active ?? true,
  };
  const { error } = input.id
    ? await supabase.from("faqs").update(payload).eq("id", input.id)
    : await supabase.from("faqs").insert(payload);
  if (error) return { error: error.message };
  revalidatePath("/admin/cms");
  revalidatePath("/");
  return { success: true };
}

export async function deleteFaq(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/cms");
  revalidatePath("/");
  return { success: true };
}
