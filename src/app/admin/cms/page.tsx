import { PageHeader } from "@/components/admin/page-header";
import { CmsManager } from "@/components/admin/cms-manager";
import { getWebsiteSettings } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { Announcement, Faq } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCmsPage() {
  const supabase = createClient();
  const [settings, annRes, faqRes] = await Promise.all([
    getWebsiteSettings(),
    supabase.from("announcements").select("*").order("display_order"),
    supabase.from("faqs").select("*").order("display_order"),
  ]);

  const announcements = (annRes.data as Announcement[]) ?? [];
  const faqs = (faqRes.data as Faq[]) ?? [];

  return (
    <>
      <PageHeader
        title="Website CMS"
        description="Manage all website content, branding, contact info, announcements and FAQs."
      />
      <CmsManager settings={settings} announcements={announcements} faqs={faqs} />
    </>
  );
}
