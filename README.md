# 5 Point Pickleball Kiblawan — Booking & Management System

A production-ready pickleball court booking and management platform built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase** (PostgreSQL, Auth, Storage).

Premium sports-themed UI in Dark Green, Gold, White & Black with glassmorphism, smooth animations, loading skeletons and toast notifications.

---

## Features

### Public Website
- **Home** — hero banner, about, facilities, gallery preview, pricing, announcements/promotions, FAQs, contact + Google Maps
- **Gallery** — responsive masonry grid, category filters, search, lightbox with keyboard navigation
- **Booking** — date/court/slot selection, real-time availability, double-booking prevention, automatic total calculation
- **Payment** — dynamic InstaPay QR, account details, Booking ID, 30-minute countdown, Messenger hand-off
- **Confirmation** — full booking summary with live status
- Floating **Facebook Messenger** button on every page

### Booking Workflow
1. Customer selects court & schedule
2. System checks Supabase availability
3. Booking saved as **Pending Payment**, slot held for **30 minutes**
4. Redirect to Payment page
5. Reservation auto-expires after 30 min → **Cancelled**, slot released

Statuses: `Pending Payment` · `Confirmed` · `Cancelled` · `Completed`

### Admin Dashboard (Supabase Auth, role-based)
- Overview: today's/upcoming/pending bookings, daily/weekly/monthly revenue, court utilization, recent activity
- Booking management: approve/reject payment, edit, cancel, complete, search & filter
- Calendar: per-court daily schedule
- Court management: add, rename, enable/disable, maintenance blocks, rates
- Pricing: weekday/weekend/holiday rates + promo discounts
- Payment settings: upload/replace InstaPay QR, account name/number, live preview
- **Media Manager**: multi-upload, delete, drag-and-drop reorder, set cover, titles/descriptions — stored in Supabase Storage
- **CMS**: general settings, branding (logo/favicon), homepage, contact info, announcements, FAQs
- **Reports**: revenue, total bookings, court utilization, peak booking hours

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router, Server Actions) |
| Language | TypeScript |
| Styling | Tailwind CSS + custom design system |
| Animation | Framer Motion |
| Backend | Supabase (PostgreSQL, Auth, Storage) |
| Validation | Zod |
| Icons | Lucide |
| Toasts | Sonner |

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Create a Supabase project
Go to [supabase.com](https://supabase.com), create a project, then grab your keys from **Project Settings → API**.

### 3. Configure environment
Copy `.env.example` to `.env.local` and fill in:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Set up the database
In the Supabase **SQL Editor**, run in order:
1. `supabase/schema.sql` — tables, enums, RLS policies, seed data, storage buckets
2. `supabase/functions.sql` — auto-expire function (optionally schedule with pg_cron)

### 5. Create an admin
1. Supabase Dashboard → **Authentication → Users → Add user** (email + password)
2. Edit `supabase/seed-admin.sql` with the new user's UID + email, then run it

### 6. Run the app
```bash
npm run dev
```
- Public site: http://localhost:3000
- Admin: http://localhost:3000/admin/login

---

## Reservation Expiry

Pending reservations are released after 30 minutes. Trigger cleanup via either:
- **pg_cron** (recommended): uncomment the schedule line in `supabase/functions.sql`
- **External scheduler** hitting `GET /api/cron/expire` every minute (e.g. Vercel Cron, cron-job.org)

Availability checks also run the expiry function opportunistically.

---

## Project Structure
```
src/
  app/
    (public)/            # Public site (home, gallery, booking, payment, confirmation)
    admin/               # Admin dashboard & management pages
    actions/             # Server Actions (booking, auth, admin-*)
    api/cron/expire/     # Reservation expiry endpoint
  components/
    ui/                  # Reusable UI (button, badge, modal, skeleton, ...)
    layout/              # Header, footer, messenger button
    home/                # Home page sections
    gallery/ booking/ admin/
  lib/                   # supabase clients, data, pricing, time, utils, auth
  types/                 # Database types
supabase/                # schema.sql, functions.sql, seed-admin.sql
```

---

## Security
- Row Level Security on all tables; public read only where needed
- Admin writes gated by an `is_admin()` policy
- Service-role key used **only** in trusted server code (never shipped to the browser)
- `/admin/**` protected by middleware + server-side admin checks
- Input validation with Zod

---

## Future-Ready
The architecture cleanly supports adding: automatic InstaPay verification, GCash/Maya, email/SMS notifications, QR check-in, customer accounts, memberships, promo codes, equipment rental, F&B ordering, tournaments, loyalty rewards, multi-branch and a mobile app — without major rewrites.
