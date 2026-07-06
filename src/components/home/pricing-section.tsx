"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Clock } from "lucide-react";
import { Section } from "@/components/ui/section";
import { formatCurrency } from "@/lib/utils";
import { TIME_PRICING } from "@/lib/constants";

export function PricingSection() {
  const perks = [
    "Full 1-hour court access",
    "Professional-grade playing surface",
    "Night lighting included",
    "Free parking & Piso-Wifi",
  ];

  return (
    <Section
      id="pricing"
      eyebrow="Simple & Transparent"
      title="Court Rental Pricing"
      subtitle="Rates depend on the time of day. Pay only for the hours you play."
      className="bg-brand-green-800/20"
    >
      <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
        {TIME_PRICING.map((tier, i) => (
          <PriceCard
            key={tier.label}
            timeLabel={tier.label}
            rate={tier.rate}
            perks={perks}
            highlight={i === 1}
          />
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-stone-400">
        Open daily 7:00 AM – 12:00 MN · Rates are per court, per hour.
      </p>
    </Section>
  );
}

function PriceCard({
  timeLabel,
  rate,
  perks,
  highlight,
}: {
  timeLabel: string;
  rate: number;
  perks: string[];
  highlight?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`card relative ${
        highlight
          ? "border-brand-gold/50 bg-brand-gold/5 shadow-gold"
          : ""
      }`}
    >
      {highlight && (
        <span className="absolute -top-3 right-6 rounded-full bg-gold-gradient px-3 py-1 text-xs font-bold text-brand-green-900">
          Evening
        </span>
      )}
      <p className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-brand-gold">
        <Clock size={14} /> {timeLabel}
      </p>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="font-display text-5xl font-black text-white">
          {formatCurrency(rate)}
        </span>
        <span className="text-stone-400">/hour</span>
      </div>
      <ul className="mt-6 space-y-3">
        {perks.map((perk) => (
          <li key={perk} className="flex items-center gap-3 text-sm text-stone-200">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-gold/20 text-brand-gold">
              <Check size={12} />
            </span>
            {perk}
          </li>
        ))}
      </ul>
      <Link href="/booking" className="btn-primary mt-8 w-full">
        Book This Rate
      </Link>
    </motion.div>
  );
}
