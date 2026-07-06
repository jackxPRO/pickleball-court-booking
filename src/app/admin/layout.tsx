import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { getCurrentAdmin } from "@/lib/auth";
import { getWebsiteSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();

  // Login page renders without the shell (no authenticated admin yet).
  if (!admin) {
    return <>{children}</>;
  }

  const settings = await getWebsiteSettings();

  return (
    <div className="min-h-screen">
      <AdminSidebar logoUrl={settings.logo_url} email={admin.email} />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}
