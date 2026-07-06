"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { Upload, Trash2, Star, GripVertical, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import {
  uploadFile,
  addGalleryImage,
  updateGalleryImage,
  deleteGalleryImage,
  reorderGallery,
} from "@/app/actions/admin-media";
import type { GalleryImage, Court } from "@/types/database";

const UPLOAD_CATEGORIES = GALLERY_CATEGORIES.filter((c) => c.value !== "all");

export function MediaManager({
  images: initialImages,
  courts,
}: {
  images: GalleryImage[];
  courts: Court[];
}) {
  const [images, setImages] = useState(initialImages);
  const [category, setCategory] = useState("courts");
  const [uploading, setUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = images.filter((i) => i.category === category);

  const handleFiles = async (files: FileList) => {
    setUploading(true);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", `gallery/${category}`);
      const up = await uploadFile(fd);
      if (up.error) {
        toast.error(up.error);
        continue;
      }
      if (up.url) {
        await addGalleryImage({ image_url: up.url, category });
      }
    }
    setUploading(false);
    toast.success("Photos uploaded");
    // reflect immediately (optimistic reload via router not available here)
    window.location.reload();
  };

  const run = (fn: () => Promise<{ error?: string; success?: boolean }>, msg: string) =>
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else toast.success(msg);
    });

  const onDrop = (targetIndex: number) => {
    if (dragIndex === null || dragIndex === targetIndex) return;
    const reordered = [...filtered];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    // merge back into full list order
    const otherCats = images.filter((i) => i.category !== category);
    setImages([...otherCats, ...reordered]);
    setDragIndex(null);
    run(
      () => reorderGallery(reordered.map((i) => i.id)),
      "Order updated"
    );
  };

  return (
    <>
      {/* Category tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {UPLOAD_CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              category === cat.value
                ? "bg-gold-gradient text-brand-green-900"
                : "bg-white/5 text-stone-300 hover:bg-white/10"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Upload zone */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="mb-6 flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/15 py-10 text-stone-400 transition hover:border-brand-gold/50 hover:text-brand-gold"
      >
        {uploading ? (
          <Loader2 className="animate-spin" size={28} />
        ) : (
          <>
            <Upload size={28} />
            <span className="text-sm font-medium">
              Click to upload photos to &quot;{category}&quot;
            </span>
            <span className="text-xs text-stone-500">
              Multiple images supported · JPG, PNG, WEBP · up to 8MB each
            </span>
          </>
        )}
      </button>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-stone-400">
          No photos in this category yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((img, index) => (
            <div
              key={img.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(index)}
              className="card group p-3"
            >
              <div className="relative mb-3 aspect-video overflow-hidden rounded-xl">
                <Image
                  src={img.image_url}
                  alt={img.title ?? "Gallery"}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
                <div className="absolute left-2 top-2 cursor-grab rounded-lg bg-black/50 p-1 text-white opacity-0 transition group-hover:opacity-100">
                  <GripVertical size={16} />
                </div>
                {img.is_cover && (
                  <Badge className="absolute right-2 top-2 border-brand-gold/40 bg-brand-gold/90 text-brand-green-900">
                    <Star size={12} className="mr-1" /> Cover
                  </Badge>
                )}
              </div>
              <input
                defaultValue={img.title ?? ""}
                placeholder="Title"
                onBlur={(e) =>
                  run(
                    () => updateGalleryImage(img.id, { title: e.target.value }),
                    "Title saved"
                  )
                }
                className="input mb-2 py-2 text-sm"
              />
              <input
                defaultValue={img.description ?? ""}
                placeholder="Description"
                onBlur={(e) =>
                  run(
                    () =>
                      updateGalleryImage(img.id, { description: e.target.value }),
                    "Description saved"
                  )
                }
                className="input mb-3 py-2 text-sm"
              />
              <div className="flex items-center justify-between">
                <button
                  onClick={() =>
                    run(
                      () => updateGalleryImage(img.id, { is_cover: true }),
                      "Set as cover"
                    )
                  }
                  disabled={pending}
                  className="flex items-center gap-1 text-xs text-brand-gold hover:underline"
                >
                  <Star size={13} /> Set cover
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this photo?"))
                      run(() => deleteGalleryImage(img.id), "Photo deleted");
                  }}
                  disabled={pending}
                  className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
