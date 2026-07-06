import { PageHeader } from "@/components/admin/page-header";
import { MediaManager } from "@/components/admin/media-manager";
import { createClient } from "@/lib/supabase/server";
import type { GalleryImage, Court } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const supabase = createClient();
  const [galleryRes, courtsRes] = await Promise.all([
    supabase.from("gallery").select("*").order("display_order"),
    supabase.from("courts").select("*").order("display_order"),
  ]);

  const images = (galleryRes.data as GalleryImage[]) ?? [];
  const courts = (courtsRes.data as Court[]) ?? [];

  return (
    <>
      <PageHeader
        title="Media Manager"
        description="Upload, organize and reorder gallery photos, court images and banners."
      />
      <MediaManager images={images} courts={courts} />
    </>
  );
}
