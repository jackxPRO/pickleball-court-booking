"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  CircleDot,
  Tag,
  QrCode,
  Settings,
  ImageIcon,
  BarChart3,
  Users,
  Trash2,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/actions/auth";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: ClipboardList },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/admin/courts", label: "Courts", icon: CircleDot },
  { href: "/admin/pricing", label: "Pricing", icon: Tag },
  { href: "/admin/payment", label: "Payment Settings", icon: QrCode },
  { href: "/admin/media", label: "Media Manager", icon: ImageIcon },
  { href: "/admin/cms", label: "Website CMS", icon: Settings },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/admins", label: "Admin Accounts", icon: Users },
];

export function AdminSidebar({ logoUrl, email }: { logoUrl?: string | null; email?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="border-b border-white/10 p-5">
        <Logo logoUrl={logoUrl} size={40} />
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto p-3">
        {links.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-gold-gradient text-brand-green-900"
                  : "text-stone-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <link.icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </div>
      <div className="space-y-2 border-t border-white/10 p-3">
        {email && (
          <p className="truncate px-4 text-xs text-stone-500">{email}</p>
        )}
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-stone-300 transition hover:bg-white/5"
        >
          <ExternalLink size={18} /> View Website
        </Link>
        <Link
          href="/admin/reset"
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition",
            pathname === "/admin/reset"
              ? "bg-red-500/20 text-red-200"
              : "text-red-300/80 hover:bg-red-500/10"
          )}
        >
          <Trash2 size={18} /> Danger Zone
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-brand-green-900/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo logoUrl={logoUrl} size={36} />
        <button onClick={() => setOpen(true)} className="text-white">
          <Menu />
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-brand-green-900/60 backdrop-blur-xl lg:block">
        {nav}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-brand-green-900">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 text-white"
            >
              <X />
            </button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
