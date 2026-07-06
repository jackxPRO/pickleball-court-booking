-- =====================================================================
--  MIGRATION: Multiple payment methods (GCash / InstaPay / Bank / Maya)
--  Run this in the Supabase SQL Editor (safe to run once).
-- =====================================================================

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'gcash',        -- gcash | instapay | bank | maya
  label text,                                 -- optional display name
  qr_image_url text,
  account_name text,
  account_number text,
  bank_name text,                             -- for bank transfers
  instructions text,
  active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists payment_methods_updated_at on public.payment_methods;
create trigger payment_methods_updated_at before update on public.payment_methods
  for each row execute function set_updated_at();

alter table public.payment_methods enable row level security;

drop policy if exists "public read payment_methods" on public.payment_methods;
create policy "public read payment_methods" on public.payment_methods
  for select using (true);

drop policy if exists "admin all payment_methods" on public.payment_methods;
create policy "admin all payment_methods" on public.payment_methods
  for all using (public.is_admin()) with check (public.is_admin());

-- Seed the three requested methods (edit details in Admin → Payment Settings)
insert into public.payment_methods (type, label, display_order) values
  ('gcash', 'GCash', 1),
  ('instapay', 'InstaPay', 2),
  ('bank', 'Bank Transfer', 3)
on conflict do nothing;
