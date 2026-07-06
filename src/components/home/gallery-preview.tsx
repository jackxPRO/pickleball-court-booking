"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/section";
import type { GalleryImage } from "@/types/database";

export function GalleryPreview({ images }: { images: GalleryImage[] }) {
  const preview = images.slice(0, 6);

  return (
    <Section
      id="gallery"
      eyebrow="Take a Look"
      title="Court Gallery"
      subtitle="A glimpse of our courts, facility and community events."
    >
      {preview.length === 0 ? (
        <p className="text-center text-stone-400">
          Photos coming soon. Follow us on Facebook for updates.
        </p>
      ) : (
        <div className="grid auto-rows-[200px] grid-cols-2 gap-4 md:grid-cols-4">
          {preview.map((img, i) => (
            <motion.div
              key={img.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className={`group relative overflow-hidden rounded-2xl ${
                i === 0 || i === 3 ? "row-span-2" : ""
              }`}
            >
              <Image
                src={img.image_url}
                alt={img.title ?? "Gallery image"}
                fill
                className="object-cover transition duration-500 group-hover:scale-110"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
              {img.title && (
                <p className="absolute bottom-3 left-3 translate-y-2 text-sm font-semibold text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                  {img.title}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <Link href="/gallery" className="btn-secondary group">
          View Full Gallery
          <ArrowRight size={16} className="transition group-hover:translate-x-1" />
        </Link>
      </div>
    </Section>
  );
}
