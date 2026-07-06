import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type {
  WebsiteSettings,
  PaymentSettings,
  PaymentMethod,
  Court,
  GalleryImage,
  Announcement,
  Faq,
  PricingRule,
} from "@/types/database";

/** Safe default website settings used before Supabase is configured/seeded. */
export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  id: "default",
  business_name: "5 Point Pickleball Kiblawan",
  logo_url: "/logo.png",
  favicon_url: "/logo.png",
  website_title: "5 Point Pickleball Kiblawan",
  about_us:
    "5 Point Pickleball Kiblawan is the premier destination for pickleball enthusiasts in Kiblawan. Our facility features three professional-grade courts designed for players of all skill levels.",
  business_description:
    "A modern pickleball facility offering premium courts, a welcoming community, and an easy online booking experience.",
  vision:
    "To be the leading pickleball community hub in Davao del Sur, promoting an active and healthy lifestyle.",
  mission:
    "To provide world-class pickleball facilities and an inclusive environment where players of all levels can enjoy the game.",
  hero_title: "Play. Compete. Connect.",
  hero_subtitle: "Premier pickleball courts in Kiblawan — book your game today.",
  hero_banner_url: "/court.jpg",
  facility_rules:
    "Wear proper court shoes. Arrive on time. Be respectful of other players. No food or drinks on the court.",
  operating_hours: "Open Daily: 7:00 AM – 12:00 MN",
  rental_rate: 150,
  currency: "PHP",
  number_of_courts: 3,
  contact_number: null,
  mobile_number: null,
  email: null,
  address: "5 Point Pickleball, Kiblawan, Davao del Sur",
  maps_link:
    "https://maps.google.com/maps?q=6.6135233,125.2411783&z=16&output=embed",
  facebook: "https://www.facebook.com/share/1BVhtjtzm9/",
  messenger: "https://m.me/",
  instagram: null,
  updated_at: new Date().toISOString(),
};

/**
 * Fetch website (CMS) settings with safe defaults if Supabase is not yet
 * configured, the row is missing, or the request fails.
 */
export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  if (!isSupabaseConfigured) return DEFAULT_WEBSITE_SETTINGS;
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("website_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (!data) return DEFAULT_WEBSITE_SETTINGS;

    // Merge: any null/empty DB field falls back to a sensible default so the
    // public site always looks complete, while admin edits take priority.
    const merged = { ...DEFAULT_WEBSITE_SETTINGS } as Record<string, unknown>;
    for (const [key, value] of Object.entries(data)) {
      if (value !== null && value !== "") {
        merged[key] = value;
      }
    }
    return merged as unknown as WebsiteSettings;
  } catch {
    return DEFAULT_WEBSITE_SETTINGS;
  }
}

export async function getPaymentSettings(): Promise<PaymentSettings | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("payment_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    return (data as PaymentSettings) ?? null;
  } catch {
    return null;
  }
}

export async function getPaymentMethods(
  activeOnly = false
): Promise<PaymentMethod[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = createClient();
    let query = supabase
      .from("payment_methods")
      .select("*")
      .order("display_order", { ascending: true });
    if (activeOnly) query = query.eq("active", true);
    const { data } = await query;
    return (data as PaymentMethod[]) ?? [];
  } catch {
    return [];
  }
}

export async function getActiveCourts(): Promise<Court[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("courts")
      .select("*")
      .order("display_order", { ascending: true });
    return (data as Court[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPricingRules(): Promise<PricingRule[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("pricing_rules")
      .select("*")
      .eq("active", true);
    return (data as PricingRule[]) ?? [];
  } catch {
    return [];
  }
}

export async function getGallery(category?: string): Promise<GalleryImage[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = createClient();
    let query = supabase
      .from("gallery")
      .select("*")
      .order("display_order", { ascending: true });
    if (category && category !== "all") query = query.eq("category", category);
    const { data } = await query;
    return (data as GalleryImage[]) ?? [];
  } catch {
    return [];
  }
}

export async function getAnnouncements(type?: string): Promise<Announcement[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = createClient();
    let query = supabase
      .from("announcements")
      .select("*")
      .eq("active", true)
      .order("display_order", { ascending: true });
    if (type) query = query.eq("type", type);
    const { data } = await query;
    return (data as Announcement[]) ?? [];
  } catch {
    return [];
  }
}

export async function getFaqs(): Promise<Faq[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("faqs")
      .select("*")
      .eq("active", true)
      .order("display_order", { ascending: true });
    return (data as Faq[]) ?? [];
  } catch {
    return [];
  }
}
