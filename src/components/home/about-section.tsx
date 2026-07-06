"use client";

import { motion } from "framer-motion";
import { Target, Eye, Award } from "lucide-react";
import { Section } from "@/components/ui/section";
import type { WebsiteSettings } from "@/types/database";

export function AboutSection({ settings }: { settings: WebsiteSettings }) {
  return (
    <Section
      id="about"
      eyebrow="Who We Are"
      title="About 5 Point Pickleball"
      subtitle={settings.about_us ?? undefined}
    >
      <div className="grid gap-6 md:grid-cols-3">
        <InfoCard
          icon={<Award className="text-brand-gold" />}
          title="About Us"
          body={settings.about_us}
        />
        <InfoCard
          icon={<Eye className="text-brand-gold" />}
          title="Our Vision"
          body={settings.vision}
        />
        <InfoCard
          icon={<Target className="text-brand-gold" />}
          title="Our Mission"
          body={settings.mission}
        />
      </div>
    </Section>
  );
}

function InfoCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string | null;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="card hover:border-brand-gold/30 hover:shadow-gold"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/10">
        {icon}
      </div>
      <h3 className="mb-2 font-display text-lg font-bold text-white">{title}</h3>
      <p className="text-sm leading-relaxed text-stone-300">
        {body ?? "—"}
      </p>
    </motion.div>
  );
}
