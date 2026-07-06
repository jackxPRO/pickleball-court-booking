"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";

const MEDIA_BUCKET = "media";

/** Ensure the media bucket exists (self-healing on first upload). */
async function ensureBucket(admin: ReturnType<typeof createAdminClient>) {
  const { data: buckets } = await admin.storage.listBuckets();
  const exists = buckets?.some((b) => b.id === MEDIA_BUCKET);
  if (!exists) {
    await admin.storage.createBucket(MEDIA_BUCKET, {
      public: true,
      fileSizeLimit: "10MB",
    });
  }
}

/** Upload a file to Supabase Storage and return its public URL. */
export async function uploadFile(
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  // Verify the caller is a signed-in admin, then use the service-role client
  // for the storage write so it isn't blocked by Storage RLS policies.
  await requireAdmin();

  const file = formData.get("file") as File | null;
  const folder = (formData.get("folder") as string) || "uploads";

  if (!file || file.size === 0) return { error: "No file provided." };
  if (file.size > 8 * 1024 * 1024) return { error: "File must be under 8MB." };

  const admin = createAdminClient();

  try {
    await ensureBucket(admin);
  } catch {
    // ignore — the upload below will surface a clear error if needed
  }

  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error } = await admin.storage
    .from(MEDIA_BUCKET)
    .upload(path, arrayBuffer, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || `image/${ext}`,
    });

  if (error) {
    return {
      error:
        error.message ||
        "Upload failed. Make sure the 'media' storage bucket exists in Supabase.",
    };
  }

  const { data } = admin.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl };
}

/** Add a gallery image record (after upload). */
export async function addGalleryImage(input: {
  image_url: string;
  category: string;
  title?: string;
  description?: string;
  court_id?: string | null;
}) {
  await requireAdmin();
  const supabase = createClient();
  const { count } = await supabase
    .from("gallery")
    .select("*", { count: "exact", head: true });
  const { error } = await supabase.from("gallery").insert({
    image_url: input.image_url,
    thumbnail_url: input.image_url,
    category: input.category,
    title: input.title ?? null,
    description: input.description ?? null,
    court_id: input.court_id ?? null,
    display_order: (count ?? 0) + 1,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/media");
  revalidatePath("/gallery");
  revalidatePath("/");
  return { success: true };
}

export async function updateGalleryImage(
  id: string,
  patch: { title?: string; description?: string; category?: string; is_cover?: boolean }
) {
  await requireAdmin();
  const supabase = createClient();
  if (patch.is_cover) {
    // Unset other covers in the same category first
    const { data: img } = await supabase
      .from("gallery")
      .select("category")
      .eq("id", id)
      .maybeSingle();
    if (img) {
      await supabase
        .from("gallery")
        .update({ is_cover: false })
        .eq("category", img.category);
    }
  }
  const { error } = await supabase.from("gallery").update(patch).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/media");
  revalidatePath("/gallery");
  return { success: true };
}

export async function deleteGalleryImage(id: string) {
  await requireAdmin();
  const supabase = createClient();
  const { error } = await supabase.from("gallery").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/media");
  revalidatePath("/gallery");
  revalidatePath("/");
  return { success: true };
}

/** Persist a new display order for a list of gallery ids (drag & drop). */
export async function reorderGallery(orderedIds: string[]) {
  await requireAdmin();
  const supabase = createClient();
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("gallery").update({ display_order: index }).eq("id", id)
    )
  );
  revalidatePath("/admin/media");
  revalidatePath("/gallery");
  return { success: true };
}
