import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { getGallery } from "@/lib/data";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse photos of our pickleball courts, facility and community events at 5 Point Pickleball Kiblawan.",
};

export const revalidate = 60;

export default async function GalleryPage() {
  const images = await getGallery();

  return (
    <div className="pt-28">
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold">
            Our Photos
          </p>
          <h1 className="section-title">Gallery</h1>
          <p className="mx-auto mt-4 max-w-2xl text-stone-300">
            Explore our world-class courts, facilities and vibrant pickleball
            community.
          </p>
        </div>
        <GalleryGrid images={images} />
      </div>
    </div>
  );
}
