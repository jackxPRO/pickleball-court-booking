"use client";

import { MapPin, Phone, Mail, Clock, Facebook, Instagram } from "lucide-react";
import { Section } from "@/components/ui/section";
import type { WebsiteSettings } from "@/types/database";

export function ContactSection({ settings }: { settings: WebsiteSettings }) {
  const mapSrc = settings.maps_link
    ? toEmbed(settings.maps_link)
    : `https://maps.google.com/maps?q=${encodeURIComponent(
        settings.address ?? "Kiblawan, Davao del Sur"
      )}&output=embed`;

  return (
    <Section
      id="contact"
      eyebrow="Visit Us"
      title="Get In Touch"
      subtitle="We'd love to see you on the court. Find us or reach out anytime."
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <ContactRow icon={<MapPin />} label="Address" value={settings.address} />
          <ContactRow
            icon={<Phone />}
            label="Mobile / Contact"
            value={settings.mobile_number ?? settings.contact_number}
          />
          <ContactRow icon={<Mail />} label="Email" value={settings.email} />
          <ContactRow icon={<Clock />} label="Operating Hours" value={settings.operating_hours} />

          <div className="flex gap-3 pt-2">
            {settings.facebook && (
              <a
                href={settings.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <Facebook size={18} /> Facebook
              </a>
            )}
            {settings.instagram && (
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <Instagram size={18} /> Instagram
              </a>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10">
          <iframe
            src={mapSrc}
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Location map"
          />
        </div>
      </div>
    </Section>
  );
}

function ContactRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gold/10 text-brand-gold">
        {icon}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-stone-400">{label}</p>
        <p className="font-medium text-white">{value}</p>
      </div>
    </div>
  );
}

function toEmbed(link: string) {
  // Best-effort conversion of a share link to an embeddable map URL.
  if (link.includes("output=embed")) return link;
  // Extract @lat,lng from a full Google Maps place URL.
  const at = link.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (at) {
    return `https://maps.google.com/maps?q=${at[1]},${at[2]}&z=16&output=embed`;
  }
  if (link.includes("google.com/maps")) {
    return link.includes("?")
      ? `${link}&output=embed`
      : `${link}?output=embed`;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(link)}&output=embed`;
}
