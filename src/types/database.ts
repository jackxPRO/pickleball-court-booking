// Auto-authored database types for the 5 Point Pickleball Kiblawan schema.
// Keep in sync with supabase/schema.sql.

export type BookingStatus =
  | "pending_payment"
  | "confirmed"
  | "cancelled"
  | "completed";

export type PaymentStatus = "unpaid" | "submitted" | "paid" | "refunded";

export type CourtStatus = "active" | "disabled" | "maintenance";

export type AdminRole = "super_admin" | "admin" | "staff";

export interface Court {
  id: string;
  name: string;
  description: string | null;
  status: CourtStatus;
  hourly_rate: number;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface CourtBlock {
  id: string;
  court_id: string;
  block_date: string;
  start_time: string;
  end_time: string;
  reason: string | null;
  created_at: string;
}

export interface PricingRule {
  id: string;
  name: string;
  rule_type: "weekday" | "weekend" | "holiday" | "promo";
  rate: number;
  discount_percent: number | null;
  specific_date: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_ref: string;
  customer_name: string;
  phone: string;
  email: string | null;
  court_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  hours: number;
  amount: number;
  payment_status: PaymentStatus;
  booking_status: BookingStatus;
  payment_proof_url: string | null;
  notes: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingWithCourt extends Booking {
  courts?: Pick<Court, "id" | "name"> | null;
}

export interface PaymentSettings {
  id: string;
  qr_image_url: string | null;
  account_name: string | null;
  account_number: string | null;
  instructions: string | null;
  hold_minutes: number;
  updated_at: string;
}

export type PaymentMethodType = "gcash" | "instapay" | "bank" | "maya";

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  label: string | null;
  qr_image_url: string | null;
  account_name: string | null;
  account_number: string | null;
  bank_name: string | null;
  instructions: string | null;
  active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettings {
  id: string;
  business_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  website_title: string;
  about_us: string | null;
  business_description: string | null;
  vision: string | null;
  mission: string | null;
  hero_title: string;
  hero_subtitle: string;
  hero_banner_url: string | null;
  facility_rules: string | null;
  operating_hours: string;
  rental_rate: number;
  currency: string;
  number_of_courts: number;
  contact_number: string | null;
  mobile_number: string | null;
  email: string | null;
  address: string | null;
  maps_link: string | null;
  facebook: string | null;
  messenger: string | null;
  instagram: string | null;
  updated_at: string;
}

export interface GalleryImage {
  id: string;
  image_url: string;
  thumbnail_url: string | null;
  category: string;
  title: string | null;
  description: string | null;
  court_id: string | null;
  is_cover: boolean;
  display_order: number;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  type: "announcement" | "promotion" | "event" | "tournament";
  start_date: string | null;
  end_date: string | null;
  active: boolean;
  display_order: number;
  created_at: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  display_order: number;
  active: boolean;
  created_at: string;
}

export interface Admin {
  id: string;
  user_id: string | null;
  email: string;
  full_name: string | null;
  role: AdminRole;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string | null;
  entity_id: string | null;
  description: string | null;
  created_at: string;
}
