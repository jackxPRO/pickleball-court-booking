"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Clock, MapPin } from "lucide-react";
import type { WebsiteSettings } from "@/types/database";

export function Hero({ settings }: { settings: WebsiteSettings }) {
  const [bannerError, setBannerError] = useState(false);
  const showBanner = !!settings.hero_banner_url && !bannerError;

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-20">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        {showBanner ? (
          <Image
            src={settings.hero_banner_url as string}
            alt="5 Point Pickleball Kiblawan"
            fill
            priority
            unoptimized
            onError={() => setBannerError(true)}
            className="object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-brand-green-800 via-brand-green-900 to-black" />
        )}
        <div className="absolute inset-0 bg-hero-gradient" />
      </div>

      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-brand-gold/10 blur-3xl" />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-1.5 text-sm font-medium text-brand-gold"
          >
            <MapPin size={14} /> {settings.address ?? "Kiblawan, Davao del Sur"}
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-5xl font-black leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            {settings.hero_title.split(" ").map((word, i) => (
              <span key={i} className={i === 1 ? "gold-text" : ""}>
                {word}{" "}
              </span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-xl text-lg text-stone-200"
          >
            {settings.hero_subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Link href="/booking" className="btn-primary group text-base">
              <Calendar size={18} />
              Book Now
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link href="/gallery" className="btn-secondary text-base">
              View Gallery
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-12 flex flex-wrap gap-8"
          >
            <Stat icon={<Clock size={18} />} label="Open Daily" value="7AM – 12MN" />
            <Stat
              icon={<Calendar size={18} />}
              label="Courts"
              value={`${settings.number_of_courts} Premium`}
            />
            <Stat
              icon={<span className="font-bold">₱</span>}
              label="Per Hour"
              value={`${settings.rental_rate}/court`}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold">
        {icon}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-stone-400">{label}</p>
        <p className="font-display font-bold text-white">{value}</p>
      </div>
    </div>
  );
}
