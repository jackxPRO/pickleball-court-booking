-- =====================================================================
--  5 POINT PICKLEBALL KIBLAWAN — Supabase Schema
--  Run this in the Supabase SQL Editor (in order).
-- =====================================================================

-- Extensions -----------------------------------------------------------
create extension if not exists "pgcrypto";

-- =====================================================================
--  ENUMS
-- =====================================================================
do $$ begin
  create type booking_status as enum ('pending_payment', 'confirmed', 'cancelled', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('unpaid', 'submitted', 'paid', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type court_status as enum ('active', 'disabled', 'maintenance');
exception when duplicate_object then null; end $$;

do $$ begin
  create type admin_role as enum ('super_admin', 'admin', 'staff');
exception when duplicate_object then null; end $$;

-- =====================================================================
--  UTILITY: updated_at trigger
-- =====================================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- =====================================================================
--  ADMINS  (linked to auth.users)
-- =====================================================================
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role admin_role not null default 'admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger admins_updated_at before update on public.admins
  for each row execute function set_updated_at();

-- =====================================================================
--  COURTS
-- =====================================================================
create table if not exists public.courts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  status court_status not null default 'active',
  hourly_rate numeric(10,2) not null default 300,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger courts_updated_at before update on public.courts
  for each row execute function set_updated_at();

-- =====================================================================
--  COURT MAINTENANCE BLOCKS (block a court/time for maintenance)
-- =====================================================================
create table if not exists public.court_blocks (
  id uuid primary key default gen_random_uuid(),
  court_id uuid not null references public.courts(id) on delete cascade,
  block_date date not null,
  start_time time not null,
  end_time time not null,
  reason text,
  created_at timestamptz not null default now()
);

-- =====================================================================
--  PRICING RULES (weekday / weekend / holiday / promo)
-- =====================================================================
create table if not exists public.pricing_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rule_type text not null default 'weekday',      -- weekday | weekend | holiday | promo
  rate numeric(10,2) not null default 300,
  discount_percent numeric(5,2) default 0,
  specific_date date,                              -- for holiday / one-off
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger pricing_rules_updated_at before update on public.pricing_rules
  for each row execute function set_updated_at();

-- =====================================================================
--  BOOKINGS
-- =====================================================================
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,                -- human-friendly Booking ID e.g. 5PB-A1B2C3
  customer_name text not null,
  phone text not null,
  email text,
  court_id uuid not null references public.courts(id),
  booking_date date not null,
  start_time time not null,
  end_time time not null,
  hours numeric(4,2) not null default 1,
  amount numeric(10,2) not null,
  payment_status payment_status not null default 'unpaid',
  booking_status booking_status not null default 'pending_payment',
  payment_proof_url text,
  notes text,
  expires_at timestamptz,                          -- reservation hold expiry (30 min)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger bookings_updated_at before update on public.bookings
  for each row execute function set_updated_at();

create index if not exists idx_bookings_date_court on public.bookings (booking_date, court_id);
create index if not exists idx_bookings_status on public.bookings (booking_status);

-- =====================================================================
--  PAYMENT SETTINGS (single row)
-- =====================================================================
create table if not exists public.payment_settings (
  id uuid primary key default gen_random_uuid(),
  qr_image_url text,
  account_name text default '5 Point Pickleball Kiblawan',
  account_number text,
  instructions text,
  hold_minutes int not null default 30,
  updated_at timestamptz not null default now()
);
create trigger payment_settings_updated_at before update on public.payment_settings
  for each row execute function set_updated_at();

-- =====================================================================
--  PAYMENT METHODS (GCash / InstaPay / Bank / Maya)
-- =====================================================================
create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'gcash',        -- gcash | instapay | bank | maya
  label text,
  qr_image_url text,
  account_name text,
  account_number text,
  bank_name text,
  instructions text,
  active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger payment_methods_updated_at before update on public.payment_methods
  for each row execute function set_updated_at();

-- =====================================================================
--  WEBSITE SETTINGS (CMS — single row)
-- =====================================================================
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  business_name text default '5 Point Pickleball Kiblawan',
  logo_url text,
  favicon_url text,
  website_title text default '5 Point Pickleball Kiblawan',
  about_us text,
  business_description text,
  vision text,
  mission text,
  hero_title text default 'Play. Compete. Connect.',
  hero_subtitle text default 'Premier pickleball courts in Kiblawan — book your game today.',
  hero_banner_url text,
  facility_rules text,
  operating_hours text default 'Open Daily: 7:00 AM – 12:00 MN',
  rental_rate numeric(10,2) default 150,
  currency text default 'PHP',
  number_of_courts int default 3,
  contact_number text,
  mobile_number text,
  email text,
  address text default '5 Point Pickleball, Kiblawan, Davao del Sur',
  maps_link text default 'https://maps.google.com/maps?q=6.6135233,125.2411783&z=16&output=embed',
  facebook text default 'https://www.facebook.com/share/1BVhtjtzm9/',
  messenger text default 'https://m.me/',
  instagram text,
  updated_at timestamptz not null default now()
);
create trigger website_settings_updated_at before update on public.website_settings
  for each row execute function set_updated_at();

-- =====================================================================
--  GALLERY
-- =====================================================================
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  thumbnail_url text,
  category text not null default 'courts',          -- courts | events | facility | tournaments
  title text,
  description text,
  court_id uuid references public.courts(id) on delete set null,
  is_cover boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_gallery_category on public.gallery (category);

-- =====================================================================
--  ANNOUNCEMENTS / PROMOTIONS
-- =====================================================================
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  type text not null default 'announcement',        -- announcement | promotion | event | tournament
  start_date date,
  end_date date,
  active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- =====================================================================
--  FAQs
-- =====================================================================
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  display_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- =====================================================================
--  ACTIVITY LOG (recent activity / admin audit)
-- =====================================================================
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity text,
  entity_id text,
  description text,
  created_at timestamptz not null default now()
);

-- =====================================================================
--  RLS POLICIES
-- =====================================================================
alter table public.admins            enable row level security;
alter table public.courts            enable row level security;
alter table public.court_blocks      enable row level security;
alter table public.pricing_rules     enable row level security;
alter table public.bookings          enable row level security;
alter table public.payment_settings  enable row level security;
alter table public.payment_methods   enable row level security;
alter table public.website_settings  enable row level security;
alter table public.gallery           enable row level security;
alter table public.announcements     enable row level security;
alter table public.faqs              enable row level security;
alter table public.activity_log      enable row level security;

-- Helper: is the current auth user an admin?
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  );
$$ language sql security definer stable;

-- Public read for content tables
create policy "public read courts"        on public.courts        for select using (true);
create policy "public read pricing"        on public.pricing_rules for select using (true);
create policy "public read payment"        on public.payment_settings for select using (true);
create policy "public read payment_methods" on public.payment_methods for select using (true);
create policy "public read website"        on public.website_settings for select using (true);
create policy "public read gallery"        on public.gallery       for select using (true);
create policy "public read announcements"  on public.announcements for select using (true);
create policy "public read faqs"           on public.faqs          for select using (true);
create policy "public read court_blocks"   on public.court_blocks  for select using (true);

-- Admin full access
create policy "admin all courts"        on public.courts        for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all court_blocks"  on public.court_blocks  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all pricing"       on public.pricing_rules for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all payment"       on public.payment_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all payment_methods" on public.payment_methods for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all website"       on public.website_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all gallery"       on public.gallery       for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all announcements" on public.announcements for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all faqs"          on public.faqs          for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all activity"      on public.activity_log  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin read admins"       on public.admins        for select using (public.is_admin());

-- Bookings: admins can do everything. Public inserts/reads happen through the
-- service-role key inside trusted server actions, so no anon policy is needed.
create policy "admin all bookings"      on public.bookings      for all using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
--  SEED DATA
-- =====================================================================
insert into public.website_settings (id) values (gen_random_uuid())
  on conflict do nothing;

insert into public.payment_settings (id, instructions)
  values (gen_random_uuid(), 'Please scan the InstaPay QR using your preferred banking app or e-wallet. After completing your payment, send your payment screenshot together with your Booking ID through our official Facebook Page. Your reservation will remain Pending Payment until an administrator verifies your payment.')
  on conflict do nothing;

insert into public.courts (name, description, hourly_rate, display_order) values
  ('Court 1', 'Premium outdoor pickleball court', 150, 1),
  ('Court 2', 'Premium outdoor pickleball court', 150, 2),
  ('Court 3', 'Premium outdoor pickleball court', 150, 3)
on conflict do nothing;

insert into public.payment_methods (type, label, display_order) values
  ('gcash', 'GCash', 1),
  ('instapay', 'InstaPay', 2),
  ('bank', 'Bank Transfer', 3)
on conflict do nothing;

insert into public.pricing_rules (name, rule_type, rate) values
  ('Weekday Rate', 'weekday', 300),
  ('Weekend Rate', 'weekend', 350)
on conflict do nothing;

insert into public.faqs (question, answer, display_order) values
  ('What are your operating hours?', 'We are open daily from 7:00 AM to 12:00 midnight.', 1),
  ('How much does it cost to rent a court?', 'Rates are time-based: ₱150 per hour from 7:00 AM to 4:00 PM, and ₱200 per hour from 4:00 PM to 12:00 midnight (per court).', 2),
  ('How do I pay for my booking?', 'After booking, you will be shown an InstaPay QR code. Scan it with your banking app or e-wallet, then send your payment screenshot with your Booking ID through our Facebook Page.', 3),
  ('How long is my slot reserved?', 'Your slot is held for 30 minutes. If payment is not verified within that time, the reservation is automatically cancelled and the slot is released.', 4),
  ('Do you provide equipment?', 'Please message us on Facebook for equipment availability.', 5)
on conflict do nothing;

-- =====================================================================
--  STORAGE BUCKETS (run once)  — or create these in the Storage UI
-- =====================================================================
insert into storage.buckets (id, name, public) values
  ('media', 'media', true),
  ('payments', 'payments', true)
on conflict (id) do nothing;

-- Public read for media, admin write
create policy "public read media" on storage.objects for select
  using (bucket_id in ('media', 'payments'));
create policy "admin write media" on storage.objects for insert
  with check (bucket_id in ('media', 'payments') and public.is_admin());
create policy "admin update media" on storage.objects for update
  using (bucket_id in ('media', 'payments') and public.is_admin());
create policy "admin delete media" on storage.objects for delete
  using (bucket_id in ('media', 'payments') and public.is_admin());
