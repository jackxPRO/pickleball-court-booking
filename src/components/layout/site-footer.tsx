import Link from "next/link";
import { Facebook, Instagram, MapPin, Phone, Mail, Clock } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import type { WebsiteSettings } from "@/types/database";

export function SiteFooter({ settings }: { settings: WebsiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/10 bg-brand-green-900/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Logo logoUrl={settings.logo_url} />
            <p className="text-sm text-stone-400">
              {settings.business_description ??
                "Premier pickleball courts in Kiblawan. Book your game today."}
            </p>
            <div className="flex gap-3">
              {settings.facebook && (
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white/5 p-2.5 text-stone-300 transition hover:bg-brand-gold hover:text-brand-green-900"
                  aria-label="Facebook"
                >
                  <Facebook size={18} />
                </a>
              )}
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white/5 p-2.5 text-stone-300 transition hover:bg-brand-gold hover:text-brand-green-900"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-brand-gold">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li><Link href="/gallery" className="hover:text-white">Gallery</Link></li>
              <li><Link href="/booking" className="hover:text-white">Book a Court</Link></li>
              <li><Link href="/#pricing" className="hover:text-white">Pricing</Link></li>
              <li><Link href="/#faqs" className="hover:text-white">FAQs</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-brand-gold">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-stone-400">
              {settings.address && (
                <li className="flex items-start gap-2">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-brand-gold" />
                  <span>{settings.address}</span>
                </li>
              )}
              {(settings.mobile_number || settings.contact_number) && (
                <li className="flex items-center gap-2">
                  <Phone size={16} className="shrink-0 text-brand-gold" />
                  <span>{settings.mobile_number ?? settings.contact_number}</span>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2">
                  <Mail size={16} className="shrink-0 text-brand-gold" />
                  <span>{settings.email}</span>
                </li>
              )}
              <li className="flex items-center gap-2">
                <Clock size={16} className="shrink-0 text-brand-gold" />
                <span>{settings.operating_hours}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-brand-gold">
              Ready to Play?
            </h4>
            <p className="mb-4 text-sm text-stone-400">
              Reserve one of our 3 premium courts online in minutes.
            </p>
            <Link href="/booking" className="btn-primary w-full">
              Book Now
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-stone-500 sm:flex-row">
          <p>&copy; {year} {settings.business_name}. All rights reserved.</p>
          <Link href="/admin/login" className="hover:text-brand-gold">
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
