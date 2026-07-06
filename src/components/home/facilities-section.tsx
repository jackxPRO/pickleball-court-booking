"use client";

import { motion } from "framer-motion";
import {
  LayoutGrid,
  Lightbulb,
  ShowerHead,
  ParkingCircle,
  Wifi,
  Trophy,
  UtensilsCrossed,
} from "lucide-react";
import { Section } from "@/components/ui/section";

const facilities = [
  {
    icon: LayoutGrid,
    title: "3 Premium Courts",
    desc: "Professional-grade pickleball courts with quality surfacing.",
  },
  {
    icon: Lightbulb,
    title: "Night Lighting",
    desc: "Fully lit courts for comfortable evening play until 12 midnight.",
  },
  {
    icon: ShowerHead,
    title: "Rest Areas",
    desc: "Comfortable seating and rest areas for players and guests.",
  },
  {
    icon: ParkingCircle,
    title: "Free Parking",
    desc: "Convenient on-site parking for all our players.",
  },
  {
    icon: Wifi,
    title: "Piso-Wifi",
    desc: "Convenient Piso-Wifi available on-site to keep you connected.",
  },
  {
    icon: UtensilsCrossed,
    title: "Food Area",
    desc: "A dedicated food area with snacks and refreshments for players and guests.",
  },
  {
    icon: Trophy,
    title: "Tournaments",
    desc: "Regular events and tournaments for all skill levels.",
  },
];

export function FacilitiesSection() {
  return (
    <Section
      id="facilities"
      eyebrow="What We Offer"
      title="World-Class Facilities"
      subtitle="Everything you need for the perfect pickleball experience."
      className="bg-brand-green-800/20"
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {facilities.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="card group hover:-translate-y-1 hover:border-brand-gold/30"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/10 text-brand-gold transition group-hover:bg-brand-gold group-hover:text-brand-green-900">
              <f.icon size={22} />
            </div>
            <h3 className="mb-2 font-display text-lg font-bold text-white">
              {f.title}
            </h3>
            <p className="text-sm text-stone-300">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
