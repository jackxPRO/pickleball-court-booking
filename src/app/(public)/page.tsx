import { Hero } from "@/components/home/hero";
import { AboutSection } from "@/components/home/about-section";
import { FacilitiesSection } from "@/components/home/facilities-section";
import { GalleryPreview } from "@/components/home/gallery-preview";
import { PricingSection } from "@/components/home/pricing-section";
import { AnnouncementsSection } from "@/components/home/announcements-section";
import { FaqSection } from "@/components/home/faq-section";
import { ContactSection } from "@/components/home/contact-section";
import {
  getWebsiteSettings,
  getGallery,
  getAnnouncements,
  getFaqs,
} from "@/lib/data";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, gallery, announcements, faqs] = await Promise.all([
    getWebsiteSettings(),
    getGallery(),
    getAnnouncements(),
    getFaqs(),
  ]);

  return (
    <>
      <Hero settings={settings} />
      <AboutSection settings={settings} />
      <FacilitiesSection />
      <GalleryPreview images={gallery} />
      <PricingSection />
      <AnnouncementsSection items={announcements} />
      <FaqSection faqs={faqs} />
      <ContactSection settings={settings} />
    </>
  );
}
