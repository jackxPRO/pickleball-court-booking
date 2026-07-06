"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import type { GalleryImage } from "@/types/database";

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const filtered = useMemo(() => {
    return images.filter((img) => {
      const matchCat = category === "all" || img.category === category;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        img.title?.toLowerCase().includes(q) ||
        img.description?.toLowerCase().includes(q) ||
        img.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [images, category, query]);

  const showPrev = () =>
    setLightbox((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
  const showNext = () =>
    setLightbox((i) => (i === null ? null : (i + 1) % filtered.length));

  return (
    <>
      {/* Controls */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((cat) => (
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
        <div className="relative w-full sm:w-64">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search photos..."
            className="input pl-10"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="py-20 text-center text-stone-400">
          No photos found. Try a different category or search.
        </p>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {filtered.map((img, i) => (
            <motion.button
              key={img.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              onClick={() => setLightbox(i)}
              className="group relative block w-full overflow-hidden rounded-2xl"
            >
              <Image
                src={img.image_url}
                alt={img.title ?? "Gallery image"}
                width={600}
                height={400}
                className="h-auto w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 to-transparent opacity-0 transition group-hover:opacity-100">
                <div className="p-4 text-left">
                  {img.title && (
                    <p className="font-semibold text-white">{img.title}</p>
                  )}
                  <span className="text-xs capitalize text-brand-gold">
                    {img.category}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && filtered[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setLightbox(null)}
          >
            <button
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              onClick={() => setLightbox(null)}
              aria-label="Close"
            >
              <X size={24} />
            </button>
            <button
              className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Previous"
            >
              <ChevronLeft size={28} />
            </button>
            <motion.div
              key={filtered[lightbox].id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative max-h-[85vh] max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={filtered[lightbox].image_url}
                alt={filtered[lightbox].title ?? "Gallery image"}
                width={1200}
                height={800}
                className="max-h-[85vh] w-auto rounded-2xl object-contain"
              />
              {(filtered[lightbox].title || filtered[lightbox].description) && (
                <div className="mt-3 text-center">
                  {filtered[lightbox].title && (
                    <p className="font-display text-lg font-bold text-white">
                      {filtered[lightbox].title}
                    </p>
                  )}
                  {filtered[lightbox].description && (
                    <p className="text-sm text-stone-300">
                      {filtered[lightbox].description}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
            <button
              className="absolute right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Next"
            >
              <ChevronRight size={28} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
