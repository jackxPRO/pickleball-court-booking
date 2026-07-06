import { PageHeader } from "@/components/admin/page-header";
import { AdminsManager } from "@/components/admin/admins-manager";
import { listAdmins } from "@/app/actions/admin-users";
import { getCurrentAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminAccountsPage() {
  const [admins, me] = await Promise.all([listAdmins(), getCurrentAdmin()]);

  return (
    <>
      <PageHeader
        title="Admin Accounts"
        description="Add admins, change passwords and manage access."
      />
      <AdminsManager admins={admins} currentAdminId={me?.id ?? ""} />
    </>
  );
}
