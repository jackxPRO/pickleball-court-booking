"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Megaphone, Tag, Calendar } from "lucide-react";
import { Section } from "@/components/ui/section";
import { formatDate } from "@/lib/utils";
import type { Announcement } from "@/types/database";

export function AnnouncementsSection({ items }: { items: Announcement[] }) {
  if (items.length === 0) return null;

  const promos = items.filter((i) => i.type === "promotion");
  const news = items.filter((i) => i.type !== "promotion");

  return (
    <Section
      id="announcements"
      eyebrow="Stay Updated"
      title="Announcements & Promotions"
      subtitle="Latest news, events and special offers."
    >
      {promos.length > 0 && (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promos.map((p, i) => (
            <AnnouncementCard key={p.id} item={p} index={i} promo />
          ))}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {news.map((n, i) => (
          <AnnouncementCard key={n.id} item={n} index={i} />
        ))}
      </div>
    </Section>
  );
}

function AnnouncementCard({
  item,
  index,
  promo,
}: {
  item: Announcement;
  index: number;
  promo?: boolean;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className={`card overflow-hidden p-0 ${
        promo ? "border-brand-gold/30" : ""
      }`}
    >
      {item.image_url && (
        <div className="relative h-44 w-full">
          <Image
            src={item.image_url}
            alt={item.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 33vw"
          />
        </div>
      )}
      <div className="p-5">
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-gold/10 px-2.5 py-1 text-xs font-medium text-brand-gold">
          {promo ? <Tag size={12} /> : item.type === "event" ? <Calendar size={12} /> : <Megaphone size={12} />}
          {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
        </span>
        <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
        {item.description && (
          <p className="mt-2 text-sm text-stone-300">{item.description}</p>
        )}
        {item.end_date && (
          <p className="mt-3 text-xs text-stone-500">
            Valid until {formatDate(item.end_date)}
          </p>
        )}
      </div>
    </motion.article>
  );
}
